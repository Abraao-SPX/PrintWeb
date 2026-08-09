package me.printweb.controller;

import me.printweb.dto.GenerateRequest;
import me.printweb.dto.HumanizeRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;

@RestController
@RequestMapping("/api")
public class GenerateController {

    private static final Logger logger = LoggerFactory.getLogger(GenerateController.class);

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final UserRepository userRepository;
    private final me.printweb.service.RateLimitingService rateLimitingService;

    public GenerateController(UserRepository userRepository, me.printweb.service.RateLimitingService rateLimitingService) {
        this.userRepository = userRepository;
        this.rateLimitingService = rateLimitingService;
    }

    @PostMapping("/generate")
    public ResponseEntity<?> generate(@Valid @RequestBody GenerateRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            User user = userRepository.findByEmail(auth.getName()).orElse(null);
            if (user == null || !user.isEmailVerified()) {
                return ResponseEntity.status(403).body(Map.of("error", "Você precisa verificar seu e-mail no perfil para utilizar os recursos de IA."));
            }
            
            ResponseEntity<?> limitError = checkAiLimit(user);
            if (limitError != null) return limitError;
            
            // Rate Limit: 15 uses per day per user
            io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("ai_gen:" + auth.getName(), 15, Duration.ofDays(1));
            if (!bucket.tryConsume(1)) {
                return ResponseEntity.status(429).body(Map.of("error", "Você atingiu o limite de 15 gerações por dia. Tente novamente amanhã."));
            }
        } else {
            return ResponseEntity.status(401).body(Map.of("error", "Você precisa estar logado para usar a IA."));
        }
        String notes = request.getNotes() != null ? request.getNotes() : "";
        String theme = request.getTheme() != null ? request.getTheme() : "Padrão";

        if (notes.length() > 10000) {
            return ResponseEntity.badRequest().body(Map.of("error", "As anotações não podem exceder 10.000 caracteres."));
        }
        if (theme.length() > 200) {
            return ResponseEntity.badRequest().body(Map.of("error", "O tema não pode exceder 200 caracteres."));
        }

        String prompt;
        if (request.getPromptTemplate() != null && !request.getPromptTemplate().trim().isEmpty()) {
            prompt = request.getPromptTemplate();
            if (prompt.contains("{theme}")) prompt = prompt.replace("{theme}", theme);
            if (prompt.contains("{notes}")) {
                prompt = prompt.replace("{notes}", notes);
            } else {
                prompt = prompt + "\n\nTema selecionado: " + theme + "\n\nAqui estão as anotações do usuário: " + notes;
            }
        } else {
            prompt = "Atue como um gerador inteligente de material didático. " +
                    "Transforme as seguintes anotações em um material de estudo bem formatado usando exclusivamente tags HTML (como <h1>, <h2>, <p>, <ul>, <li>, <strong>, etc.). " +
                    "Você não precisa incluir as tags <html>, <head> ou <body>. Apenas o conteúdo interno. " +
                    "Tema selecionado pelo usuário: " + theme + ". " +
                    "Aqui estão as anotações do usuário: " + notes;
        }

        try {
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
                return ResponseEntity.ok(Map.of("htmlContent", "<div class=\"p-6 text-red-500 font-bold\">Erro: A chave da API do Gemini (GEMINI_API_KEY) não foi configurada no backend.</div>"));
            }

            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + geminiApiKey;

            Map<String, Object> part = Map.of("text", prompt);
            Map<String, Object> content = Map.of("parts", List.of(part));
            Map<String, Object> body = Map.of("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response.getBody());
            JsonNode candidates = rootNode.path("candidates");
            if (candidates.isMissingNode() || !candidates.isArray() || candidates.isEmpty()) {
                return ResponseEntity.status(502).body(Map.of("error", "A IA não retornou uma resposta válida.", "htmlContent", "<div class=\"p-6 text-red-500\">A IA não retornou uma resposta válida.</div>"));
            }
            String generatedText = candidates.get(0).path("content").path("parts").get(0).path("text").asText();

            // Limpa formatação markdown caso a IA responda com ```html ... ```
            if (generatedText.startsWith("```html")) {
                generatedText = generatedText.substring(7);
            } else if (generatedText.startsWith("```")) {
                generatedText = generatedText.substring(3);
            }
            if (generatedText.endsWith("```")) {
                generatedText = generatedText.substring(0, generatedText.length() - 3);
            }
            
            Safelist safelist = Safelist.relaxed().addAttributes(":all", "class", "id");
            String safeHtml = Jsoup.clean(generatedText.trim(), safelist);

            return ResponseEntity.ok(Map.of("htmlContent", safeHtml));

        } catch (Exception e) {
            logger.error("Falha ao processar requisição com IA: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of(
                "error", "Ocorreu um erro interno ao processar a requisição com IA.",
                "htmlContent", "<div class=\"p-6 text-red-500\">Ocorreu um erro interno ao processar a requisição.</div>"
            ));
        }
    }

    @PostMapping("/humanize")
    public ResponseEntity<?> humanize(@Valid @RequestBody HumanizeRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            User user = userRepository.findByEmail(auth.getName()).orElse(null);
            if (user == null || !user.isEmailVerified()) {
                return ResponseEntity.status(403).body(Map.of("error", "Você precisa verificar seu e-mail no perfil para utilizar os recursos de IA."));
            }
            
            ResponseEntity<?> limitError = checkAiLimit(user);
            if (limitError != null) return limitError;
            
            io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("ai_humanize:" + auth.getName(), 15, Duration.ofDays(1));
            if (!bucket.tryConsume(1)) {
                return ResponseEntity.status(429).body(Map.of("error", "Você atingiu o limite de 15 humanizações por dia. Tente novamente amanhã."));
            }
        } else {
            return ResponseEntity.status(401).body(Map.of("error", "Você precisa estar logado para usar a IA."));
        }

        if (request.getText() == null || request.getText().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "O texto não pode estar vazio."));
        }

        String prompt = "Atue como um redator humano experiente e persuasivo. Seu único objetivo é pegar o texto abaixo, que foi gerado por uma Inteligência Artificial, e reescrevê-lo para que pareça 100% autêntico e escrito por uma pessoa real. \n" +
                "Quebre os padrões da IA: Aumente a variação do tamanho das frases (burstiness) usando frases curtas de impacto intercaladas com frases mais longas. Aumente a perplexidade usando vocabulário natural, evite listas padronizadas, e jamais use expressões clichês de IA como 'em resumo', 'é importante notar', ou 'além disso'. Mantenha todo o significado original do texto.\n\n" +
                "Texto original:\n" + request.getText();

        try {
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
                return ResponseEntity.ok(Map.of("humanizedText", "Erro: A chave da API do Gemini não foi configurada."));
            }

            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + geminiApiKey;

            Map<String, Object> part = Map.of("text", prompt);
            Map<String, Object> content = Map.of("parts", List.of(part));
            Map<String, Object> body = Map.of("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response.getBody());
            JsonNode candidates = rootNode.path("candidates");
            if (candidates.isMissingNode() || !candidates.isArray() || candidates.isEmpty()) {
                return ResponseEntity.status(502).body(Map.of("error", "A IA não retornou uma resposta válida."));
            }
            String generatedText = candidates.get(0).path("content").path("parts").get(0).path("text").asText();

            return ResponseEntity.ok(Map.of("humanizedText", generatedText.trim()));

        } catch (Exception e) {
            logger.error("Falha ao processar requisição de humanização: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of(
                "error", "Ocorreu um erro interno ao processar a requisição com IA."
            ));
        }
    }
    @PostMapping("/chat-tutor")
    public ResponseEntity<?> chatTutor(@Valid @RequestBody me.printweb.dto.ChatTutorRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            User user = userRepository.findByEmail(auth.getName()).orElse(null);
            if (user == null || !user.isEmailVerified()) {
                return ResponseEntity.status(403).body(Map.of("error", "Você precisa verificar seu e-mail no perfil para utilizar os recursos de IA."));
            }
            
            ResponseEntity<?> limitError = checkAiLimit(user);
            if (limitError != null) return limitError;

            io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("ai_chat:" + auth.getName(), 30, Duration.ofDays(1));
            if (!bucket.tryConsume(1)) {
                return ResponseEntity.status(429).body(Map.of("error", "Você atingiu o limite de perguntas ao tutor por dia. Tente novamente amanhã."));
            }
        } else {
            return ResponseEntity.status(401).body(Map.of("error", "Você precisa estar logado para usar a IA."));
        }

        String prompt = "Atue como um Tutor Particular extremamente didático. Seu objetivo é ajudar o aluno a entender uma dúvida específica baseada no documento que ele está estudando.\n" +
                "Dúvida do aluno: " + request.getQuestion() + "\n\n" +
                "Contexto do documento (para sua referência):\n" + request.getDocumentContext() + "\n\n" +
                "Responda diretamente à dúvida de forma clara e amigável. Use formatação HTML básica se necessário (<p>, <strong>, <ul>).";

        try {
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
                return ResponseEntity.ok(Map.of("answer", "Erro: A chave da API do Gemini não foi configurada."));
            }
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + geminiApiKey;
            Map<String, Object> part = Map.of("text", prompt);
            Map<String, Object> content = Map.of("parts", List.of(part));
            Map<String, Object> body = Map.of("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response.getBody());
            JsonNode candidates = rootNode.path("candidates");
            if (candidates.isMissingNode() || !candidates.isArray() || candidates.isEmpty()) {
                return ResponseEntity.status(502).body(Map.of("error", "A IA não retornou uma resposta válida."));
            }
            String generatedText = candidates.get(0).path("content").path("parts").get(0).path("text").asText();
            
            Safelist safelist = Safelist.relaxed().addAttributes(":all", "class", "id");
            String safeHtml = Jsoup.clean(generatedText.trim(), safelist);
            return ResponseEntity.ok(Map.of("answer", safeHtml));

        } catch (Exception e) {
            logger.error("Falha ao processar requisição do chat tutor: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of("error", "Ocorreu um erro interno ao processar a requisição com IA."));
        }
    }

    @PostMapping("/generate-partial")
    public ResponseEntity<?> generatePartial(@Valid @RequestBody me.printweb.dto.GeneratePartialRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !auth.getName().equals("anonymousUser")) {
            User user = userRepository.findByEmail(auth.getName()).orElse(null);
            if (user == null || !user.isEmailVerified()) {
                return ResponseEntity.status(403).body(Map.of("error", "Você precisa verificar seu e-mail no perfil para utilizar os recursos de IA."));
            }
            
            ResponseEntity<?> limitError = checkAiLimit(user);
            if (limitError != null) return limitError;

            io.github.bucket4j.Bucket bucket = rateLimitingService.resolveBucket("ai_partial:" + auth.getName(), 20, Duration.ofDays(1));
            if (!bucket.tryConsume(1)) {
                return ResponseEntity.status(429).body(Map.of("error", "Você atingiu o limite de expansões por dia. Tente novamente amanhã."));
            }
        } else {
            return ResponseEntity.status(401).body(Map.of("error", "Você precisa estar logado para usar a IA."));
        }

        String prompt = "Atue como um gerador inteligente de material didático. O usuário solicitou o aprofundamento do seguinte tópico/parágrafo. " +
                "Expanda este texto, adicionando mais detalhes, explicações e exemplos se possível. " +
                "Retorne o texto aprofundado formatado em HTML básico (use <ul>, <li>, <p>, <strong>), adequado para ser injetado diretamente no lugar do texto original.\n\n" +
                "Texto para aprofundar:\n" + request.getText();

        try {
            if (geminiApiKey == null || geminiApiKey.trim().isEmpty()) {
                return ResponseEntity.ok(Map.of("expandedText", "Erro: A chave da API do Gemini não foi configurada."));
            }
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=" + geminiApiKey;
            Map<String, Object> part = Map.of("text", prompt);
            Map<String, Object> content = Map.of("parts", List.of(part));
            Map<String, Object> body = Map.of("contents", List.of(content));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response.getBody());
            JsonNode candidates = rootNode.path("candidates");
            if (candidates.isMissingNode() || !candidates.isArray() || candidates.isEmpty()) {
                return ResponseEntity.status(502).body(Map.of("error", "A IA não retornou uma resposta válida."));
            }
            String generatedText = candidates.get(0).path("content").path("parts").get(0).path("text").asText();
            
            if (generatedText.startsWith("```html")) generatedText = generatedText.substring(7);
            else if (generatedText.startsWith("```")) generatedText = generatedText.substring(3);
            if (generatedText.endsWith("```")) generatedText = generatedText.substring(0, generatedText.length() - 3);

            Safelist safelist = Safelist.relaxed().addAttributes(":all", "class", "id");
            String safeHtml = Jsoup.clean(generatedText.trim(), safelist);
            return ResponseEntity.ok(Map.of("expandedText", safeHtml));

        } catch (Exception e) {
            logger.error("Falha ao processar requisição de geração parcial: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(Map.of("error", "Ocorreu um erro interno ao processar a requisição com IA."));
        }
    }

    private ResponseEntity<?> checkAiLimit(User user) {
        me.printweb.model.UserSubscriptions subs = user.getUserSubscriptions();
        boolean isPremium = subs != null && subs.isPremium();

        me.printweb.model.UserAiMetrics metrics = user.getUserAiMetrics();
        if (metrics == null) {
            metrics = new me.printweb.model.UserAiMetrics(user);
            user.setUserAiMetrics(metrics);
        }

        java.time.LocalDate today = java.time.LocalDate.now();

        if (isPremium) {
            int currentMonth = today.getYear() * 100 + today.getMonthValue(); // e.g., 202608
            
            if (metrics.getLastPremiumUsageMonth() == null || !metrics.getLastPremiumUsageMonth().equals(currentMonth)) {
                metrics.setPremiumAiUsageCount(0);
                metrics.setLastPremiumUsageMonth(currentMonth);
            }
            
            if (metrics.getPremiumAiUsageCount() >= 300) {
                return ResponseEntity.status(402).body(Map.of("error", "Você atingiu o limite de 300 usos da IA do plano Premium neste mês."));
            }
            
            metrics.setPremiumAiUsageCount(metrics.getPremiumAiUsageCount() + 1);
            userRepository.save(user);
            return null;
        } else {
            if (metrics.getLastAiUsageDate() == null || !metrics.getLastAiUsageDate().equals(today)) {
                metrics.setAiUsageCount(0);
                metrics.setLastAiUsageDate(today);
            }
            
            if (metrics.getAiUsageCount() >= 5) {
                return ResponseEntity.status(402).body(Map.of("error", "Você atingiu o limite de 5 usos da IA do plano Grátis. Assine o Premium para continuar!"));
            }
            
            metrics.setAiUsageCount(metrics.getAiUsageCount() + 1);
            userRepository.save(user);
            return null;
        }
    }
}

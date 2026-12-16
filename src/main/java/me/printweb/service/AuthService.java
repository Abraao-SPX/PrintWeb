package me.printweb.service;

import me.printweb.dto.AuthRequest;
import me.printweb.dto.AuthResponse;
import me.printweb.dto.RegisterRequest;
import me.printweb.dto.ResetPasswordRequest;
import me.printweb.model.User;
import me.printweb.model.UserAiMetrics;
import me.printweb.model.UserSubscriptions;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import me.printweb.security.JwtUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PdfHistoryRepository pdfHistoryRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final EmailService emailService;

    public AuthService(
            UserRepository userRepository,
            PdfHistoryRepository pdfHistoryRepository,
            PasswordEncoder passwordEncoder,
            JwtUtils jwtUtils,
            EmailService emailService) {
        this.userRepository = userRepository;
        this.pdfHistoryRepository = pdfHistoryRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.emailService = emailService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmailIncludingDeleted(request.email()).isPresent()) {
            throw new RuntimeException("UNIQUE_CONSTRAINT_ERROR: Este e-mail já está cadastrado ou aguardando exclusão. Faça login para reativá-lo.");
        }

        User user = new User(request.username(), request.email(), passwordEncoder.encode(request.password()));
        
        UserAiMetrics metrics = new UserAiMetrics(user);
        user.setUserAiMetrics(metrics);
        
        UserSubscriptions subscriptions = new UserSubscriptions(user);
        user.setUserSubscriptions(subscriptions);
        
        userRepository.save(user);

        logger.info("Novo usuário registrado: {}", request.email());
        return createAuthResponse(user, "Usuário registrado com sucesso!");
    }

    public AuthResponse login(AuthRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.email());
        
        // Se não encontrar o ativo, tenta buscar incluindo deletados
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmailIncludingDeleted(request.email());
        }

        if (userOpt.isEmpty() || !passwordEncoder.matches(request.password(), userOpt.get().getPassword())) {
            logger.warn("Falha de autenticação para o e-mail: {}", request.email());
            throw new RuntimeException("AUTH_ERROR: Credenciais inválidas.");
        }
        
        User user = userOpt.get();
        
        // Verifica se a conta está marcada para exclusão (soft delete)
        if (user.getDeletedAt() != null) {
            if (user.getDeletedAt().isBefore(LocalDateTime.now().minusDays(7))) {
                // Teoricamente não deve cair aqui porque o job anonimiza, mas por precaução:
                throw new RuntimeException("AUTH_ERROR: Esta conta foi excluída permanentemente.");
            } else {
                // Reativa a conta limpando o deletedAt
                user.setDeletedAt(null);
                userRepository.save(user);
                logger.info("Conta reativada com sucesso para o e-mail: {}", request.email());
            }
        }

        logger.info("Login bem sucedido para o e-mail: {}", request.email());
        return createAuthResponse(user, "Login realizado com sucesso!");
    }

    public Map<String, Object> requestPasswordReset(String email) {
        if (email == null || email.isBlank()) {
            throw new RuntimeException("VALIDATION_ERROR: O e-mail não pode estar vazio.");
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            logger.warn("Solicitação de reset para e-mail inexistente: {}", email);
            return Map.of(
                "message", "Se o e-mail estiver cadastrado, um código de redefinição foi enviado."
            );
        }

        User user = userOpt.get();
        String code = generateMixedCode();
        user.setResetCode(code);
        user.setResetExpires(LocalDateTime.now().plusMinutes(15));
        user.setResetAttempts(0);
        userRepository.save(user);

        emailService.sendResetEmail(email, code);
        logger.info("Código de reset gerado para o e-mail: {}", email);

        return Map.of(
            "message", "Se o e-mail estiver cadastrado, um código de redefinição foi enviado."
        );
    }

    public Map<String, String> verifyAndResetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new RuntimeException("VALIDATION_ERROR: Nenhum usuário encontrado com este e-mail."));

        if (user.getResetExpires() == null || LocalDateTime.now().isAfter(user.getResetExpires())) {
            throw new RuntimeException("VALIDATION_ERROR: O código de verificação expirou. Solicite um novo código.");
        }

        if (user.getResetCode() == null || !user.getResetCode().equalsIgnoreCase(request.code().trim())) {
            user.setResetAttempts(user.getResetAttempts() + 1);
            if (user.getResetAttempts() >= 5) {
                user.setResetCode(null);
                user.setResetExpires(null);
                user.setResetAttempts(0);
                userRepository.save(user);
                throw new RuntimeException("VALIDATION_ERROR: Limite de 3 tentativas excedido. O código foi invalidado. Solicite um novo código.");
            }
            userRepository.save(user);
            throw new RuntimeException("VALIDATION_ERROR: Código de verificação incorreto.");
        }

        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new RuntimeException("VALIDATION_ERROR: A confirmação de senha não coincide com a nova senha.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setResetCode(null);
        user.setResetExpires(null);
        user.setResetAttempts(0);
        userRepository.save(user);

        return Map.of("message", "Senha redefinida com sucesso!");
    }

    public Map<String, Object> requestEmailVerification(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuário não encontrado."));
        
        if (user.isEmailVerified()) {
            throw new RuntimeException("VALIDATION_ERROR: E-mail já verificado.");
        }

        String code;
        if (user.getVerificationCode() != null && user.getVerificationAttempts() < 3) {
            code = user.getVerificationCode();
        } else {
            code = generateMixedCode();
            user.setVerificationCode(code);
            user.setVerificationAttempts(0);
            userRepository.save(user);
        }

        boolean emailSent = emailService.sendVerificationEmail(email, code);
        logger.info("[VERIFICAÇÃO] Código de verificação para {}: {} (Enviado por e-mail: {})", email, code, emailSent);

        java.util.Map<String, Object> resp = new java.util.HashMap<>();
        resp.put("message", emailSent ? "Código de verificação enviado para seu e-mail." : "Código de verificação gerado.");
        resp.put("simulation", !emailSent);
        if (!emailSent) {
            resp.put("code", code);
        }
        return resp;
    }

    public Map<String, String> verifyEmail(String email, String code) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuário não encontrado."));

        if (user.isEmailVerified()) {
            throw new RuntimeException("VALIDATION_ERROR: E-mail já verificado.");
        }

        if (user.getVerificationCode() == null || !user.getVerificationCode().equalsIgnoreCase(code.trim())) {
            user.setVerificationAttempts(user.getVerificationAttempts() + 1);
            if (user.getVerificationAttempts() >= 3) {
                user.setVerificationCode(null);
                user.setVerificationAttempts(0);
                userRepository.save(user);
                throw new RuntimeException("VALIDATION_ERROR: Limite de 3 tentativas excedido. O código foi invalidado. Solicite um novo código.");
            }
            userRepository.save(user);
            throw new RuntimeException("VALIDATION_ERROR: Código de verificação inválido.");
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setVerificationAttempts(0);
        userRepository.save(user);

        return Map.of("message", "E-mail verificado com sucesso!");
    }

    public Map<String, Object> getUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("NOT_FOUND: Usuário não encontrado."));
        return getUserProfile(user);
    }

    public Map<String, Object> getUserProfile(User user) {
        Map<String, Object> profile = new java.util.HashMap<>();
        profile.put("id", user.getId());
        profile.put("username", user.getUsername());
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole());
        profile.put("emailVerified", user.isEmailVerified());
        
        boolean isPremium = user.getUserSubscriptions() != null && user.getUserSubscriptions().isPremium();
        profile.put("isPremium", isPremium);
        
        int aiUsageCount = 0;
        if (user.getUserAiMetrics() != null) {
            LocalDate lastDate = user.getUserAiMetrics().getLastAiUsageDate();
            if (lastDate != null && lastDate.isBefore(LocalDate.now())) {
                aiUsageCount = 0;
            } else {
                aiUsageCount = user.getUserAiMetrics().getAiUsageCount() != null ? user.getUserAiMetrics().getAiUsageCount() : 0;
            }
        }
        profile.put("aiUsageCount", aiUsageCount);
        
        if (user.getUserSubscriptions() != null && user.getUserSubscriptions().getSubscriptionExpiresAt() != null) {
            profile.put("subscriptionExpiresAt", user.getUserSubscriptions().getSubscriptionExpiresAt().toString());
        } else {
            profile.put("subscriptionExpiresAt", null);
        }
        
        return profile;
    }

    private AuthResponse createAuthResponse(User user, String message) {
        String accessToken = jwtUtils.generateToken(user.getEmail(), user.getId());
        String refreshToken = jwtUtils.generateRefreshToken(user.getEmail(), user.getId());
        return new AuthResponse(message, accessToken, refreshToken, "Bearer", "3600");
    }

    public AuthResponse refreshToken(String refreshToken) {
        try {
            String email = jwtUtils.extractEmail(refreshToken);
            
            if (email == null) {
                throw new RuntimeException("AUTH_ERROR: Token inválido.");
            }
            
            if (!jwtUtils.isRefreshTokenValid(refreshToken, email)) {
                throw new RuntimeException("AUTH_ERROR: Refresh Token expirado ou inválido.");
            }
            
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("AUTH_ERROR: Usuário não encontrado."));
                    
            String newAccessToken = jwtUtils.generateToken(user.getEmail(), user.getId());
            String newRefreshToken = jwtUtils.generateRefreshToken(user.getEmail(), user.getId());
            
            return new AuthResponse("Token atualizado com sucesso", newAccessToken, newRefreshToken, "Bearer", "3600");
        } catch (Exception e) {
            throw new RuntimeException("AUTH_ERROR: Ocorreu um erro ao renovar o token: " + e.getMessage());
        }
    }

    private String generateMixedCode() {
        SecureRandom random = new SecureRandom();
        String letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        String numbers = "0123456789";
        
        List<Character> chars = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            chars.add(letters.charAt(random.nextInt(letters.length())));
            chars.add(numbers.charAt(random.nextInt(numbers.length())));
        }
        
        Collections.shuffle(chars, random);
        StringBuilder sb = new StringBuilder();
        for (char c : chars) {
            sb.append(c);
        }
        return sb.toString();
    }

    public void deleteUserAccount(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("VALIDATION_ERROR: Usuário não encontrado."));
        
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("AUTH_ERROR: Senha incorreta.");
        }
        
        pdfHistoryRepository.unpublishAllByUserId(user.getId());
        userRepository.delete(user);
        logger.info("Conta excluída (soft delete) pelo usuário: {}", email);
    }
}

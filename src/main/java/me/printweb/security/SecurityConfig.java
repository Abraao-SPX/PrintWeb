package me.printweb.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    @Value("${cors.allowed-origins:http://localhost:3000}")
    private String allowedOrigins;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(request -> {
                CorsConfiguration config = new CorsConfiguration();
                config.setAllowedOriginPatterns(List.of(allowedOrigins.split(",")));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(List.of("Authorization", "Content-Type", "Accept", "X-Requested-With"));
                config.setAllowCredentials(true);
                return config;
            }))
            .headers(headers -> headers
                .httpStrictTransportSecurity(hsts -> hsts
                    .includeSubDomains(true)
                    .maxAgeInSeconds(31536000)
                )
                .contentSecurityPolicy(csp -> csp
                    .policyDirectives("default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdnjs.cloudflare.com https://www.googletagmanager.com https://unpkg.com https://cdn.jsdelivr.net blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com https://unpkg.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: blob: https: http:; connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://cdnjs.cloudflare.com; frame-src 'self'; worker-src 'self' blob:;")
                )
                .frameOptions(frame -> frame.deny())
                .xssProtection(xss -> xss.headerValue(org.springframework.security.web.header.writers.XXssProtectionHeaderWriter.HeaderValue.ENABLED_MODE_BLOCK))
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // 1. Arquivos estáticos e recursos web públicos
                .requestMatchers(
                    "/",
                    "/index.html",
                    "/assets/**",
                    "/favicon.ico",
                    "/*.png",
                    "/*.svg",
                    "/robots.txt",
                    "/sitemap.xml",
                    "/*.css",
                    "/*.js"
                ).permitAll()
                // 2. Rotas públicas de autenticação
                .requestMatchers(
                    "/register",
                    "/login",
                    "/refresh",
                    "/forgot-password",
                    "/reset-password"
                ).permitAll()
                // 3. Documentos PDFs públicos e Webhook de pagamento
                .requestMatchers(
                    "/pdfs/public/**",
                    "/api/payment/webhook-mp"
                ).permitAll()
                // 4. Registro de consentimento LGPD (visitantes e anônimos)
                .requestMatchers("/api/lgpd/consent").permitAll()
                // 5. Métricas e integridade públicas (Actuator) e WebSocket
                .requestMatchers(
                    "/actuator/health",
                    "/actuator/info",
                    "/ws/**"
                ).permitAll()
                // 6. Encaminhamento e navegação SPA
                .requestMatchers(
                    "/planos",
                    "/privacidade",
                    "/privacy",
                    "/termos",
                    "/terms",
                    "/shared/**",
                    "/sys-health-check-m9x2"
                ).permitAll()
                // 7. Endpoints protegidos da API (devem estar explicitamente autenticados)
                .requestMatchers(
                    "/protected",
                    "/me",
                    "/request-verification",
                    "/verify-email",
                    "/logout",
                    "/pdfs/**",
                    "/api/generate/**",
                    "/api/generate",
                    "/api/generate-partial",
                    "/api/chat-tutor",
                    "/api/humanize",
                    "/api/payment/subscribe",
                    "/api/feedback",
                    "/api/lgpd/**",
                    "/api/folders/**",
                    "/api/tags/**",
                    "/api/flashcards/**",
                    "/api/sys-health-check-m9x2/**"
                ).authenticated()
                // 8. Rota fallback SPA de nível único (apenas se não casou com endpoints acima)
                .requestMatchers("/*").permitAll()
                // 9. Bloqueio padrão para qualquer outra requisição não listada
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}

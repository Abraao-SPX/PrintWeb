package me.printweb.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import me.printweb.model.AccessLog;
import me.printweb.repository.AccessLogRepository;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class AccessLogFilter extends OncePerRequestFilter {

    private static final Logger logger = LoggerFactory.getLogger(AccessLogFilter.class);
    private final AccessLogRepository accessLogRepository;
    private final ExecutorService executor = Executors.newSingleThreadExecutor(); // Para logar de forma assíncrona

    public AccessLogFilter(AccessLogRepository accessLogRepository) {
        this.accessLogRepository = accessLogRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        String ipAddress = request.getHeader("X-Forwarded-For");
        if (ipAddress == null || ipAddress.isEmpty() || "unknown".equalsIgnoreCase(ipAddress)) {
            ipAddress = request.getRemoteAddr();
        }

        final String finalIp = ipAddress;
        final String endpoint = request.getRequestURI();
        final String method = request.getMethod();
        final String userAgent = request.getHeader("User-Agent");

        // Grava o log assincronamente para não bloquear a requisição
        executor.submit(() -> {
            try {
                AccessLog log = new AccessLog(finalIp, endpoint, method, userAgent, LocalDateTime.now());
                accessLogRepository.save(log);
            } catch (Exception e) {
                // Ignore erros de log para não derrubar a aplicação
                logger.warn("Erro ao salvar log de acesso: {}", e.getMessage());
            }
        });

        filterChain.doFilter(request, response);
    }
    
    @Override
    public void destroy() {
        executor.shutdown();
        super.destroy();
    }
}

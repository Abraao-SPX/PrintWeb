package me.printweb.config;

import me.printweb.model.User;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import me.printweb.security.JwtUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.MultiValueMap;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
public class WebSocketAuthHandshakeInterceptor implements HandshakeInterceptor {

    private static final Logger logger = LoggerFactory.getLogger(WebSocketAuthHandshakeInterceptor.class);
    private static final String DEFAULT_ROOM = "global";

    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;
    private final PdfHistoryRepository pdfHistoryRepository;

    public WebSocketAuthHandshakeInterceptor(
            JwtUtils jwtUtils,
            UserRepository userRepository,
            PdfHistoryRepository pdfHistoryRepository) {
        this.jwtUtils = jwtUtils;
        this.userRepository = userRepository;
        this.pdfHistoryRepository = pdfHistoryRepository;
    }

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes) {
        String token = extractToken(request);
        if (token == null || token.isBlank()) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        String userEmail;
        try {
            userEmail = jwtUtils.extractEmail(token);
        } catch (Exception e) {
            logger.debug("WebSocket handshake rejected: invalid JWT ({})", e.getMessage());
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        if (userEmail == null || userEmail.isBlank()) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        Optional<User> userOpt = userRepository.findByEmail(userEmail);
        if (userOpt.isEmpty()) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        User user = userOpt.get();
        boolean valid;
        try {
            valid = jwtUtils.isTokenValid(token, user.getEmail());
        } catch (Exception e) {
            valid = false;
        }

        if (!valid) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        String docId = extractDocId(request.getURI());
        if (!isAuthorizedForRoom(docId, user)) {
            logger.warn("WebSocket handshake forbidden: userId={}, docId={}", user.getId(), docId);
            response.setStatusCode(HttpStatus.FORBIDDEN);
            return false;
        }

        attributes.put("userId", user.getId());
        attributes.put("userEmail", user.getEmail());
        return true;
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Exception exception) {
        // No-op
    }

    private String extractToken(ServerHttpRequest request) {
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String bearerToken = authHeader.substring(7).trim();
            if (!bearerToken.isEmpty()) {
                return bearerToken;
            }
        }

        URI uri = request.getURI();
        if (uri != null) {
            try {
                String queryToken = UriComponentsBuilder.fromUri(uri)
                        .build()
                        .getQueryParams()
                        .getFirst("token");
                if (queryToken != null && !queryToken.isBlank()) {
                    return decodeSafely(queryToken.trim());
                }
            } catch (Exception e) {
                logger.debug("Failed to parse token from WebSocket URI: {}", e.getMessage());
            }
        }

        return null;
    }

    private String extractDocId(URI uri) {
        if (uri == null) {
            return DEFAULT_ROOM;
        }

        try {
            MultiValueMap<String, String> queryParams = UriComponentsBuilder.fromUri(uri).build().getQueryParams();
            for (Map.Entry<String, List<String>> entry : queryParams.entrySet()) {
                String key = entry.getKey();
                if ("doc".equalsIgnoreCase(key) || "documentId".equalsIgnoreCase(key) || "room".equalsIgnoreCase(key)) {
                    List<String> values = entry.getValue();
                    if (values != null && !values.isEmpty() && values.get(0) != null && !values.get(0).isBlank()) {
                        return decodeSafely(values.get(0).trim());
                    }
                }
            }
        } catch (Exception e) {
            logger.debug("Failed to parse docId from query params: {}", e.getMessage());
        }

        String path = uri.getPath();
        if (path != null) {
            String prefix = "/ws/yjs/";
            int idx = path.indexOf(prefix);
            if (idx != -1) {
                String sub = path.substring(idx + prefix.length()).trim();
                if (sub.endsWith("/")) {
                    sub = sub.substring(0, sub.length() - 1).trim();
                }
                if (!sub.isBlank()) {
                    return decodeSafely(sub);
                }
            }
        }

        return DEFAULT_ROOM;
    }

    private String decodeSafely(String value) {
        try {
            return URLDecoder.decode(value, StandardCharsets.UTF_8);
        } catch (Exception e) {
            return value;
        }
    }

    private boolean isAuthorizedForRoom(String docId, User user) {
        try {
            Long id = Long.parseLong(docId);
            return user.getId() != null && pdfHistoryRepository.findByIdAndUserId(id, user.getId()).isPresent();
        } catch (NumberFormatException ignored) {
            if (DEFAULT_ROOM.equals(docId)) {
                return true;
            }
            if (user.getId() != null && docId.startsWith("user-" + user.getId() + "-")) {
                return true;
            }
            return pdfHistoryRepository.findByPublicTokenAndIsPublicTrue(docId).isPresent();
        }
    }
}

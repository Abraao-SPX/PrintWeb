package me.printweb.config;

import io.jsonwebtoken.MalformedJwtException;
import me.printweb.model.PdfHistory;
import me.printweb.model.User;
import me.printweb.repository.PdfHistoryRepository;
import me.printweb.repository.UserRepository;
import me.printweb.security.JwtUtils;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServletServerHttpRequest;
import org.springframework.http.server.ServletServerHttpResponse;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.socket.WebSocketHandler;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WebSocketAuthHandshakeInterceptorTest {

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private UserRepository userRepository;

    @Mock
    private PdfHistoryRepository pdfHistoryRepository;

    @Mock
    private WebSocketHandler webSocketHandler;

    private WebSocketAuthHandshakeInterceptor interceptor;
    private User user;

    @BeforeEach
    void setUp() {
        interceptor = new WebSocketAuthHandshakeInterceptor(jwtUtils, userRepository, pdfHistoryRepository);
        user = new User("Alice", "alice@example.com", "encoded");
        user.setId(1L);
    }

    private ServletServerHttpRequest buildRequest(String path, String query, String authHeader) {
        MockHttpServletRequest servletRequest = new MockHttpServletRequest("GET", path);
        servletRequest.setServerName("localhost");
        servletRequest.setServerPort(8080);
        if (query != null) {
            servletRequest.setQueryString(query);
        }
        if (authHeader != null) {
            servletRequest.addHeader("Authorization", authHeader);
        }
        return new ServletServerHttpRequest(servletRequest);
    }

    @Test
    void shouldRejectWith401WhenTokenIsMissing() {
        ServletServerHttpRequest request = buildRequest("/ws/yjs", "doc=10", null);
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);
        Map<String, Object> attributes = new HashMap<>();

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, attributes);

        assertFalse(allowed);
        assertEquals(HttpStatus.UNAUTHORIZED.value(), rawResponse.getStatus());
        assertTrue(attributes.isEmpty());
    }

    @Test
    void shouldRejectWith401WhenTokenIsInvalidOrMalformed() {
        when(jwtUtils.extractEmail("bad.token")).thenThrow(new MalformedJwtException("invalid"));

        ServletServerHttpRequest request = buildRequest("/ws/yjs", "doc=10&token=bad.token", null);
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, new HashMap<>());

        assertFalse(allowed);
        assertEquals(HttpStatus.UNAUTHORIZED.value(), rawResponse.getStatus());
    }

    @Test
    void shouldRejectWith401WhenUserNotFound() {
        when(jwtUtils.extractEmail("valid.token")).thenReturn("ghost@example.com");
        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());

        ServletServerHttpRequest request = buildRequest("/ws/yjs", "token=valid.token", null);
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, new HashMap<>());

        assertFalse(allowed);
        assertEquals(HttpStatus.UNAUTHORIZED.value(), rawResponse.getStatus());
    }

    @Test
    void shouldRejectWith401WhenJwtValidationReturnsFalse() {
        when(jwtUtils.extractEmail("expired.token")).thenReturn("alice@example.com");
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(jwtUtils.isTokenValid("expired.token", "alice@example.com")).thenReturn(false);

        ServletServerHttpRequest request = buildRequest("/ws/yjs", null, "Bearer expired.token");
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, new HashMap<>());

        assertFalse(allowed);
        assertEquals(HttpStatus.UNAUTHORIZED.value(), rawResponse.getStatus());
    }

    @Test
    void shouldAllowOwnerAccessToNumericDocumentAndStoreAttributes() {
        when(jwtUtils.extractEmail("valid.token")).thenReturn("alice@example.com");
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(jwtUtils.isTokenValid("valid.token", "alice@example.com")).thenReturn(true);
        when(pdfHistoryRepository.findByIdAndUserId(42L, 1L)).thenReturn(Optional.of(new PdfHistory()));

        ServletServerHttpRequest request = buildRequest("/ws/yjs", "doc=42", "Bearer valid.token");
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);
        Map<String, Object> attributes = new HashMap<>();

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, attributes);

        assertTrue(allowed);
        assertEquals(1L, attributes.get("userId"));
        assertEquals("alice@example.com", attributes.get("userEmail"));
    }

    @Test
    void shouldRejectOtherUserAccessToNumericDocumentWith403() {
        when(jwtUtils.extractEmail("valid.token")).thenReturn("alice@example.com");
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(jwtUtils.isTokenValid("valid.token", "alice@example.com")).thenReturn(true);
        when(pdfHistoryRepository.findByIdAndUserId(99L, 1L)).thenReturn(Optional.empty());

        ServletServerHttpRequest request = buildRequest("/ws/yjs/99", "token=valid.token", null);
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);
        Map<String, Object> attributes = new HashMap<>();

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, attributes);

        assertFalse(allowed);
        assertEquals(HttpStatus.FORBIDDEN.value(), rawResponse.getStatus());
        assertTrue(attributes.isEmpty());
    }

    @Test
    void shouldAllowAccessToPublicDocumentToken() {
        when(jwtUtils.extractEmail("valid.token")).thenReturn("alice@example.com");
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(jwtUtils.isTokenValid("valid.token", "alice@example.com")).thenReturn(true);
        when(pdfHistoryRepository.findByPublicTokenAndIsPublicTrue("pub-uuid-123")).thenReturn(Optional.of(new PdfHistory()));

        ServletServerHttpRequest request = buildRequest("/ws/yjs", "doc=pub-uuid-123&token=valid.token", null);
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();
        ServletServerHttpResponse response = new ServletServerHttpResponse(rawResponse);

        boolean allowed = interceptor.beforeHandshake(request, response, webSocketHandler, new HashMap<>());

        assertTrue(allowed);
    }

    @Test
    void shouldAllowOwnUserNamespaceAndRejectOtherUserNamespace() {
        when(jwtUtils.extractEmail("valid.token")).thenReturn("alice@example.com");
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(jwtUtils.isTokenValid("valid.token", "alice@example.com")).thenReturn(true);

        ServletServerHttpRequest ownRoomReq = buildRequest("/ws/yjs", "doc=user-1-draft&token=valid.token", null);
        MockHttpServletResponse ownRawResp = new MockHttpServletResponse();
        assertTrue(interceptor.beforeHandshake(ownRoomReq, new ServletServerHttpResponse(ownRawResp), webSocketHandler, new HashMap<>()));

        when(pdfHistoryRepository.findByPublicTokenAndIsPublicTrue("user-10-draft")).thenReturn(Optional.empty());
        ServletServerHttpRequest otherRoomReq = buildRequest("/ws/yjs", "doc=user-10-draft&token=valid.token", null);
        MockHttpServletResponse otherRawResp = new MockHttpServletResponse();
        boolean otherAllowed = interceptor.beforeHandshake(otherRoomReq, new ServletServerHttpResponse(otherRawResp), webSocketHandler, new HashMap<>());

        assertFalse(otherAllowed);
        assertEquals(HttpStatus.FORBIDDEN.value(), otherRawResp.getStatus());
    }

    @Test
    void shouldAllowGlobalRoomByDefault() {
        when(jwtUtils.extractEmail("valid.token")).thenReturn("alice@example.com");
        when(userRepository.findByEmail("alice@example.com")).thenReturn(Optional.of(user));
        when(jwtUtils.isTokenValid("valid.token", "alice@example.com")).thenReturn(true);

        ServletServerHttpRequest request = buildRequest("/ws/yjs", "token=valid.token", null);
        MockHttpServletResponse rawResponse = new MockHttpServletResponse();

        boolean allowed = interceptor.beforeHandshake(request, new ServletServerHttpResponse(rawResponse), webSocketHandler, new HashMap<>());

        assertTrue(allowed);
    }
}

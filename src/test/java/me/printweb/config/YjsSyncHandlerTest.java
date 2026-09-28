package me.printweb.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.web.socket.BinaryMessage;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;

import java.net.URI;
import java.nio.ByteBuffer;
import java.util.HashMap;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

class YjsSyncHandlerTest {

    private YjsSyncHandler handler;

    @BeforeEach
    void setUp() {
        handler = new YjsSyncHandler();
    }

    private WebSocketSession createMockSession(String id, String uriStr) {
        WebSocketSession session = Mockito.mock(WebSocketSession.class);
        when(session.getId()).thenReturn(id);
        when(session.isOpen()).thenReturn(true);
        when(session.getUri()).thenReturn(uriStr != null ? URI.create(uriStr) : null);

        Map<String, Object> attributes = new HashMap<>();
        when(session.getAttributes()).thenReturn(attributes);
        return session;
    }

    @Test
    @DisplayName("Should extract documentId from query param and register session into its room")
    void shouldRegisterSessionInQueryParamRoom() throws Exception {
        WebSocketSession session = createMockSession("sess-1", "ws://localhost:8080/ws/yjs?doc=document-alpha");

        handler.afterConnectionEstablished(session);

        assertThat(handler.getDocumentRooms()).containsKey("document-alpha");
        assertThat(handler.getDocumentRooms().get("document-alpha")).contains(session);
        assertThat(session.getAttributes().get("documentId")).isEqualTo("document-alpha");
    }

    @Test
    @DisplayName("Should extract documentId from path parameter and register session")
    void shouldRegisterSessionInPathParamRoom() throws Exception {
        WebSocketSession session = createMockSession("sess-2", "ws://localhost:8080/ws/yjs/doc-beta");

        handler.afterConnectionEstablished(session);

        assertThat(handler.getDocumentRooms()).containsKey("doc-beta");
        assertThat(handler.getDocumentRooms().get("doc-beta")).contains(session);
    }

    @Test
    @DisplayName("Should use 'global' default room when no document is specified")
    void shouldUseGlobalRoomAsFallback() throws Exception {
        WebSocketSession session = createMockSession("sess-3", "ws://localhost:8080/ws/yjs");

        handler.afterConnectionEstablished(session);

        assertThat(handler.getDocumentRooms()).containsKey("global");
        assertThat(handler.getDocumentRooms().get("global")).contains(session);
    }

    @Test
    @DisplayName("Should broadcast binary message exclusively to other sessions in the same room")
    void shouldBroadcastExclusivelyToSameRoomSessions() throws Exception {
        // Room A sessions
        WebSocketSession user1DocA = createMockSession("user-1-docA", "ws://localhost:8080/ws/yjs?doc=roomA");
        WebSocketSession user2DocA = createMockSession("user-2-docA", "ws://localhost:8080/ws/yjs?doc=roomA");

        // Room B session (should NOT receive Room A messages)
        WebSocketSession user3DocB = createMockSession("user-3-docB", "ws://localhost:8080/ws/yjs?doc=roomB");

        handler.afterConnectionEstablished(user1DocA);
        handler.afterConnectionEstablished(user2DocA);
        handler.afterConnectionEstablished(user3DocB);

        BinaryMessage message = new BinaryMessage(ByteBuffer.wrap(new byte[]{1, 2, 3, 4}));

        // user1 sends update in roomA
        handler.handleBinaryMessage(user1DocA, message);

        // user2DocA in same room MUST receive the message
        verify(user2DocA, times(1)).sendMessage(message);

        // user1DocA (the sender) must NOT receive its own message
        verify(user1DocA, never()).sendMessage(any());

        // user3DocB in roomB must NOT receive any message from roomA (NO data leakage)
        verify(user3DocB, never()).sendMessage(any());
    }

    @Test
    @DisplayName("Should clean up session on disconnect and remove room when empty")
    void shouldCleanUpEmptyRoomsOnDisconnect() throws Exception {
        WebSocketSession session1 = createMockSession("sess-clean-1", "ws://localhost:8080/ws/yjs?doc=temp-room");
        WebSocketSession session2 = createMockSession("sess-clean-2", "ws://localhost:8080/ws/yjs?doc=temp-room");

        handler.afterConnectionEstablished(session1);
        handler.afterConnectionEstablished(session2);

        assertThat(handler.getDocumentRooms().get("temp-room")).hasSize(2);

        // Disconnect session 1
        handler.afterConnectionClosed(session1, CloseStatus.NORMAL);
        assertThat(handler.getDocumentRooms()).containsKey("temp-room");
        assertThat(handler.getDocumentRooms().get("temp-room")).hasSize(1);

        // Disconnect session 2 -> room should be removed
        handler.afterConnectionClosed(session2, CloseStatus.NORMAL);
        assertThat(handler.getDocumentRooms()).doesNotContainKey("temp-room");
    }
}

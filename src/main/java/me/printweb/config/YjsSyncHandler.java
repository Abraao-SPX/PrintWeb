package me.printweb.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.BinaryMessage;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.BinaryWebSocketHandler;

import java.io.IOException;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
public class YjsSyncHandler extends BinaryWebSocketHandler {

    private static final Logger logger = LoggerFactory.getLogger(YjsSyncHandler.class);
    private static final String DEFAULT_ROOM = "global";
    private static final String ATTR_DOC_ID = "documentId";

    // Room management: map each documentId to its set of active WebSocket sessions
    private final Map<String, Set<WebSocketSession>> documentRooms = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String docId = extractDocumentId(session);
        session.getAttributes().put(ATTR_DOC_ID, docId);

        documentRooms.compute(docId, (k, sessions) -> {
            if (sessions == null) {
                sessions = new CopyOnWriteArraySet<>();
            }
            sessions.add(session);
            return sessions;
        });

        int roomSize = documentRooms.get(docId) != null ? documentRooms.get(docId).size() : 1;
        logger.info("Yjs WebSocket connected: sessionId={}, docId={}, sessionsInRoom={}",
                session.getId(), docId, roomSize);
    }

    @Override
    protected void handleBinaryMessage(WebSocketSession session, BinaryMessage message) throws Exception {
        String docId = (String) session.getAttributes().get(ATTR_DOC_ID);
        if (docId == null) {
            docId = extractDocumentId(session);
        }

        Set<WebSocketSession> roomSessions = documentRooms.get(docId);
        if (roomSessions == null || roomSessions.isEmpty()) {
            return;
        }

        // Broadcast the Yjs binary update EXCLUSIVELY to other clients in the same document room
        for (WebSocketSession s : roomSessions) {
            if (s.isOpen() && !s.getId().equals(session.getId())) {
                try {
                    synchronized (s) {
                        if (s.isOpen()) {
                            s.sendMessage(message);
                        }
                    }
                } catch (IOException e) {
                    logger.warn("Failed to broadcast Yjs binary message to session {} in room {}: {}",
                            s.getId(), docId, e.getMessage());
                }
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        String docId = (String) session.getAttributes().get(ATTR_DOC_ID);
        if (docId == null) {
            docId = extractDocumentId(session);
        }

        documentRooms.computeIfPresent(docId, (k, sessions) -> {
            sessions.remove(session);
            return sessions.isEmpty() ? null : sessions;
        });

        logger.info("Yjs WebSocket disconnected: sessionId={}, docId={}, status={}",
                session.getId(), docId, status);
    }

    @Override
    public void handleTransportError(WebSocketSession session, Throwable exception) throws Exception {
        logger.error("Yjs WebSocket transport error for session {}: {}", session.getId(), exception.getMessage());
        try {
            if (session.isOpen()) {
                session.close(CloseStatus.SERVER_ERROR);
            }
        } catch (IOException ignored) {
        }
    }

    /**
     * Extracts document ID from session URI (query parameter ?doc=... or path parameter /ws/yjs/{docId}).
     * Defaults to "global" if not specified.
     */
    private String extractDocumentId(WebSocketSession session) {
        URI uri = session.getUri();
        if (uri == null) {
            return DEFAULT_ROOM;
        }

        // 1. Check query parameter: ?doc=... or ?documentId=... or ?room=...
        String query = uri.getQuery();
        if (query != null && !query.isBlank()) {
            String[] params = query.split("&");
            for (String param : params) {
                int eqIdx = param.indexOf('=');
                if (eqIdx > 0) {
                    String key = param.substring(0, eqIdx).trim();
                    String val = param.substring(eqIdx + 1).trim();
                    if (("doc".equalsIgnoreCase(key) || "documentId".equalsIgnoreCase(key) || "room".equalsIgnoreCase(key))
                            && !val.isBlank()) {
                        try {
                            return URLDecoder.decode(val, StandardCharsets.UTF_8);
                        } catch (Exception e) {
                            return val;
                        }
                    }
                }
            }
        }

        // 2. Check path parameter: /ws/yjs/{docId}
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
                    try {
                        return URLDecoder.decode(sub, StandardCharsets.UTF_8);
                    } catch (Exception e) {
                        return sub;
                    }
                }
            }
        }

        return DEFAULT_ROOM;
    }

    /**
     * Returns an unmodifiable view of active document rooms (useful for telemetry / testing).
     */
    public Map<String, Set<WebSocketSession>> getDocumentRooms() {
        return Collections.unmodifiableMap(documentRooms);
    }
}

package me.printweb.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;
import org.springframework.beans.factory.annotation.Autowired;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    @Autowired
    private YjsSyncHandler yjsSyncHandler;

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        // Permitimos origens de qualquer lugar para dev/teste local
        // Suporta tanto query parameter (/ws/yjs?doc=...) quanto path parameter (/ws/yjs/{docId})
        registry.addHandler(yjsSyncHandler, "/ws/yjs", "/ws/yjs/**").setAllowedOrigins("*");
    }
}

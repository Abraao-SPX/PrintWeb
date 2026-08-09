package me.printweb.controller;

import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import me.printweb.repository.UserSubscriptionsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/sys-health-check-m9x2")
public class SysHealthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserSubscriptionsRepository userSubscriptionsRepository;

    @GetMapping("/metrics")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> getMetrics() {
        long totalUsers = userRepository.count();
        long premiumUsers = userSubscriptionsRepository.countByIsPremiumTrue();
        long deletedUsers = userRepository.countByDeletedAtIsNotNull();

        List<User> users = userRepository.findAll(PageRequest.of(0, 100)).getContent();

        // Limpa campos sensíveis antes de enviar
        users.forEach(u -> {
            u.setPassword(null);
            u.setVerificationCode(null);
            u.setResetCode(null);
        });

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "premiumUsers", premiumUsers,
                "deletedUsers", deletedUsers,
                "users", users
        ));
    }
}

package me.printweb.controller;

import me.printweb.dto.SysHealthUserDto;
import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import me.printweb.repository.UserSubscriptionsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/sys-health-check-m9x2")
public class SysHealthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserSubscriptionsRepository userSubscriptionsRepository;

    @GetMapping("/metrics")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'admin') or hasAnyAuthority('ROLE_ADMIN', 'ROLE_SUPER_ADMIN', 'ADMIN', 'admin', 'SUPER_ADMIN')")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getMetrics() {
        long totalUsers = userRepository.count();
        long premiumUsers = userSubscriptionsRepository.countByIsPremiumTrue();
        long deletedUsers = userRepository.countUsersInQuarantine();

        List<User> users = userRepository.findAll(PageRequest.of(0, 100)).getContent();

        List<SysHealthUserDto> userDtos = users.stream()
                .map(this::toDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "premiumUsers", premiumUsers,
                "deletedUsers", deletedUsers,
                "users", userDtos
        ));
    }

    private SysHealthUserDto toDto(User u) {
        boolean isPremium = false;
        try {
            if (u.getUserSubscriptions() != null) {
                isPremium = u.getUserSubscriptions().isPremium();
            }
        } catch (Exception ignored) {}

        int aiCount = 0;
        try {
            if (u.getUserAiMetrics() != null && u.getUserAiMetrics().getAiUsageCount() != null) {
                aiCount = u.getUserAiMetrics().getAiUsageCount();
            }
        } catch (Exception ignored) {}

        return new SysHealthUserDto(
                u.getId(),
                u.getUsername(),
                u.getEmail(),
                u.getRole(),
                isPremium,
                aiCount,
                null,
                u.getDeletedAt()
        );
    }
}

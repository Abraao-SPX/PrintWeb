package me.printweb.service;

import me.printweb.dto.AuthRequest;
import me.printweb.dto.AuthResponse;
import me.printweb.dto.RegisterRequest;
import me.printweb.dto.ResetPasswordRequest;
import me.printweb.model.User;
import me.printweb.repository.UserRepository;
import me.printweb.security.JwtUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final EmailService emailService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtils jwtUtils, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.emailService = emailService;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.email()).isPresent()) {
            throw new RuntimeException("UNIQUE_CONSTRAINT_ERROR: Este e-mail já está cadastrado.");
        }

        User user = new User(request.username(), request.email(), passwordEncoder.encode(request.password()));
        userRepository.save(user);

        return createAuthResponse(user, "Usuário registrado com sucesso!");
    }

    public AuthResponse login(AuthRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.email());

        if (userOpt.isEmpty() || !passwordEncoder.matches(request.password(), userOpt.get().getPassword())) {
            throw new RuntimeException("AUTH_ERROR: Credenciais inválidas.");
        }

        return createAuthResponse(userOpt.get(), "Login realizado com sucesso!");
    }

    public Map<String, Object> requestPasswordReset(String email) {
        // Resposta genérica para prevenir enumeração de usuários
        Map<String, Object> genericResponse = Map.of(
            "message", "Se o e-mail estiver cadastrado, um código de redefinição será enviado.",
            "simulation", false
        );

        if (email == null || email.isBlank()) {
            return genericResponse;
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            return genericResponse;
        }

        User user = userOpt.get();
        String code = generateMixedCode();
        user.setResetCode(code);
        user.setResetExpires(LocalDateTime.now().plusMinutes(15));
        user.setResetAttempts(0);
        userRepository.save(user);

        boolean emailSent = emailService.sendResetEmail(email, code);

        return Map.of(
            "message", "Se o e-mail estiver cadastrado, um código de redefinição será enviado.",
            "simulation", !emailSent
        );
    }

    public Map<String, String> verifyAndResetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new RuntimeException("VALIDATION_ERROR: Nenhum usuário encontrado com este e-mail."));

        if (user.getResetExpires() == null || LocalDateTime.now().isAfter(user.getResetExpires())) {
            throw new RuntimeException("VALIDATION_ERROR: O código de verificação expirou. Solicite um novo código.");
        }

        if (user.getResetCode() == null || !user.getResetCode().equals(request.code())) {
            user.setResetAttempts(user.getResetAttempts() + 1);
            if (user.getResetAttempts() >= 3) {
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
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));
        
        if (user.isEmailVerified()) {
            throw new RuntimeException("E-mail já verificado.");
        }

        String code = generateMixedCode();
        user.setVerificationCode(code);
        userRepository.save(user);

        boolean emailSent = emailService.sendVerificationEmail(email, code);

        return Map.of(
            "message", "Código de verificação enviado.",
            "simulation", !emailSent
        );
    }

    public Map<String, String> verifyEmail(String email, String code) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));

        if (user.isEmailVerified()) {
            throw new RuntimeException("E-mail já verificado.");
        }

        if (user.getVerificationCode() == null || !user.getVerificationCode().equals(code)) {
            throw new RuntimeException("Código de verificação inválido.");
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        userRepository.save(user);

        return Map.of("message", "E-mail verificado com sucesso!");
    }

    public Map<String, Object> getUserProfile(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado."));
        return Map.of(
            "id", user.getId(),
            "username", user.getUsername(),
            "email", user.getEmail(),
            "role", user.getRole(),
            "emailVerified", user.isEmailVerified()
        );
    }

    private AuthResponse createAuthResponse(User user, String message) {
        String token = jwtUtils.generateToken(user.getEmail(), user.getId());
        return new AuthResponse(message, token, "Bearer", "1h");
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
}

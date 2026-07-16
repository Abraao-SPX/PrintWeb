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
        String code = String.format("%06d", new SecureRandom().nextInt(1_000_000));
        user.setResetCode(code);
        user.setResetExpires(LocalDateTime.now().plusMinutes(15));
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

        if (user.getResetCode() == null || !user.getResetCode().equals(request.code())) {
            throw new RuntimeException("VALIDATION_ERROR: Código de verificação incorreto.");
        }

        if (user.getResetExpires() == null || LocalDateTime.now().isAfter(user.getResetExpires())) {
            throw new RuntimeException("VALIDATION_ERROR: O código de verificação expirou. Solicite um novo código.");
        }

        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new RuntimeException("VALIDATION_ERROR: A confirmação de senha não coincide com a nova senha.");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setResetCode(null);
        user.setResetExpires(null);
        userRepository.save(user);

        return Map.of("message", "Senha redefinida com sucesso!");
    }

    private AuthResponse createAuthResponse(User user, String message) {
        String token = jwtUtils.generateToken(user.getEmail(), user.getId());
        return new AuthResponse(message, token, "Bearer", "1h");
    }
}

package me.printweb.service;

import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @org.springframework.beans.factory.annotation.Value("${spring.mail.username:}")
    private String senderEmail;

    public boolean sendResetEmail(String email, String code) {
        if (mailSender == null) {
            simulateEmail(email, code);
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (senderEmail != null && !senderEmail.isEmpty()) {
                helper.setFrom(senderEmail);
            }
            helper.setTo(email);
            helper.setSubject("Código de Redefinição de Senha - PrintWeb");

            String htmlContent = "<div style=\"font-family: sans-serif; max-width: 500px; padding: 20px; border: 1px solid #e1e4e8; border-radius: 8px;\">" +
                    "<h2 style=\"color: #0d2b45; margin-top: 0;\">Redefinição de Senha - PrintWeb</h2>" +
                    "<p>Olá,</p>" +
                    "<p>Recebemos uma solicitação para redefinir a senha da sua conta associada a este e-mail.</p>" +
                    "<div style=\"background: #f0f4f8; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0;\">" +
                    "<span style=\"font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #0d2b45;\">" + code + "</span>" +
                    "</div>" +
                    "<p style=\"font-size: 12px; color: #7f8c8d;\">Este código é válido por 15 minutos. Se você não solicitou essa alteração, ignore este e-mail.</p>" +
                    "</div>";

            helper.setText("Seu código de redefinição de senha é: " + code, htmlContent);
            mailSender.send(message);
            System.out.println("[EMAIL] E-mail de redefinição enviado com sucesso para: " + email);
            return true;
        } catch (Exception e) {
            System.err.println("[EMAIL] Falha ao enviar e-mail de redefinição via SMTP: " + e.getMessage());
            simulateEmail(email, code);
            return false;
        }
    }

    private void simulateEmail(String email, String code) {
        System.out.println("========================================================================");
        System.out.println("[EMAIL SIMULATION] Código de redefinição para " + email + ": " + code);
        System.out.println("========================================================================");
    }
}

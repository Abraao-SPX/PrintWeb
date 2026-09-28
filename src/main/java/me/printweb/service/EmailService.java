package me.printweb.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String senderEmail;

    @Value("${app.admin.email:}")
    private String adminEmail;

    public EmailService(@Autowired(required = false) JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public boolean sendResetEmail(String email, String code) {
        if (mailSender == null) {
            log.warn("[EMAIL] JavaMailSender não configurado. E-mail simulado para: {}", email);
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
            log.info("[EMAIL] E-mail de redefinição enviado com sucesso para: {}", email);
            return true;
        } catch (Exception e) {
            log.error("[EMAIL] Falha ao enviar e-mail de redefinição via SMTP para: {}", email, e);
            return false;
        }
    }

    public boolean sendVerificationEmail(String email, String code) {
        if (mailSender == null) {
            log.warn("[EMAIL] JavaMailSender não configurado. E-mail de verificação simulado para: {}", email);
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            if (senderEmail != null && !senderEmail.isEmpty()) {
                helper.setFrom(senderEmail);
            }
            helper.setTo(email);
            helper.setSubject("Confirme seu e-mail - PrintWeb");

            String htmlContent = "<div style=\"font-family: sans-serif; max-width: 500px; padding: 20px; border: 1px solid #e1e4e8; border-radius: 8px;\">" +
                    "<h2 style=\"color: #0d2b45; margin-top: 0;\">Verificação de E-mail - PrintWeb</h2>" +
                    "<p>Olá,</p>" +
                    "<p>Para utilizar os recursos de Inteligência Artificial da plataforma, precisamos confirmar seu e-mail.</p>" +
                    "<div style=\"background: #f0f4f8; padding: 15px; border-radius: 6px; text-align: center; margin: 20px 0;\">" +
                    "<span style=\"font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #0d2b45;\">" + code + "</span>" +
                    "</div>" +
                    "<p style=\"font-size: 12px; color: #7f8c8d;\">Se você não solicitou essa verificação, ignore este e-mail.</p>" +
                    "</div>";

            helper.setText("Seu código de verificação é: " + code, htmlContent);
            mailSender.send(message);
            log.info("[EMAIL] E-mail de verificação enviado com sucesso para: {}", email);
            return true;
        } catch (Exception e) {
            log.error("[EMAIL] Falha ao enviar e-mail de verificação via SMTP para: {}", email, e);
            return false;
        }
    }

    public boolean sendFeedbackEmail(String type, String userEmail, String messageText) {
        if (mailSender == null) {
            log.warn("[EMAIL] JavaMailSender não configurado. Feedback simulado.");
            return false;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            // Usar o e-mail configurado como remetente
            if (senderEmail != null && !senderEmail.isEmpty()) {
                helper.setFrom(senderEmail);
            }

            // Enviar para o e-mail de administrador/suporte configurado
            String toEmail = (adminEmail != null && !adminEmail.isEmpty()) ? adminEmail : senderEmail;
            if (toEmail == null || toEmail.isEmpty()) {
                log.warn("[EMAIL] Nenhum e-mail de destino configurado (app.admin.email ou spring.mail.username). Feedback não enviado.");
                return false;
            }
            helper.setTo(toEmail);
            
            // Definir o Reply-To como o email do usuário
            if (userEmail != null && !userEmail.isEmpty()) {
                helper.setReplyTo(userEmail);
            }
            
            String subject = "[PrintWeb Feedback] " + (type != null ? type.toUpperCase() : "Mensagem");
            helper.setSubject(subject);

            String safeType = org.springframework.web.util.HtmlUtils.htmlEscape(type != null ? type : "");
            String safeUserEmail = org.springframework.web.util.HtmlUtils.htmlEscape(userEmail != null ? userEmail : "Não informado");
            String safeMessage = org.springframework.web.util.HtmlUtils.htmlEscape(messageText != null ? messageText : "").replace("\n", "<br>");

            String htmlContent = "<h3>Novo feedback recebido</h3>" +
                    "<p><strong>Tipo:</strong> " + safeType + "</p>" +
                    "<p><strong>E-mail do Usuário:</strong> " + safeUserEmail + "</p>" +
                    "<p><strong>Mensagem:</strong><br>" + safeMessage + "</p>";

            helper.setText("Feedback recebido:\nTipo: " + type + "\nDe: " + userEmail + "\nMensagem:\n" + messageText, htmlContent);
            mailSender.send(message);
            log.info("[EMAIL] Feedback enviado com sucesso para: {}", toEmail);
            return true;
        } catch (Exception e) {
            log.error("[EMAIL] Falha ao enviar feedback via SMTP.", e);
            return false;
        }
    }
}

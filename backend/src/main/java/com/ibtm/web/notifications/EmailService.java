package com.ibtm.web.notifications;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final boolean enabled;
    private final String fromEmail;
    private final String toEmail;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.notifications.enabled:true}") boolean enabled,
            @Value("${app.notifications.from-email}") String fromEmail,
            @Value("${app.notifications.to-email}") String toEmail) {
        this.mailSender = mailSender;
        this.enabled = enabled;
        this.fromEmail = fromEmail;
        this.toEmail = toEmail;
    }

    public void notifyTeam(String subject, String body) {
        send(toEmail, subject, body);
    }

    public void confirmToSender(String senderEmail, String subject, String body) {
        send(senderEmail, subject, body);
    }

    private void send(String to, String subject, String body) {
        if (!enabled) {
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to.split("\\s*,\\s*"));
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Não foi possível enviar o e-mail de notificação para {}: {}", to, e.getMessage());
        }
    }
}

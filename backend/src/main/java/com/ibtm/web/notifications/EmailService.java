package com.ibtm.web.notifications;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/*
    Envio de e-mails de notificação (mensagem de contacto nova,
    pedido de suporte novo, confirmação para quem enviou) — tudo
    passa por aqui, um único sítio.

    IMPORTANTE: se o e-mail falhar por qualquer razão (SMTP ainda
    não configurado, credenciais erradas, sem ligação à internet),
    isto NUNCA deve impedir o pedido de ser guardado — só regista um
    aviso e segue em frente. Ver application.yaml para configurar o
    SMTP a sério (spring.mail.username/password) antes disto
    conseguir enviar alguma coisa.
*/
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

    // Avisa a equipa (app.notifications.to-email) de que chegou algo
    // novo — usado tanto para mensagens de contacto como para
    // pedidos de suporte.
    public void notifyTeam(String subject, String body) {
        send(toEmail, subject, body);
    }

    // Confirmação para quem enviou o formulário — "recebemos o teu
    // pedido". Nunca é a única forma da pessoa saber que o pedido
    // chegou (a resposta na própria página já confirma isso), é só
    // um reforço.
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

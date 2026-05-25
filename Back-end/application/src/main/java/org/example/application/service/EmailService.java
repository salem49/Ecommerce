package org.example.application.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendPurchaseNotification(String to, String username, double totalAmount) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to); // L'email du client
        message.setSubject("Confirmation de votre achat !");
        message.setText("Bonjour " + username + ",\n\n" +
                "Nous vous confirmons que votre achat d'un montant total de " + totalAmount + " € a bien été pris en compte.\n" +
                "Merci pour votre confiance !\n\nL'équipe E-commerce.");
        
        mailSender.send(message); // Envoi réel
    }
}

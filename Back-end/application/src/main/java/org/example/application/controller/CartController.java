package org.example.application.controller;

import org.example.application.entity.Cart;
import org.example.application.repository.CartRepository;
import org.example.application.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartRepository cartRepository;
    private final EmailService emailService;

    public CartController(CartRepository cartRepository, EmailService emailService) {
        this.cartRepository = cartRepository;
        this.emailService = emailService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<?> checkout(@RequestBody java.util.Map<String, Double> payload) {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return ResponseEntity.status(401).body("Unauthorized");
        }

        try {
            org.example.application.entity.User user = (org.example.application.entity.User) auth.getPrincipal();
            try {
                if (user.getEmail() != null && !user.getEmail().isEmpty()) {
                    emailService.sendPurchaseNotification(user.getEmail(), user.getUsername(), payload.getOrDefault("totalAmount", 0.0));
                }
            } catch (Exception emailEx) {
                System.err.println("Failed to send email (fake credentials): " + emailEx.getMessage());
                return ResponseEntity.ok("Checkout successful, mais l'envoi d'email a échoué (config SMTP invalide).");
            }
            return ResponseEntity.ok("Checkout successful. Notification email sent.");
        } catch (Exception e) {
            System.err.println("Checkout error: " + e.getMessage());
            return ResponseEntity.internalServerError().body("Error during checkout");
        }
    }
}

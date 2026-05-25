package org.example.application.config;

import org.example.application.entity.Role;
import org.example.application.entity.User;
import org.example.application.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initSuperAdmin(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByUsername("superadmin").isEmpty()) {
                User admin = new User(
                        "superadmin",
                        "admin@shopflow.com",
                        passwordEncoder.encode("admin123"),
                        Role.SUPER_ADMIN
                );
                userRepository.save(admin);
                System.out.println("✅ Compte Super Admin créé ! (Utilisateur: superadmin / Mot de passe: admin123)");
            }
        };
    }
}

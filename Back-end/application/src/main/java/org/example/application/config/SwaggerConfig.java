package org.example.application.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API E-Commerce")
                        .version("1.0.0")
                        .description("Documentation complète de l'API REST du projet e-commerce. " +
                                "Cette API permet de gérer les produits, catégories, fournisseurs, " +
                                "utilisateurs, paniers et lignes de commande.")
                        .contact(new Contact()
                                .name("Équipe Dev")
                                .email("dev@exemple.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://springdoc.org")));
    }
}

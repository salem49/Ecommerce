package org.example.application.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.application.entity.User;
import org.example.application.repository.UserRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Utilisateurs", description = "Gestion des comptes utilisateurs")
@RestController
@RequestMapping("/users")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Operation(
        summary = "Lister tous les utilisateurs",
        description = "Retourne la liste complète de tous les utilisateurs enregistrés."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Liste retournée avec succès",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = User.class))))
    })
    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Operation(
        summary = "Créer un utilisateur",
        description = "Enregistre un nouvel utilisateur dans le système."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Utilisateur créé avec succès",
            content = @Content(schema = @Schema(implementation = User.class))),
        @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    })
    @PostMapping
    public User createUser(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Données de l'utilisateur à créer", required = true,
                content = @Content(schema = @Schema(implementation = User.class)))
            @RequestBody User user) {
        return userRepository.save(user);
    }
}

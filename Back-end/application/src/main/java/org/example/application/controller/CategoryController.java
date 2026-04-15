package org.example.application.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.application.entity.Category;
import org.example.application.repository.CategoryRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Catégories", description = "Gestion des catégories de produits")
@RestController
@RequestMapping("/categories")
public class CategoryController {

    private final CategoryRepository categoryRepository;

    public CategoryController(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Operation(
        summary = "Créer une catégorie",
        description = "Ajoute une nouvelle catégorie dans le système."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Catégorie créée avec succès",
            content = @Content(schema = @Schema(implementation = Category.class))),
        @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    })
    @PostMapping
    public Category addCategory(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Données de la catégorie", required = true,
                content = @Content(schema = @Schema(implementation = Category.class)))
            @RequestBody Category category) {
        return categoryRepository.save(category);
    }

    @Operation(
        summary = "Lister toutes les catégories",
        description = "Retourne la liste complète de toutes les catégories disponibles."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Liste retournée avec succès",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Category.class))))
    })
    @GetMapping
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
}
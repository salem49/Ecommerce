package org.example.application.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.application.entity.Category;
import org.example.application.entity.Product;
import org.example.application.repository.CategoryRepository;
import org.example.application.repository.ProductRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Produits", description = "Gestion des produits de la boutique")
@RestController
@RequestMapping("/products")
public class ProductController {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductController(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Operation(
        summary = "Ajouter un produit",
        description = "Crée un nouveau produit et l'associe à une catégorie existante via son ID."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Produit créé avec succès",
            content = @Content(schema = @Schema(implementation = Product.class))),
        @ApiResponse(responseCode = "404", description = "Catégorie introuvable", content = @Content),
        @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    })
    @PostMapping("/{categoryId}")
    public Product addProduct(
            @Parameter(description = "ID de la catégorie à associer", required = true)
            @PathVariable Long categoryId,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Données du produit à créer", required = true,
                content = @Content(schema = @Schema(implementation = Product.class)))
            @RequestBody Product product) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        product.setCategory(category);
        return productRepository.save(product);
    }

    @Operation(
        summary = "Lister tous les produits",
        description = "Récupère la liste complète de tous les produits disponibles."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Liste retournée avec succès",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Product.class))))
    })
    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }
}
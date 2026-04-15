package org.example.application.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.example.application.entity.Supplier;
import org.example.application.repository.SupplierRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Fournisseurs", description = "Gestion des fournisseurs")
@RestController
@RequestMapping("/suppliers")
public class SupplierController {

    private final SupplierRepository supplierRepository;

    public SupplierController(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    @Operation(
        summary = "Lister tous les fournisseurs",
        description = "Retourne la liste complète de tous les fournisseurs enregistrés."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Liste retournée avec succès",
            content = @Content(array = @ArraySchema(schema = @Schema(implementation = Supplier.class))))
    })
    @GetMapping
    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    @Operation(
        summary = "Ajouter un fournisseur",
        description = "Crée un nouveau fournisseur dans le système."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Fournisseur créé avec succès",
            content = @Content(schema = @Schema(implementation = Supplier.class))),
        @ApiResponse(responseCode = "400", description = "Données invalides", content = @Content)
    })
    @PostMapping
    public Supplier createSupplier(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                description = "Données du fournisseur à créer", required = true,
                content = @Content(schema = @Schema(implementation = Supplier.class)))
            @RequestBody Supplier supplier) {
        return supplierRepository.save(supplier);
    }
}

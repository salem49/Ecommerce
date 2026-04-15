package org.example.application.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.example.application.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
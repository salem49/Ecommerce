package org.example.application.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.example.application.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
}
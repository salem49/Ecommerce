package org.example.application.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
public class OrderLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @ManyToOne
    @JoinColumn(name = "cart_id")
    private Cart cart;

    private int quantity;
    private double price;

    public OrderLine() {}

    public OrderLine(Product product, Cart cart, int quantity, double price) {
        this.product = product;
        this.cart = cart;
        this.quantity = quantity;
        this.price = price;
    }
}

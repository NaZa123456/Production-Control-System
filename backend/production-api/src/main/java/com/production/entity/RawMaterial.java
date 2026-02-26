package com.production.entity;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;

@Entity
public class RawMaterial extends PanacheEntity {

    public String code;
    public String name;
    public Double stockQuantity;
}
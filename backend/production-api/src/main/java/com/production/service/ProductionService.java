package com.production.service;

import com.production.dto.ProductionItemResponse;
import com.production.dto.ProductionPlanResponse;
import com.production.entity.Product;
import com.production.entity.ProductMaterial;
import com.production.entity.RawMaterial;
import io.quarkus.panache.common.Sort;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;

import java.util.*;

@ApplicationScoped
public class ProductionService {

    @Transactional
    public ProductionPlanResponse buildSuggestion() {

        
        Map<Long, Double> remainingStock = new HashMap<>();
        List<RawMaterial> rawMaterials = RawMaterial.listAll();
        for (RawMaterial rm : rawMaterials) {
            remainingStock.put(rm.id, rm.stockQuantity == null ? 0.0 : rm.stockQuantity);
        }

        
        List<Product> products = Product.listAll(Sort.by("price").descending());

        List<ProductionItemResponse> items = new ArrayList<>();
        double grandTotal = 0.0;

        for (Product product : products) {

            
            List<ProductMaterial> requirements = ProductMaterial.find("product", product).list();

            
            if (requirements == null || requirements.isEmpty()) {
                continue;
            }

            
            long maxUnits = Long.MAX_VALUE;

            for (ProductMaterial req : requirements) {
                if (req.rawMaterial == null || req.rawMaterial.id == null) {
                    maxUnits = 0;
                    break;
                }

                Double needed = req.quantity;
                if (needed == null || needed <= 0) {
                    maxUnits = 0;
                    break;
                }

                double stock = remainingStock.getOrDefault(req.rawMaterial.id, 0.0);

                long possibleByThisMaterial = (long) Math.floor(stock / needed);

                if (possibleByThisMaterial < maxUnits) {
                    maxUnits = possibleByThisMaterial;
                }
            }

            if (maxUnits <= 0 || maxUnits == Long.MAX_VALUE) {
                continue;
            }

            
            for (ProductMaterial req : requirements) {
                long rmId = req.rawMaterial.id;
                double stock = remainingStock.getOrDefault(rmId, 0.0);
                double newStock = stock - (req.quantity * maxUnits);
                remainingStock.put(rmId, newStock);
            }

            
            ProductionItemResponse item = new ProductionItemResponse();
            item.productId = product.id;
            item.productCode = product.code;
            item.productName = product.name;
            item.unitPrice = product.price;
            item.possibleQuantity = maxUnits;
            item.totalValue = (product.price == null ? 0.0 : product.price) * maxUnits;

            grandTotal += item.totalValue;
            items.add(item);
        }

        ProductionPlanResponse plan = new ProductionPlanResponse();
        plan.items = items;
        plan.totalValue = grandTotal;

        return plan;
    }
}
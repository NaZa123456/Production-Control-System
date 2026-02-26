package com.production.resource;

import com.production.dto.ProductMaterialRequest;
import com.production.entity.Product;
import com.production.entity.ProductMaterial;
import com.production.entity.RawMaterial;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/product-materials")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductMaterialResource {

    @GET
    public List<ProductMaterial> getAll() {
        return ProductMaterial.listAll();
    }

    //list only the links of one product (for UI in Products page)
    @GET
    @Path("/by-product/{productId}")
    public List<ProductMaterial> getByProduct(@PathParam("productId") Long productId) {
        return ProductMaterial.list("product.id", productId);
    }

    @POST
    @Transactional
    public ProductMaterial create(ProductMaterialRequest req) {
        Product product = Product.findById(req.productId);
        if (product == null) throw new NotFoundException("Product not found");

        RawMaterial rawMaterial = RawMaterial.findById(req.rawMaterialId);
        if (rawMaterial == null) throw new NotFoundException("RawMaterial not found");

        if (req.quantity == null || req.quantity <= 0) {
            throw new BadRequestException("quantity must be > 0");
        }

        // if the material is already linked to this product,
        // just update the quantity instead of creating a duplicate row.
        ProductMaterial existing = ProductMaterial.find("product.id = ?1 and rawMaterial.id = ?2",
                req.productId, req.rawMaterialId).firstResult();

        if (existing != null) {
            existing.quantity = req.quantity;
            return existing;
        }

        ProductMaterial pm = new ProductMaterial();
        pm.product = product;
        pm.rawMaterial = rawMaterial;
        pm.quantity = req.quantity;

        pm.persist();
        return pm;
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public void delete(@PathParam("id") Long id) {
        ProductMaterial pm = ProductMaterial.findById(id);
        if (pm == null) throw new NotFoundException();
        pm.delete();
    }
}
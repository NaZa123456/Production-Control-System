package com.production.resource;

import com.production.entity.Product;
import com.production.entity.ProductMaterial;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/products")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductResource {

    @GET
    public List<Product> getAll() {
        return Product.listAll();
    }

    @GET
    @Path("/{id}")
    public Product getById(@PathParam("id") Long id) {
        Product product = Product.findById(id);
        if (product == null) throw new NotFoundException();
        return product;
    }

    @POST
    @Transactional
    public Product create(Product product) {
        product.persist();
        return product;
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public Product update(@PathParam("id") Long id, Product data) {
        Product product = Product.findById(id);
        if (product == null) throw new NotFoundException();

        product.code = data.code;
        product.name = data.name;
        product.price = data.price;

        return product;
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public void delete(@PathParam("id") Long id, @QueryParam("force") @DefaultValue("false") boolean force) {
        Product product = Product.findById(id);
        if (product == null) throw new NotFoundException();

        long links = ProductMaterial.count("product.id", id);

        if (links > 0 && !force) {
            throw new WebApplicationException(
                    "This product has linked raw materials. Use ?force=true to delete anyway.",
                    409
            );
        }

        if (links > 0) {
            ProductMaterial.delete("product.id", id);
        }

        product.delete();
    }
}
package com.production.resource;

import com.production.entity.ProductMaterial;
import com.production.entity.RawMaterial;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;

@Path("/raw-materials")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class RawMaterialResource {

    @GET
    public List<RawMaterial> getAll() {
        return RawMaterial.listAll();
    }

    @GET
    @Path("/{id}")
    public RawMaterial getById(@PathParam("id") Long id) {
        RawMaterial material = RawMaterial.findById(id);
        if (material == null) throw new NotFoundException();
        return material;
    }

    @POST
    @Transactional
    public RawMaterial create(RawMaterial material) {
        material.persist();
        return material;
    }

    @PUT
    @Path("/{id}")
    @Transactional
    public RawMaterial update(@PathParam("id") Long id, RawMaterial data) {
        RawMaterial material = RawMaterial.findById(id);
        if (material == null) throw new NotFoundException();

        material.code = data.code;
        material.name = data.name;
        material.stockQuantity = data.stockQuantity;

        return material;
    }

    @DELETE
    @Path("/{id}")
    @Transactional
    public void delete(@PathParam("id") Long id, @QueryParam("force") @DefaultValue("false") boolean force) {
        RawMaterial material = RawMaterial.findById(id);
        if (material == null) throw new NotFoundException();

        long links = ProductMaterial.count("rawMaterial.id", id);

        if (links > 0 && !force) {
            // 409 para que el front muestre el aviso y ofrezca force delete
            throw new WebApplicationException(
                    "This raw material is linked to products. Use ?force=true to delete anyway.",
                    409
            );
        }

        // si force=true, limpiamos vínculos primero
        if (links > 0) {
            ProductMaterial.delete("rawMaterial.id", id);
        }

        material.delete();
    }
}
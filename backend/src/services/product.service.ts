import { eq, like, and, sql } from "drizzle-orm";
import { db } from "../db/index.js";
import { products } from "../db/schema.js";
import type { Product } from "../types/index.js";
import { v4 as uuidv4 } from "uuid";

export interface CreateProductInput {
  sku: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  stockQuantity?: number;
  active?: boolean;
}

export interface UpdateProductInput {
  sku?: string;
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  stockQuantity?: number;
  active?: boolean;
}

export interface ProductFilters {
  search?: string;
  category?: string;
}

export class ProductService {
  async findAll(filters?: ProductFilters): Promise<Product[]> {
    let query = db.select().from(products);

    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      query = db
        .select()
        .from(products)
        .where(
          or(
            like(products.name, searchTerm),
            like(products.sku, searchTerm)
          )
        ) as any;
    }

    if (filters?.category) {
      const categoryFilter = eq(products.category, filters.category);
      if (filters.search) {
        query = db
          .select()
          .from(products)
          .where(
            and(
              or(
                like(products.name, `%${filters.search}%`),
                like(products.sku, `%${filters.search}%`)
              ),
              categoryFilter
            )
          ) as any;
      } else {
        query = db.select().from(products).where(categoryFilter) as any;
      }
    }

    return await query;
  }

  async findById(id: string): Promise<Product | null> {
    const results = await db.select().from(products).where(eq(products.id, id));
    return results[0] || null;
  }

  async findBySku(sku: string): Promise<Product | null> {
    const results = await db
      .select()
      .from(products)
      .where(eq(products.sku, sku));
    return results[0] || null;
  }

  async create(input: CreateProductInput): Promise<Product> {
    const existing = await this.findBySku(input.sku);
    if (existing) {
      throw Object.assign(new Error("Product with this SKU already exists"), {
        statusCode: 409,
      });
    }

    const id = uuidv4();
    const now = new Date();

    await db.insert(products).values({
      id,
      sku: input.sku,
      name: input.name,
      description: input.description || null,
      price: input.price,
      category: input.category,
      stockQuantity: input.stockQuantity ?? 0,
      active: input.active ?? true,
      createdAt: now,
      updatedAt: now,
    });

    const created = await this.findById(id);
    if (!created) {
      throw new Error("Failed to create product");
    }
    return created;
  }

  async update(id: string, input: UpdateProductInput): Promise<Product> {
    const existing = await this.findById(id);
    if (!existing) {
      throw Object.assign(new Error("Product not found"), { statusCode: 404 });
    }

    if (input.sku && input.sku !== existing.sku) {
      const skuExists = await this.findBySku(input.sku);
      if (skuExists) {
        throw Object.assign(
          new Error("Product with this SKU already exists"),
          { statusCode: 409 }
        );
      }
    }

    const updateData: Partial<typeof products.$inferInsert> = {
      updatedAt: new Date(),
    };

    if (input.sku !== undefined) updateData.sku = input.sku;
    if (input.name !== undefined) updateData.name = input.name;
    if (input.description !== undefined)
      updateData.description = input.description;
    if (input.price !== undefined) updateData.price = input.price;
    if (input.category !== undefined) updateData.category = input.category;
    if (input.stockQuantity !== undefined)
      updateData.stockQuantity = input.stockQuantity;
    if (input.active !== undefined) updateData.active = input.active;

    await db.update(products).set(updateData).where(eq(products.id, id));

    const updated = await this.findById(id);
    if (!updated) {
      throw new Error("Failed to update product");
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.findById(id);
    if (!existing) {
      throw Object.assign(new Error("Product not found"), { statusCode: 404 });
    }

    await db.delete(products).where(eq(products.id, id));
  }

  async getCategories(): Promise<string[]> {
    const results = await db
      .selectDistinct({ category: products.category })
      .from(products)
      .where(eq(products.active, true));

    return results.map((r) => r.category);
  }
}

import { or } from "drizzle-orm";

export const productService = new ProductService();

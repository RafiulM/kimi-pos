import { Router } from "express";
import { z } from "zod";
import { productService } from "../services/product.service.js";
import { authenticate, requireAdmin, AuthRequest } from "../middleware/auth.js";

const router = Router();

const productSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  category: z.string().min(1),
  stockQuantity: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

const updateProductSchema = productSchema.partial();

router.get("/", async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const products = await productService.findAll({
      search: search as string | undefined,
      category: category as string | undefined,
    });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

router.get("/categories", async (_req, res, next) => {
  try {
    const categories = await productService.getCategories();
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

router.get("/sku/:sku", async (req, res, next) => {
  try {
    const product = await productService.findBySku(req.params.sku);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await productService.findById(req.params.id);
    if (!product) {
      res.status(404).json({ error: "Product not found" });
      return;
    }
    res.json(product);
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  authenticate as any,
  requireAdmin as any,
  async (req: AuthRequest, res, next) => {
    try {
      const validated = productSchema.parse(req.body);
      const product = await productService.create(validated);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
        return;
      }
      next(error);
    }
  }
);

router.put(
  "/:id",
  authenticate as any,
  requireAdmin as any,
  async (req: AuthRequest, res, next) => {
    try {
      const validated = updateProductSchema.parse(req.body);
      const product = await productService.update(req.params.id, validated);
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
        return;
      }
      next(error);
    }
  }
);

router.delete(
  "/:id",
  authenticate as any,
  requireAdmin as any,
  async (req: AuthRequest, res, next) => {
    try {
      await productService.delete(req.params.id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
);

export default router;

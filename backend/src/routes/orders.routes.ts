import { Router } from "express";
import { z } from "zod";
import { orderService } from "../services/order.service.js";
import { authenticate, AuthRequest } from "../middleware/auth.js";

const router = Router();

const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  paymentMethod: z.enum(["cash", "card", "digital"]),
  tax: z.number().min(0),
});

router.get("/", authenticate as any, async (req: AuthRequest, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const filters = {
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
    };
    const orders = await orderService.findAll(filters);
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

router.get("/sales/report", authenticate as any, async (req: AuthRequest, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const filters = {
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
    };
    const report = await orderService.getSalesReport(filters);
    res.json(report);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", authenticate as any, async (req: AuthRequest, res, next) => {
  try {
    const order = await orderService.findById(req.params.id);
    if (!order) {
      res.status(404).json({ error: "Order not found" });
      return;
    }
    res.json(order);
  } catch (error) {
    next(error);
  }
});

router.post("/", authenticate as any, async (req: AuthRequest, res, next) => {
  try {
    const validated = createOrderSchema.parse(req.body);
    const order = await orderService.create({
      ...validated,
      cashierId: req.user!.id,
    });
    res.status(201).json(order);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
      return;
    }
    next(error);
  }
});

export default router;

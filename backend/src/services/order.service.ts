import { eq, and, gte, lte, sql, desc } from "drizzle-orm";
import { db } from "../db/index.js";
import { orders, orderItems, products } from "../db/schema.js";
import type { Order, OrderWithItems, OrderItem, SalesReport } from "../types/index.js";
import { v4 as uuidv4 } from "uuid";

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderInput {
  items: CreateOrderItemInput[];
  paymentMethod: string;
  tax: number;
  cashierId: string;
}

export interface OrderFilters {
  startDate?: Date;
  endDate?: Date;
}

export class OrderService {
  async findAll(filters?: OrderFilters): Promise<Order[]> {
    let query = db.select().from(orders);

    if (filters?.startDate && filters?.endDate) {
      query = db
        .select()
        .from(orders)
        .where(
          and(
            gte(orders.createdAt, filters.startDate),
            lte(orders.createdAt, filters.endDate)
          )
        ) as any;
    } else if (filters?.startDate) {
      query = db
        .select()
        .from(orders)
        .where(gte(orders.createdAt, filters.startDate)) as any;
    } else if (filters?.endDate) {
      query = db
        .select()
        .from(orders)
        .where(lte(orders.createdAt, filters.endDate)) as any;
    }

    return await query.orderBy(desc(orders.createdAt));
  }

  async findById(id: string): Promise<OrderWithItems | null> {
    const orderResults = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id));

    if (!orderResults[0]) {
      return null;
    }

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id));

    return {
      ...orderResults[0],
      items,
    };
  }

  async create(input: CreateOrderInput): Promise<OrderWithItems> {
    if (!input.items.length) {
      throw Object.assign(new Error("Order must have at least one item"), {
        statusCode: 400,
      });
    }

    const orderId = uuidv4();
    const orderNumber = await this.generateOrderNumber();
    const now = new Date();

    const orderItemsData: OrderItem[] = [];
    let subtotal = 0;

    for (const item of input.items) {
      const productResults = await db
        .select()
        .from(products)
        .where(eq(products.id, item.productId));

      const product = productResults[0];
      if (!product) {
        throw Object.assign(
          new Error(`Product with ID ${item.productId} not found`),
          { statusCode: 404 }
        );
      }

      if (product.stockQuantity < item.quantity) {
        throw Object.assign(
          new Error(`Insufficient stock for product ${product.name}`),
          { statusCode: 400 }
        );
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItemsData.push({
        id: uuidv4(),
        orderId,
        productId: item.productId,
        productName: product.name,
        unitPrice: product.price,
        quantity: item.quantity,
      });

      await db
        .update(products)
        .set({
          stockQuantity: product.stockQuantity - item.quantity,
          updatedAt: now,
        })
        .where(eq(products.id, item.productId));
    }

    const total = subtotal + input.tax;

    await db.insert(orders).values({
      id: orderId,
      orderNumber,
      subtotal,
      tax: input.tax,
      total,
      paymentMethod: input.paymentMethod,
      status: "completed",
      cashierId: input.cashierId,
      createdAt: now,
    });

    for (const item of orderItemsData) {
      await db.insert(orderItems).values(item);
    }

    const created = await this.findById(orderId);
    if (!created) {
      throw new Error("Failed to create order");
    }
    return created;
  }

  async getSalesReport(filters?: OrderFilters): Promise<SalesReport> {
    let conditions = undefined;

    if (filters?.startDate && filters?.endDate) {
      conditions = and(
        gte(orders.createdAt, filters.startDate),
        lte(orders.createdAt, filters.endDate)
      );
    } else if (filters?.startDate) {
      conditions = gte(orders.createdAt, filters.startDate);
    } else if (filters?.endDate) {
      conditions = lte(orders.createdAt, filters.endDate);
    }

    const orderQuery = conditions
      ? db.select().from(orders).where(conditions)
      : db.select().from(orders);

    const orderResults = await orderQuery;

    const totalRevenue = orderResults.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orderResults.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    let itemQuery = db.select().from(orderItems);
    if (orderResults.length > 0) {
      const orderIds = orderResults.map((o) => o.id);
      itemQuery = db
        .select()
        .from(orderItems)
        .where(sql`${orderItems.orderId} IN (${orderIds.join(",")})`);
    }

    const itemResults = orderResults.length > 0 ? await itemQuery : [];
    const totalItems = itemResults.reduce((sum, item) => sum + item.quantity, 0);

    return {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      totalItems,
    };
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, "");
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
    return `ORD-${dateStr}-${random}`;
  }
}

export const orderService = new OrderService();

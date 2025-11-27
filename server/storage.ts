import { db, initializeDatabase } from "./database";
import type {
  Part,
  Vehicle,
  InsertPart,
  InsertVehicle,
  InsertOrder,
  InsertOrderItem,
  Order,
  OrderItem,
} from "@shared/schema";

initializeDatabase();

export interface Brand {
  id: number;
  name: string;
  logo_url: string | null;
}

export interface IStorage {
  getParts(options?: { category?: string; limit?: number }): Part[];
  getPart(id: number): Part | undefined;
  getPartsByVehicle(vehicleId: number): Part[];
  createPart(part: InsertPart): Part;
  updatePart(id: number, part: Partial<InsertPart>): Part | undefined;
  deletePart(id: number): boolean;

  getVehicles(): Vehicle[];
  getVehicle(id: number): Vehicle | undefined;
  getCompatibleVehicles(partId: number): Vehicle[];
  getCompatiblePartIds(vehicleId: number): number[];
  createVehicle(vehicle: InsertVehicle): Vehicle;
  updateVehicle(id: number, vehicle: Partial<InsertVehicle>): Vehicle | undefined;
  deleteVehicle(id: number): boolean;
  
  getMakes(): string[];
  getModelsByMake(make: string): string[];
  getYearsByMakeAndModel(make: string, model: string): number[];

  addCompatibility(partId: number, vehicleId: number): boolean;
  removeCompatibility(partId: number, vehicleId: number): boolean;

  createOrder(order: InsertOrder, items: Omit<InsertOrderItem, "order_id">[]): Order;
  getOrder(id: number): (Order & { items: (OrderItem & { part: Part })[] }) | undefined;
  getOrders(): Order[];
  updateOrderStatus(id: number, status: string): Order | undefined;

  getBrands(): Brand[];
  getBrand(id: number): Brand | undefined;
  updateBrand(id: number, logo_url: string): Brand | undefined;
}

class SQLiteStorage implements IStorage {
  getParts(options?: { category?: string; limit?: number }): Part[] {
    let query = "SELECT * FROM parts";
    const params: any[] = [];

    if (options?.category) {
      query += " WHERE category = ?";
      params.push(options.category);
    }

    query += " ORDER BY id DESC";

    if (options?.limit) {
      query += " LIMIT ?";
      params.push(options.limit);
    }

    return db.prepare(query).all(...params) as Part[];
  }

  getPart(id: number): Part | undefined {
    return db.prepare("SELECT * FROM parts WHERE id = ?").get(id) as Part | undefined;
  }

  getPartsByVehicle(vehicleId: number): Part[] {
    return db.prepare(`
      SELECT p.* FROM parts p
      INNER JOIN compatibility c ON p.id = c.part_id
      WHERE c.vehicle_id = ?
    `).all(vehicleId) as Part[];
  }

  createPart(part: InsertPart): Part {
    const result = db.prepare(`
      INSERT INTO parts (name, description, price, image_url, category, stock, oem_number)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      part.name,
      part.description,
      part.price,
      part.image_url || "",
      part.category,
      part.stock,
      part.oem_number
    );
    return this.getPart(result.lastInsertRowid as number)!;
  }

  updatePart(id: number, part: Partial<InsertPart>): Part | undefined {
    const existing = this.getPart(id);
    if (!existing) return undefined;

    const updates: string[] = [];
    const values: any[] = [];

    if (part.name !== undefined) { updates.push("name = ?"); values.push(part.name); }
    if (part.description !== undefined) { updates.push("description = ?"); values.push(part.description); }
    if (part.price !== undefined) { updates.push("price = ?"); values.push(part.price); }
    if (part.image_url !== undefined) { updates.push("image_url = ?"); values.push(part.image_url); }
    if (part.category !== undefined) { updates.push("category = ?"); values.push(part.category); }
    if (part.stock !== undefined) { updates.push("stock = ?"); values.push(part.stock); }
    if (part.oem_number !== undefined) { updates.push("oem_number = ?"); values.push(part.oem_number); }

    if (updates.length === 0) return existing;

    values.push(id);
    db.prepare(`UPDATE parts SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    return this.getPart(id);
  }

  deletePart(id: number): boolean {
    const result = db.prepare("DELETE FROM parts WHERE id = ?").run(id);
    return result.changes > 0;
  }

  getVehicles(): Vehicle[] {
    return db.prepare("SELECT * FROM vehicles ORDER BY year DESC, make, model").all() as Vehicle[];
  }

  getVehicle(id: number): Vehicle | undefined {
    return db.prepare("SELECT * FROM vehicles WHERE id = ?").get(id) as Vehicle | undefined;
  }

  getCompatibleVehicles(partId: number): Vehicle[] {
    return db.prepare(`
      SELECT v.* FROM vehicles v
      INNER JOIN compatibility c ON v.id = c.vehicle_id
      WHERE c.part_id = ?
      ORDER BY v.year DESC, v.make, v.model
    `).all(partId) as Vehicle[];
  }

  getCompatiblePartIds(vehicleId: number): number[] {
    const results = db.prepare(`
      SELECT part_id FROM compatibility WHERE vehicle_id = ?
    `).all(vehicleId) as { part_id: number }[];
    return results.map(r => r.part_id);
  }

  createVehicle(vehicle: InsertVehicle): Vehicle {
    const result = db.prepare(`
      INSERT INTO vehicles (make, model, year, engine_type)
      VALUES (?, ?, ?, ?)
    `).run(vehicle.make, vehicle.model, vehicle.year, vehicle.engine_type);
    return this.getVehicle(result.lastInsertRowid as number)!;
  }

  updateVehicle(id: number, vehicle: Partial<InsertVehicle>): Vehicle | undefined {
    const existing = this.getVehicle(id);
    if (!existing) return undefined;

    const updates: string[] = [];
    const values: any[] = [];

    if (vehicle.make !== undefined) { updates.push("make = ?"); values.push(vehicle.make); }
    if (vehicle.model !== undefined) { updates.push("model = ?"); values.push(vehicle.model); }
    if (vehicle.year !== undefined) { updates.push("year = ?"); values.push(vehicle.year); }
    if (vehicle.engine_type !== undefined) { updates.push("engine_type = ?"); values.push(vehicle.engine_type); }

    if (updates.length === 0) return existing;

    values.push(id);
    db.prepare(`UPDATE vehicles SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    return this.getVehicle(id);
  }

  deleteVehicle(id: number): boolean {
    const result = db.prepare("DELETE FROM vehicles WHERE id = ?").run(id);
    return result.changes > 0;
  }

  getMakes(): string[] {
    const results = db.prepare(`
      SELECT DISTINCT make FROM vehicles ORDER BY make
    `).all() as { make: string }[];
    return results.map(r => r.make);
  }

  getModelsByMake(make: string): string[] {
    const results = db.prepare(`
      SELECT DISTINCT model FROM vehicles WHERE make = ? ORDER BY model
    `).all(make) as { model: string }[];
    return results.map(r => r.model);
  }

  getYearsByMakeAndModel(make: string, model: string): number[] {
    const results = db.prepare(`
      SELECT DISTINCT year FROM vehicles WHERE make = ? AND model = ? ORDER BY year DESC
    `).all(make, model) as { year: number }[];
    return results.map(r => r.year);
  }

  addCompatibility(partId: number, vehicleId: number): boolean {
    try {
      db.prepare("INSERT OR IGNORE INTO compatibility (part_id, vehicle_id) VALUES (?, ?)").run(partId, vehicleId);
      return true;
    } catch {
      return false;
    }
  }

  removeCompatibility(partId: number, vehicleId: number): boolean {
    const result = db.prepare("DELETE FROM compatibility WHERE part_id = ? AND vehicle_id = ?").run(partId, vehicleId);
    return result.changes > 0;
  }

  createOrder(order: InsertOrder, items: Omit<InsertOrderItem, "order_id">[]): Order {
    const orderResult = db.prepare(`
      INSERT INTO orders (customer_name, customer_email, customer_phone, shipping_address, city, state, zip_code, total, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      order.customer_name,
      order.customer_email,
      order.customer_phone,
      order.shipping_address,
      order.city,
      order.state,
      order.zip_code,
      order.total,
      order.status || "pending"
    );

    const orderId = orderResult.lastInsertRowid as number;

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, part_id, quantity, price)
      VALUES (?, ?, ?, ?)
    `);

    for (const item of items) {
      insertItem.run(orderId, item.part_id, item.quantity, item.price);
      
      const part = this.getPart(item.part_id);
      if (part) {
        this.updatePart(item.part_id, { stock: Math.max(0, part.stock - item.quantity) });
      }
    }

    return db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as Order;
  }

  getOrder(id: number): (Order & { items: (OrderItem & { part: Part })[] }) | undefined {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined;
    if (!order) return undefined;

    const items = db.prepare(`
      SELECT oi.*, p.name as part_name, p.oem_number, p.category
      FROM order_items oi
      INNER JOIN parts p ON oi.part_id = p.id
      WHERE oi.order_id = ?
    `).all(id) as (OrderItem & { part: Part })[];

    return { ...order, items };
  }

  getOrders(): Order[] {
    return db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as Order[];
  }

  updateOrderStatus(id: number, status: string): Order | undefined {
    const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined;
    if (!order) return undefined;
    
    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
    return db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined;
  }

  getBrands(): Brand[] {
    return db.prepare("SELECT * FROM brands ORDER BY name").all() as Brand[];
  }

  getBrand(id: number): Brand | undefined {
    return db.prepare("SELECT * FROM brands WHERE id = ?").get(id) as Brand | undefined;
  }

  updateBrand(id: number, logo_url: string): Brand | undefined {
    const brand = this.getBrand(id);
    if (!brand) return undefined;
    
    db.prepare("UPDATE brands SET logo_url = ? WHERE id = ?").run(logo_url, id);
    return this.getBrand(id);
  }
}

export const storage = new SQLiteStorage();

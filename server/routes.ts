import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPartSchema, insertVehicleSchema, insertOrderSchema } from "@shared/schema";
import { z } from "zod";
import { db } from "./firebaseConfig";
import { collection, addDoc, serverTimestamp, getDocs, query, where, writeBatch } from "firebase/firestore";
import axios from "axios";
import FormData from "form-data";

// Fallback car database for when Firestore is empty
const FALLBACK_CAR_DATABASE: Record<string, string[]> = {
  "Toyota": ["Corolla", "Camry", "Hilux", "Yaris", "Land Cruiser", "Prado", "RAV4", "Fortuner", "Prius", "Hiace"],
  "BMW": ["1 Series", "3 Series", "5 Series", "X1", "X3", "X5", "X6"],
  "Ford": ["Fiesta", "Focus", "Fusion", "Mustang", "F-150", "Ranger", "Transit", "Explorer"],
  "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "S-Class", "CLA", "GLA", "GLC", "Sprinter"],
  "Volkswagen": ["Golf", "Polo", "Passat", "Tiguan", "Caddy", "Touareg", "Amarok", "Jetta"],
  "Hyundai": ["Accent", "Elantra", "Sonata", "Tucson", "Santa Fe", "i10", "i20", "Creta", "H-1"],
  "Kia": ["Picanto", "Rio", "Cerato", "Sportage", "Sorento", "Seltos", "K2700"],
  "Nissan": ["Sunny", "Sentra", "Micra", "Juke", "Qashqai", "X-Trail", "Patrol", "Navara"],
  "Honda": ["Civic", "Accord", "CR-V", "City"],
  "Chevrolet": ["Spark", "Sail", "Cruze", "Captiva", "Malibu", "Tahoe", "Silverado"],
  "Peugeot": ["206", "207", "208", "301", "307", "308", "407", "508", "2008", "3008", "Partner", "Boxer"],
  "Renault": ["Clio", "Megane", "Symbol", "Kangoo", "Logan", "Sandero", "Duster", "Captur", "Talisman", "Traffic"],
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const upload = app.locals.upload;
  app.get("/api/parts", (req, res) => {
    try {
      const category = req.query.category as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const parts = storage.getParts({ category, limit });
      res.json(parts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parts" });
    }
  });

  app.get("/api/parts/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const part = storage.getPart(id);
      if (!part) {
        return res.status(404).json({ error: "Part not found" });
      }
      res.json(part);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch part" });
    }
  });

  app.get("/api/parts/:id/vehicles", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const vehicles = storage.getCompatibleVehicles(id);
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch compatible vehicles" });
    }
  });

  app.post("/api/parts", upload.single("image"), (req, res) => {
    try {
      const parsed = insertPartSchema.parse({
        name: req.body.name,
        category: req.body.category,
        price: parseFloat(req.body.price),
        stock: parseInt(req.body.stock),
        description: req.body.description,
        oem_number: req.body.oem_number || null,
        image_url: req.file ? `/uploads/${req.file.filename}` : null,
      });
      const part = storage.createPart(parsed);
      res.status(201).json(part);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create part" });
    }
  });

  app.patch("/api/parts/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = insertPartSchema.partial().parse(req.body);
      const part = storage.updatePart(id, parsed);
      if (!part) {
        return res.status(404).json({ error: "Part not found" });
      }
      res.json(part);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update part" });
    }
  });

  app.delete("/api/parts/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = storage.deletePart(id);
      if (!success) {
        return res.status(404).json({ error: "Part not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete part" });
    }
  });

  app.get("/api/makes", (req, res) => {
    try {
      const makes = storage.getMakes();
      res.json(makes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch makes" });
    }
  });

  app.get("/api/makes/:make/models", (req, res) => {
    try {
      const make = req.params.make as string;
      const models = storage.getModelsByMake(make);
      res.json(models);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch models" });
    }
  });

  app.get("/api/makes/:make/models/:model/years", (req, res) => {
    try {
      const make = req.params.make as string;
      const model = req.params.model as string;
      const years = storage.getYearsByMakeAndModel(make, model);
      res.json(years);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch years" });
    }
  });

  app.get("/api/vehicles", (req, res) => {
    try {
      const vehicles = storage.getVehicles();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.get("/api/vehicles/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const vehicle = storage.getVehicle(id);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle" });
    }
  });

  app.get("/api/vehicles/:id/parts", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const partIds = storage.getCompatiblePartIds(id);
      res.json(partIds);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch compatible parts" });
    }
  });

  app.post("/api/vehicles", (req, res) => {
    try {
      const parsed = insertVehicleSchema.parse(req.body);
      const vehicle = storage.createVehicle(parsed);
      res.status(201).json(vehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create vehicle" });
    }
  });

  app.patch("/api/vehicles/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = insertVehicleSchema.partial().parse(req.body);
      const vehicle = storage.updateVehicle(id, parsed);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update vehicle" });
    }
  });

  app.delete("/api/vehicles/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = storage.deleteVehicle(id);
      if (!success) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete vehicle" });
    }
  });

  app.post("/api/compatibility", (req, res) => {
    try {
      const { part_id, vehicle_id } = req.body;
      if (!part_id || !vehicle_id) {
        return res.status(400).json({ error: "part_id and vehicle_id are required" });
      }
      const success = storage.addCompatibility(part_id, vehicle_id);
      if (!success) {
        return res.status(400).json({ error: "Failed to add compatibility" });
      }
      res.status(201).json({ message: "Compatibility added" });
    } catch (error) {
      res.status(500).json({ error: "Failed to add compatibility" });
    }
  });

  app.delete("/api/compatibility", (req, res) => {
    try {
      const { part_id, vehicle_id } = req.body;
      if (!part_id || !vehicle_id) {
        return res.status(400).json({ error: "part_id and vehicle_id are required" });
      }
      const success = storage.removeCompatibility(part_id, vehicle_id);
      if (!success) {
        return res.status(404).json({ error: "Compatibility not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to remove compatibility" });
    }
  });

  const orderRequestSchema = insertOrderSchema.extend({
    items: z.array(z.object({
      part_id: z.number(),
      quantity: z.number(),
      price: z.number(),
    })),
  });

  app.post("/api/orders", (req, res) => {
    try {
      const parsed = orderRequestSchema.parse(req.body);
      const { items, ...orderData } = parsed;
      const order = storage.createOrder(orderData, items);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  app.get("/api/orders", (req, res) => {
    try {
      const orders = storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.get("/api/orders/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const order = storage.getOrder(id);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch order" });
    }
  });

  app.patch("/api/orders/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      if (!["pending", "shipped", "delivered"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }
      const order = storage.updateOrderStatus(id, status);
      if (!order) {
        return res.status(404).json({ error: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ error: "Failed to update order" });
    }
  });

  app.get("/api/brands", (req, res) => {
    try {
      const brands = storage.getBrands();
      res.json(brands);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch brands" });
    }
  });

  app.patch("/api/brands/:id", (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { logo_url } = req.body;
      if (!logo_url) {
        return res.status(400).json({ error: "logo_url is required" });
      }
      const brand = storage.updateBrand(id, logo_url);
      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }
      res.json(brand);
    } catch (error) {
      res.status(500).json({ error: "Failed to update brand" });
    }
  });

  // Firebase Firestore Test Endpoint
  app.get("/api/test-db", async (req, res) => {
    try {
      const testCollection = collection(db, "test");
      const docRef = await addDoc(testCollection, {
        message: "Firebase Firestore connection test",
        timestamp: serverTimestamp(),
        tested_at: new Date().toISOString(),
      });
      res.json({
        success: true,
        message: "Firebase Firestore connection successful!",
        document_id: docRef.id,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error("Firebase test failed:", error);
      res.status(500).json({
        success: false,
        error: "Firebase Firestore connection failed",
        details: error.message,
      });
    }
  });

  // ImgBB Image Upload Endpoint
  app.post("/api/upload", upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file provided" });
      }

      const apiKey = process.env.IMGBB_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "ImgBB API key not configured" });
      }

      const formData = new FormData();
      formData.append("image", req.file.buffer, {
        filename: req.file.originalname,
        contentType: req.file.mimetype,
      });
      formData.append("key", apiKey);

      const response = await axios.post("https://api.imgbb.com/1/upload", formData, {
        headers: formData.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      if (response.data && response.data.data && response.data.data.url) {
        res.json({
          success: true,
          url: response.data.data.url,
          imageId: response.data.data.id,
          message: "Image uploaded successfully",
        });
      } else {
        res.status(500).json({ error: "Invalid response from ImgBB" });
      }
    } catch (error: any) {
      console.error("ImgBB upload error:", error.message);
      res.status(500).json({
        error: "Failed to upload image to ImgBB",
        details: error.message,
      });
    }
  });

  // Firestore API: Get all Makes (with fallback)
  app.get("/api/vehicles/makes", async (req, res) => {
    try {
      const vehiclesCollection = collection(db, "vehicles");
      const snapshot = await getDocs(vehiclesCollection);
      const makes = new Set<string>();
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.make) makes.add(data.make);
      });
      
      const result = Array.from(makes).sort();
      
      // If Firestore is empty, use fallback data
      if (result.length === 0) {
        console.log("⚠️  Firestore is empty, using fallback car brands");
        const fallbackBrands = Object.keys(FALLBACK_CAR_DATABASE).sort();
        return res.json(fallbackBrands);
      }
      
      res.json(result);
    } catch (error: any) {
      console.error("Failed to fetch makes from Firestore, using fallback:", error);
      res.json(Object.keys(FALLBACK_CAR_DATABASE).sort());
    }
  });

  // Firestore API: Get Models by Make (with fallback)
  app.get("/api/vehicles/models", async (req, res) => {
    try {
      const make = req.query.make as string;
      if (!make) {
        return res.status(400).json({ error: "Make parameter required" });
      }
      
      const vehiclesCollection = collection(db, "vehicles");
      const q = query(vehiclesCollection, where("make", "==", make));
      const snapshot = await getDocs(q);
      const models = new Set<string>();
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.model) models.add(data.model);
      });
      
      const result = Array.from(models).sort();
      
      // If Firestore returns no results, use fallback data
      if (result.length === 0) {
        console.log(`⚠️  No models found for ${make} in Firestore, using fallback`);
        const fallbackModels = FALLBACK_CAR_DATABASE[make] || [];
        return res.json(fallbackModels.sort());
      }
      
      res.json(result);
    } catch (error: any) {
      console.error(`Failed to fetch models for ${make}, using fallback:`, error);
      const fallbackModels = FALLBACK_CAR_DATABASE[req.query.make as string] || [];
      res.json(fallbackModels.sort());
    }
  });

  // Firestore API: Get Years by Make and Model (with fallback)
  app.get("/api/vehicles/years", async (req, res) => {
    try {
      const make = req.query.make as string;
      const model = req.query.model as string;
      if (!make || !model) {
        return res.status(400).json({ error: "Make and Model parameters required" });
      }
      
      const vehiclesCollection = collection(db, "vehicles");
      const q = query(vehiclesCollection, where("make", "==", make), where("model", "==", model));
      const snapshot = await getDocs(q);
      const years = new Set<number>();
      
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.year) years.add(data.year);
      });
      
      const result = Array.from(years).sort((a, b) => b - a);
      
      // If Firestore returns no results, use fallback years (2000-2025)
      if (result.length === 0) {
        console.log(`⚠️  No years found for ${make} ${model}, returning fallback years (2000-2025)`);
        const fallbackYears = Array.from({ length: 26 }, (_, i) => 2025 - i);
        return res.json(fallbackYears);
      }
      
      res.json(result);
    } catch (error: any) {
      console.error(`Failed to fetch years for ${req.query.make} ${req.query.model}, using fallback:`, error);
      const fallbackYears = Array.from({ length: 26 }, (_, i) => 2025 - i);
      res.json(fallbackYears);
    }
  });

  // Seed Full Database to Firestore (with batching)
  app.post("/api/seed-full-db", async (req, res) => {
    try {
      // carDatabase with batch1 and batch2 data (finalized)
      const carDatabase: Record<string, string[]> = {
        // Batch 1
        "Renault": ["Clio", "Megane", "Symbol", "Kangoo", "Logan", "Sandero", "Duster", "Captur", "Talisman", "Traffic"],
        "Peugeot": ["206", "207", "208", "301", "307", "308", "407", "508", "2008", "3008", "Partner", "Boxer"],
        "Volkswagen": ["Golf", "Polo", "Passat", "Tiguan", "Caddy", "Touareg", "Amarok", "Jetta"],
        "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "S-Class", "CLA", "GLA", "GLC", "Sprinter"],
        "BMW": ["1 Series", "3 Series", "5 Series", "X1", "X3", "X5", "X6"],
        "Audi": ["A3", "A4", "A6", "Q3", "Q5", "Q7"],
        "Ford": ["Fiesta", "Focus", "Fusion", "Mustang", "F-150", "Ranger", "Transit", "Explorer"],
        "Chevrolet": ["Spark", "Sail", "Cruze", "Captiva", "Malibu", "Tahoe", "Silverado"],
        "Fiat": ["500", "Tipo", "Punto", "Doblo", "Ducato"],
        "Land Rover": ["Range Rover", "Evoque", "Sport", "Defender"],
        "Citroen": ["C3", "C4", "C5", "Berlingo", "Elysee"],
        // Batch 2
        "Toyota": ["Corolla", "Camry", "Hilux", "Yaris", "Land Cruiser", "Prado", "RAV4", "Fortuner", "Prius", "Hiace"],
        "Hyundai": ["Accent", "Elantra", "Sonata", "Tucson", "Santa Fe", "i10", "i20", "Creta", "H-1"],
        "Kia": ["Picanto", "Rio", "Cerato", "Sportage", "Sorento", "Seltos", "K2700"],
        "Nissan": ["Sunny", "Sentra", "Micra", "Juke", "Qashqai", "X-Trail", "Patrol", "Navara"],
        "Suzuki": ["Swift", "Alto", "Dzire", "Baleno", "Jimny", "Vitara"],
        "Mitsubishi": ["Lancer", "Pajero", "L200", "Outlander", "ASX"],
        "Honda": ["Civic", "Accord", "CR-V", "City"],
        "Mazda": ["3", "6", "CX-3", "CX-5", "BT-50"],
        "Dacia": ["Logan", "Sandero", "Duster", "Dokker", "Stepway"],
        "Seat": ["Ibiza", "Leon", "Arona", "Ateca"],
        "Skoda": ["Fabia", "Octavia", "Superb", "Rapid", "Yeti"],
        "Chery": ["QQ", "Tiggo", "Arrizo"],
        "Geely": ["GX3", "Coolray", "Emgrand"]
      };

      const makes = Object.keys(carDatabase);
      if (makes.length === 0) {
        return res.status(400).json({
          error: "carDatabase is empty",
          message: "Please provide car data with Makes and Models",
        });
      }

      const vehiclesCollection = collection(db, "vehicles");
      let totalSeeded = 0;
      const seedResults: { make: string; model: string; yearsAdded: number }[] = [];
      let batchCount = 0;
      const BATCH_SIZE = 300;
      let vehiclesToAdd: Array<{ make: string; model: string; year: number }> = [];

      // Collect all vehicles to add
      for (const make of makes) {
        const models = carDatabase[make];
        for (const model of models) {
          for (let year = 2000; year <= 2025; year++) {
            vehiclesToAdd.push({ make, model, year });
          }
          seedResults.push({
            make,
            model,
            yearsAdded: 26,
          });
        }
      }

      // Write in batches of 300
      for (let i = 0; i < vehiclesToAdd.length; i += BATCH_SIZE) {
        const batch = writeBatch(db);
        const batchVehicles = vehiclesToAdd.slice(i, i + BATCH_SIZE);
        
        for (const vehicle of batchVehicles) {
          const docRef = addDoc(vehiclesCollection, {
            make: vehicle.make,
            model: vehicle.model,
            year: vehicle.year,
            created_at: serverTimestamp(),
          });
        }

        await batch.commit();
        totalSeeded += batchVehicles.length;
        console.log(`✓ Batch saved: ${batchVehicles.length} documents (${totalSeeded} total seeded)`);
      }

      res.json({
        success: true,
        message: "Firestore seeding completed successfully",
        totalVehiclesSeeded: totalSeeded,
        batchesProcessed: Math.ceil(totalSeeded / BATCH_SIZE),
        details: seedResults,
      });
    } catch (error: any) {
      console.error("Seed full database error:", error);
      res.status(500).json({
        success: false,
        error: "Failed to seed Firestore database",
        details: error.message,
      });
    }
  });

  return httpServer;
}

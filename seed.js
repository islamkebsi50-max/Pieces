import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "autoparts.db");
const db = new Database(dbPath);

function seed() {
  console.log("🌱 Starting database seed...");

  db.exec("PRAGMA foreign_keys = ON");

  // Clear existing data
  db.exec(`
    DELETE FROM order_items;
    DELETE FROM orders;
    DELETE FROM compatibility;
    DELETE FROM parts;
    DELETE FROM vehicles;
  `);
  console.log("✓ Cleared existing data");

  // Insert car brands and models
  const vehicles = [
    // Toyota
    { make: "Toyota", model: "Camry", year: 2023, engine: "2.5L I4" },
    { make: "Toyota", model: "Camry", year: 2022, engine: "2.5L I4" },
    { make: "Toyota", model: "Camry", year: 2021, engine: "2.5L I4" },
    { make: "Toyota", model: "Corolla", year: 2023, engine: "2.0L I4" },
    { make: "Toyota", model: "Corolla", year: 2022, engine: "1.8L I4" },

    // Peugeot
    { make: "Peugeot", model: "308", year: 2023, engine: "1.6L Turbo I4" },
    { make: "Peugeot", model: "308", year: 2022, engine: "1.5L Turbo I3" },
    { make: "Peugeot", model: "3008", year: 2023, engine: "1.5L Turbo I3" },
    { make: "Peugeot", model: "3008", year: 2021, engine: "1.6L Turbo I4" },
    { make: "Peugeot", model: "208", year: 2022, engine: "1.2L I3" },

    // Volkswagen
    { make: "Volkswagen", model: "Golf", year: 2023, engine: "1.5L I4" },
    { make: "Volkswagen", model: "Golf", year: 2022, engine: "1.4L Turbo I4" },
    { make: "Volkswagen", model: "Passat", year: 2021, engine: "2.0L Turbo I4" },
    { make: "Volkswagen", model: "Tiguan", year: 2023, engine: "2.0L Turbo I4" },
    { make: "Volkswagen", model: "Tiguan", year: 2022, engine: "1.4L Turbo I4" },
  ];

  const vehicleIds = {};
  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (make, model, year, engine_type) VALUES (?, ?, ?, ?)
  `);

  vehicles.forEach((v) => {
    const result = insertVehicle.run(v.make, v.model, v.year, v.engine);
    vehicleIds[`${v.make}-${v.model}-${v.year}`] = result.lastInsertRowid;
  });
  console.log(`✓ Inserted ${vehicles.length} vehicles`);

  // Insert auto parts (10 different types)
  const parts = [
    {
      name: "Brake Pads - Front",
      description: "Premium ceramic brake pads for smooth braking and low dust",
      category: "Brakes",
      price: 89.99,
      oem: "BP-FRONT-001",
      stock: 150,
    },
    {
      name: "Oil Filter",
      description: "High-quality oil filter for engine protection",
      category: "Filters",
      price: 24.99,
      oem: "OF-001",
      stock: 200,
    },
    {
      name: "Air Filter",
      description: "Engine air filter for improved fuel efficiency",
      category: "Filters",
      price: 32.99,
      oem: "AF-001",
      stock: 180,
    },
    {
      name: "Headlight Assembly - Left",
      description: "LED headlight assembly with integrated lighting",
      category: "Body Parts",
      price: 149.99,
      oem: "HL-LEFT-001",
      stock: 60,
    },
    {
      name: "Alternator",
      description: "High-output alternator for reliable charging",
      category: "Electrical",
      price: 249.99,
      oem: "ALT-001",
      stock: 40,
    },
    {
      name: "Spark Plugs - Set of 4",
      description: "Iridium spark plugs for improved ignition",
      category: "Engine Parts",
      price: 49.99,
      oem: "SP-SET-4",
      stock: 120,
    },
    {
      name: "Radiator",
      description: "Aluminum radiator for efficient cooling",
      category: "Cooling",
      price: 189.99,
      oem: "RAD-001",
      stock: 35,
    },
    {
      name: "Battery - AGM",
      description: "Advanced AGM battery with superior cold cranking power",
      category: "Electrical",
      price: 199.99,
      oem: "BAT-AGM-001",
      stock: 75,
    },
    {
      name: "Transmission Filter Kit",
      description: "Complete transmission filter kit with fluid",
      category: "Transmission",
      price: 69.99,
      oem: "TF-KIT-001",
      stock: 55,
    },
    {
      name: "Serpentine Belt",
      description: "Durable serpentine belt for quiet operation",
      category: "Engine Parts",
      price: 34.99,
      oem: "SB-001",
      stock: 140,
    },
  ];

  const partIds = {};
  const insertPart = db.prepare(`
    INSERT INTO parts (name, description, price, image_url, category, stock, oem_number)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  parts.forEach((p, idx) => {
    const result = insertPart.run(p.name, p.description, p.price, "", p.category, p.stock, p.oem);
    partIds[p.oem] = result.lastInsertRowid;
  });
  console.log(`✓ Inserted ${parts.length} parts`);

  // Create compatibility relationships
  const compatibilities = [
    // Oil Filter compatible with all vehicles
    ...Object.values(vehicleIds).map((vid) => [partIds["OF-001"], vid]),

    // Air Filter compatible with all vehicles
    ...Object.values(vehicleIds).map((vid) => [partIds["AF-001"], vid]),

    // Brake Pads - most vehicles
    ...Object.values(vehicleIds).map((vid) => [partIds["BP-FRONT-001"], vid]),

    // Headlight - Toyota models
    [partIds["HL-LEFT-001"], vehicleIds["Toyota-Camry-2023"]],
    [partIds["HL-LEFT-001"], vehicleIds["Toyota-Camry-2022"]],
    [partIds["HL-LEFT-001"], vehicleIds["Toyota-Camry-2021"]],

    // Alternator - Peugeot and VW only
    [partIds["ALT-001"], vehicleIds["Peugeot-308-2023"]],
    [partIds["ALT-001"], vehicleIds["Peugeot-308-2022"]],
    [partIds["ALT-001"], vehicleIds["Peugeot-3008-2023"]],
    [partIds["ALT-001"], vehicleIds["Volkswagen-Golf-2023"]],
    [partIds["ALT-001"], vehicleIds["Volkswagen-Passat-2021"]],

    // Spark Plugs - gasoline engines
    ...Object.values(vehicleIds).map((vid) => [partIds["SP-SET-4"], vid]),

    // Radiator - 2023 models
    [partIds["RAD-001"], vehicleIds["Toyota-Camry-2023"]],
    [partIds["RAD-001"], vehicleIds["Peugeot-308-2023"]],
    [partIds["RAD-001"], vehicleIds["Volkswagen-Golf-2023"]],

    // Battery - newer models
    [partIds["BAT-AGM-001"], vehicleIds["Toyota-Camry-2023"]],
    [partIds["BAT-AGM-001"], vehicleIds["Toyota-Camry-2022"]],
    [partIds["BAT-AGM-001"], vehicleIds["Peugeot-308-2023"]],
    [partIds["BAT-AGM-001"], vehicleIds["Volkswagen-Golf-2023"]],

    // Transmission Filter - manual transmission models
    [partIds["TF-KIT-001"], vehicleIds["Toyota-Corolla-2023"]],
    [partIds["TF-KIT-001"], vehicleIds["Peugeot-208-2022"]],
    [partIds["TF-KIT-001"], vehicleIds["Volkswagen-Golf-2023"]],

    // Serpentine Belt - all except 2021+
    [partIds["SB-001"], vehicleIds["Toyota-Corolla-2022"]],
    [partIds["SB-001"], vehicleIds["Peugeot-3008-2021"]],
    [partIds["SB-001"], vehicleIds["Volkswagen-Tiguan-2022"]],
  ];

  const insertCompat = db.prepare(`
    INSERT INTO compatibility (part_id, vehicle_id) VALUES (?, ?)
  `);

  let compatCount = 0;
  compatibilities.forEach(([partId, vehicleId]) => {
    try {
      insertCompat.run(partId, vehicleId);
      compatCount++;
    } catch (error) {
      // Skip duplicates
    }
  });
  console.log(`✓ Inserted ${compatCount} compatibility relationships`);

  console.log("\n✅ Database seeded successfully!\n");
  console.log(`Summary:`);
  console.log(`  - Vehicles: ${vehicles.length}`);
  console.log(`  - Parts: ${parts.length}`);
  console.log(`  - Compatibility mappings: ${compatCount}`);
}

seed();
db.close();

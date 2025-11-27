import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "autoparts.db");
export const db = new Database(dbPath);

export function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      logo_url TEXT
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      year INTEGER NOT NULL,
      engine_type TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      image_url TEXT DEFAULT '',
      category TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      oem_number TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS compatibility (
      part_id INTEGER NOT NULL,
      vehicle_id INTEGER NOT NULL,
      PRIMARY KEY (part_id, vehicle_id),
      FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      shipping_address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      zip_code TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      part_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category);
    CREATE INDEX IF NOT EXISTS idx_parts_oem ON parts(oem_number);
    CREATE INDEX IF NOT EXISTS idx_vehicles_make ON vehicles(make);
    CREATE INDEX IF NOT EXISTS idx_compatibility_part ON compatibility(part_id);
    CREATE INDEX IF NOT EXISTS idx_compatibility_vehicle ON compatibility(vehicle_id);
  `);

  seedInitialData();
  seedBrands();
}

function seedBrands() {
  const brandCount = db.prepare("SELECT COUNT(*) as count FROM brands").get() as { count: number };
  
  if (brandCount.count === 0) {
    const insertBrand = db.prepare(`
      INSERT INTO brands (name, logo_url) VALUES (?, ?)
    `);

    const brands = [
      ["Toyota", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Toyota_logo_%28red%29.svg/220px-Toyota_logo_%28red%29.svg.png"],
      ["Honda", "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8e/Honda_Logo.svg/220px-Honda_Logo.svg.png"],
      ["Ford", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Ford_logo.svg/220px-Ford_logo.svg.png"],
      ["Chevrolet", "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Chevrolet_bowtie_logo.svg/220px-Chevrolet_bowtie_logo.svg.png"],
      ["BMW", "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/BMW.svg/220px-BMW.svg.png"],
      ["Mercedes-Benz", "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Mercedes-Benz-Logo.svg/220px-Mercedes-Benz-Logo.svg.png"],
    ];

    for (const [name, url] of brands) {
      try {
        insertBrand.run(name, url);
      } catch (e) {
        // Brand already exists
      }
    }
  }
}

function seedInitialData() {
  const vehicleCount = db.prepare("SELECT COUNT(*) as count FROM vehicles").get() as { count: number };
  
  if (vehicleCount.count === 0) {
    const insertVehicle = db.prepare(`
      INSERT INTO vehicles (make, model, year, engine_type) VALUES (?, ?, ?, ?)
    `);

    const vehicles = [
      ["Toyota", "Camry", 2020, "2.5L I4"],
      ["Toyota", "Camry", 2021, "2.5L I4"],
      ["Toyota", "Camry", 2022, "2.5L I4"],
      ["Toyota", "Corolla", 2020, "1.8L I4"],
      ["Toyota", "Corolla", 2021, "2.0L I4"],
      ["Honda", "Civic", 2020, "2.0L I4"],
      ["Honda", "Civic", 2021, "2.0L I4"],
      ["Honda", "Civic", 2022, "1.5L Turbo I4"],
      ["Honda", "Accord", 2020, "1.5L Turbo I4"],
      ["Honda", "Accord", 2021, "2.0L Turbo I4"],
      ["Ford", "F-150", 2020, "3.5L V6 EcoBoost"],
      ["Ford", "F-150", 2021, "3.5L V6 EcoBoost"],
      ["Ford", "Mustang", 2020, "5.0L V8"],
      ["Ford", "Mustang", 2021, "2.3L EcoBoost I4"],
      ["Chevrolet", "Silverado", 2020, "5.3L V8"],
      ["Chevrolet", "Silverado", 2021, "6.2L V8"],
      ["Chevrolet", "Camaro", 2020, "6.2L V8"],
      ["BMW", "3 Series", 2020, "2.0L Turbo I4"],
      ["BMW", "3 Series", 2021, "3.0L Turbo I6"],
      ["Mercedes-Benz", "C-Class", 2020, "2.0L Turbo I4"],
      ["Mercedes-Benz", "E-Class", 2021, "3.0L Turbo I6"],
    ];

    for (const v of vehicles) {
      insertVehicle.run(...v);
    }

    const insertPart = db.prepare(`
      INSERT INTO parts (name, description, price, image_url, category, stock, oem_number)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const partsData = [
      ["Premium Oil Filter", "High-performance oil filter for enhanced engine protection. Features advanced filtration media.", 24.99, "", "Filters", 150, "OF-1001"],
      ["Air Filter Element", "OEM-quality replacement air filter. Improves airflow and engine efficiency.", 32.99, "", "Filters", 200, "AF-2001"],
      ["Cabin Air Filter", "Premium cabin filter with activated carbon for odor removal.", 29.99, "", "Filters", 175, "CAF-3001"],
      ["Front Brake Pads Set", "Ceramic brake pads with low dust and noise. Includes wear indicator.", 89.99, "", "Brakes", 80, "BP-4001"],
      ["Rear Brake Pads Set", "High-performance rear brake pads. Excellent stopping power.", 79.99, "", "Brakes", 75, "BP-4002"],
      ["Brake Rotor - Front", "Premium vented brake rotor. Precision-machined for smooth braking.", 129.99, "", "Brakes", 40, "BR-5001"],
      ["Brake Rotor - Rear", "OEM-spec rear brake rotor. Heat-treated for durability.", 109.99, "", "Brakes", 45, "BR-5002"],
      ["Spark Plug Set (4pc)", "Iridium spark plugs for improved ignition and fuel efficiency.", 49.99, "", "Engine Parts", 100, "SP-6001"],
      ["Ignition Coil Pack", "Direct-fit ignition coil. Ensures reliable spark delivery.", 79.99, "", "Engine Parts", 60, "IC-6002"],
      ["Timing Belt Kit", "Complete timing belt kit with tensioner and water pump.", 249.99, "", "Engine Parts", 25, "TB-6003"],
      ["Serpentine Belt", "Premium serpentine belt. Quiet operation and long life.", 34.99, "", "Engine Parts", 90, "SB-6004"],
      ["Starter Motor", "Remanufactured starter motor. OEM-quality performance.", 189.99, "", "Electrical", 30, "SM-7001"],
      ["Alternator", "High-output alternator with lifetime warranty.", 249.99, "", "Electrical", 25, "ALT-7002"],
      ["Battery - AGM", "Advanced AGM battery. Superior cold cranking amps.", 199.99, "", "Electrical", 50, "BAT-7003"],
      ["Front Strut Assembly", "Complete strut assembly with spring. Ready to install.", 179.99, "", "Suspension", 35, "ST-8001"],
      ["Rear Shock Absorber", "Gas-charged shock absorber for improved ride quality.", 89.99, "", "Suspension", 50, "SH-8002"],
      ["Control Arm - Lower", "OEM-spec lower control arm with ball joint.", 149.99, "", "Suspension", 40, "CA-8003"],
      ["Transmission Filter Kit", "Complete transmission filter kit with gasket and fluid.", 69.99, "", "Transmission", 45, "TF-9001"],
      ["CV Axle - Front Left", "Remanufactured CV axle. Direct fit with new boots.", 139.99, "", "Transmission", 30, "CVA-9002"],
      ["Catalytic Converter", "CARB-compliant catalytic converter. Direct-fit design.", 399.99, "", "Exhaust", 15, "CC-1001"],
      ["Muffler Assembly", "Stainless steel muffler. OEM-quality sound and fit.", 159.99, "", "Exhaust", 25, "MF-1002"],
      ["Radiator", "All-aluminum radiator with plastic tanks. Enhanced cooling.", 189.99, "", "Cooling", 30, "RAD-1101"],
      ["Thermostat", "OEM-spec thermostat. Precise temperature regulation.", 24.99, "", "Cooling", 100, "TH-1102"],
      ["Water Pump", "Heavy-duty water pump with gasket. Long-lasting performance.", 89.99, "", "Cooling", 40, "WP-1103"],
      ["Fuel Pump Assembly", "In-tank fuel pump assembly. Direct OEM replacement.", 199.99, "", "Fuel System", 25, "FP-1201"],
      ["Fuel Injector Set (4pc)", "Remanufactured fuel injectors. Flow-matched set.", 179.99, "", "Fuel System", 20, "FI-1202"],
      ["Headlight Assembly - Left", "DOT-compliant headlight assembly. Crystal clear lens.", 149.99, "", "Body Parts", 35, "HL-1301"],
      ["Headlight Assembly - Right", "DOT-compliant headlight assembly. Crystal clear lens.", 149.99, "", "Body Parts", 35, "HL-1302"],
      ["Side Mirror - Left", "Power-adjustable side mirror with turn signal.", 119.99, "", "Body Parts", 25, "SM-1303"],
      ["Tail Light Assembly", "OEM-style tail light assembly. Complete unit.", 89.99, "", "Body Parts", 40, "TL-1304"],
    ];

    for (const p of partsData) {
      insertPart.run(...p);
    }

    const insertCompatibility = db.prepare(`
      INSERT INTO compatibility (part_id, vehicle_id) VALUES (?, ?)
    `);

    const compatibilities = [
      [1, 1], [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 1], [2, 2], [2, 3],
      [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [3, 7],
      [4, 1], [4, 2], [4, 3],
      [5, 1], [5, 2], [5, 3],
      [6, 1], [6, 2], [6, 3],
      [7, 1], [7, 2], [7, 3],
      [8, 6], [8, 7], [8, 8], [8, 9], [8, 10],
      [9, 6], [9, 7], [9, 8],
      [10, 1], [10, 2], [10, 3], [10, 4], [10, 5],
      [11, 11], [11, 12], [11, 13], [11, 14],
      [12, 11], [12, 12],
      [13, 11], [13, 12],
      [14, 15], [14, 16], [14, 17],
      [15, 18], [15, 19],
      [16, 18], [16, 19],
      [17, 20], [17, 21],
      [18, 1], [18, 2], [18, 3], [18, 9], [18, 10],
      [19, 6], [19, 7], [19, 8],
      [20, 11], [20, 12],
      [21, 11], [21, 12],
      [22, 1], [22, 2], [22, 3], [22, 6], [22, 7], [22, 8],
      [23, 1], [23, 2], [23, 3], [23, 4], [23, 5],
      [24, 6], [24, 7], [24, 8], [24, 9], [24, 10],
      [25, 11], [25, 12], [25, 15], [25, 16],
      [26, 1], [26, 2], [26, 3],
      [27, 6], [27, 7], [27, 8],
      [28, 6], [28, 7], [28, 8],
      [29, 1], [29, 2], [29, 3],
      [30, 1], [30, 2], [30, 3],
    ];

    for (const c of compatibilities) {
      insertCompatibility.run(c[0], c[1]);
    }

    console.log("Database seeded with initial data");
  }
}

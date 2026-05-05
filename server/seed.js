// ═══════════════════════════════════════
// SEED SCRIPT — 1 admin, 1 customer, 20 products (5 per brand)
// Run: npm run seed (or: node seed.js)
// ═══════════════════════════════════════
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Product from './models/Product.js';
import Cart from './models/Cart.js';
import Order from './models/Order.js';
import Message from './models/Message.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/techverse';

// ── Users ──
const users = [
  {
    name: 'Hamza',
    email: 'hamzakanth@gmail.com',
    password: 'hamza@123',
    phone: '+1-555-000-0001',
    role: 'admin',
  },
  {
    name: 'John Customer',
    email: 'john@example.com',
    password: 'customer1234',
    phone: '+1-555-000-0002',
    role: 'customer',
    addresses: [
      {
        label: 'Home',
        street: '123 Main Street, Apt 4',
        city: 'New York',
        state: 'NY',
        zip: '10001',
        country: 'US',
        isDefault: true,
      },
    ],
  },
];

// ── Products — 5 per brand ──
const products = [
  // ─── APPLE (5) ───
  {
    name: 'iPhone 16 Pro Max',
    brand: 'apple',
    category: 'Smartphones',
    description: 'The most advanced iPhone ever. Featuring the A18 Pro chip, 48MP camera system with 5x Telephoto, and a durable titanium design with the largest iPhone display.',
    price: 1199,
    discountPrice: 1099,
    images: [{ url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&h=600&fit=crop' }],
    colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'],
    specs: { Display: '6.9" Super Retina XDR', Chip: 'A18 Pro', Camera: '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto', Battery: 'Up to 33 hours video playback', Storage: '256GB / 512GB / 1TB' },
    stock: 45,
    sku: 'APL-IP16PM-001',
    rating: 4.9,
    numReviews: 2847,
    isNew: true,
    isFeatured: true,
  },
  {
    name: 'MacBook Pro 16" M4 Max',
    brand: 'apple',
    category: 'Laptops',
    description: 'Supercharged by M4 Pro or M4 Max chip. The most advanced Mac laptop for demanding pro workflows, video editing, and software development.',
    price: 2499,
    discountPrice: null,
    images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&h=600&fit=crop' }],
    colors: ['Space Black', 'Silver'],
    specs: { Display: '16.2" Liquid Retina XDR', Chip: 'M4 Pro / M4 Max', Memory: '18GB / 36GB / 48GB', Battery: 'Up to 24 hours', Storage: '512GB / 1TB / 2TB / 4TB' },
    stock: 28,
    sku: 'APL-MBP16-001',
    rating: 4.8,
    numReviews: 1923,
    isNew: true,
    isFeatured: true,
  },
  {
    name: 'iPad Pro 13" M4',
    brand: 'apple',
    category: 'Tablets',
    description: 'The ultimate iPad experience with M4 chip, Ultra Retina XDR display, and Apple Pencil Pro support for creative professionals.',
    price: 1299,
    discountPrice: 1199,
    images: [{ url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&h=600&fit=crop' }],
    colors: ['Space Black', 'Silver'],
    specs: { Display: '13" Ultra Retina XDR', Chip: 'M4', Camera: '12MP Wide', Battery: 'Up to 10 hours', Storage: '256GB / 512GB / 1TB / 2TB' },
    stock: 32,
    sku: 'APL-IPDP13-001',
    rating: 4.7,
    numReviews: 1456,
    isFeatured: true,
  },
  {
    name: 'Apple Watch Ultra 2',
    brand: 'apple',
    category: 'Wearables',
    description: 'The most rugged and capable Apple Watch. Built for exploration, endurance, and water sports with precision dual-frequency GPS.',
    price: 799,
    discountPrice: 749,
    images: [{ url: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=600&h=600&fit=crop' }],
    colors: ['Natural Titanium'],
    specs: { Display: '49mm Always-On Retina', Chip: 'S9 SiP', 'Water Resistance': '100m', Battery: 'Up to 36 hours', Connectivity: 'GPS + Cellular' },
    stock: 18,
    sku: 'APL-AWU2-001',
    rating: 4.8,
    numReviews: 987,
  },
  {
    name: 'AirPods Pro 2 (USB-C)',
    brand: 'apple',
    category: 'Audio',
    description: 'Rebuilt from the sound up. Featuring H2 chip with Adaptive Audio, Active Noise Cancellation, and USB-C charging case.',
    price: 249,
    discountPrice: 199,
    images: [{ url: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=600&h=600&fit=crop' }],
    colors: ['White'],
    specs: { Chip: 'H2', ANC: 'Active Noise Cancellation', Battery: 'Up to 6 hours (30 with case)', Connectivity: 'Bluetooth 5.3', 'Water Resistance': 'IPX4' },
    stock: 120,
    sku: 'APL-APP2-001',
    rating: 4.7,
    numReviews: 5621,
    isFeatured: true,
  },

  // ─── SAMSUNG (5) ───
  {
    name: 'Galaxy S24 Ultra',
    brand: 'samsung',
    category: 'Smartphones',
    description: 'The ultimate Galaxy experience with built-in S Pen, Galaxy AI features, and a stunning 200MP camera system in a titanium frame.',
    price: 1299,
    discountPrice: 1199,
    images: [{ url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&h=600&fit=crop' }],
    colors: ['Titanium Black', 'Titanium Gray', 'Titanium Violet', 'Titanium Yellow'],
    specs: { Display: '6.8" Dynamic AMOLED 2X 120Hz', Processor: 'Snapdragon 8 Gen 3', Camera: '200MP + 12MP + 50MP + 10MP', Battery: '5000mAh', Storage: '256GB / 512GB / 1TB' },
    stock: 55,
    sku: 'SAM-GS24U-001',
    rating: 4.8,
    numReviews: 3102,
    isNew: true,
    isFeatured: true,
  },
  {
    name: 'Galaxy Book4 Pro 16"',
    brand: 'samsung',
    category: 'Laptops',
    description: 'Ultra-thin and light laptop powered by Intel Core Ultra processor with Galaxy AI integration and Dynamic AMOLED 2X display.',
    price: 1449,
    discountPrice: 1299,
    images: [{ url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=600&fit=crop' }],
    colors: ['Moonstone Gray', 'Platinum Silver'],
    specs: { Display: '16" Dynamic AMOLED 2X', Processor: 'Intel Core Ultra 7', Memory: '16GB / 32GB', Battery: 'Up to 21 hours', Storage: '512GB / 1TB' },
    stock: 20,
    sku: 'SAM-GB4P-001',
    rating: 4.6,
    numReviews: 876,
    isNew: true,
  },
  {
    name: 'Galaxy Tab S9 Ultra',
    brand: 'samsung',
    category: 'Tablets',
    description: 'The biggest, most immersive Galaxy Tab. Perfect for creators with S Pen included and a stunning 14.6" Dynamic AMOLED display.',
    price: 1199,
    discountPrice: 1049,
    images: [{ url: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=600&h=600&fit=crop' }],
    colors: ['Graphite', 'Beige'],
    specs: { Display: '14.6" Dynamic AMOLED 2X', Processor: 'Snapdragon 8 Gen 2', Memory: '12GB / 16GB', Battery: '11200mAh', Storage: '256GB / 512GB / 1TB' },
    stock: 15,
    sku: 'SAM-GTS9U-001',
    rating: 4.7,
    numReviews: 1234,
    isFeatured: true,
  },
  {
    name: 'Galaxy Watch 6 Classic',
    brand: 'samsung',
    category: 'Wearables',
    description: 'Classic design meets advanced health monitoring. The iconic rotating bezel returns with comprehensive fitness tracking.',
    price: 399,
    discountPrice: 349,
    images: [{ url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&h=600&fit=crop' }],
    colors: ['Black', 'Silver'],
    specs: { Display: '1.5" Super AMOLED', Processor: 'Exynos W930', 'Water Resistance': '5ATM + IP68', Battery: '425mAh', Connectivity: 'Bluetooth + LTE' },
    stock: 40,
    sku: 'SAM-GW6C-001',
    rating: 4.5,
    numReviews: 1567,
  },
  {
    name: 'Galaxy Buds3 Pro',
    brand: 'samsung',
    category: 'Audio',
    description: 'Intelligent ANC with 2-way speakers delivering Hi-Fi 360 Audio. Blade lights design for a premium look.',
    price: 249,
    discountPrice: 219,
    images: [{ url: 'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=600&h=600&fit=crop' }],
    colors: ['White', 'Silver'],
    specs: { Driver: '10.5mm + 6.1mm', ANC: 'Intelligent ANC', Battery: 'Up to 7 hours (30 with case)', Connectivity: 'Bluetooth 5.4', 'Water Resistance': 'IPX7' },
    stock: 80,
    sku: 'SAM-GB3P-001',
    rating: 4.6,
    numReviews: 2345,
    isNew: true,
  },

  // ─── OPPO (5) ───
  {
    name: 'OPPO Find X7 Ultra',
    brand: 'oppo',
    category: 'Smartphones',
    description: 'Dual Periscope Camera system co-developed with Hasselblad. Photography redefined with LYT-900 sensor and 6.82" LTPO AMOLED display.',
    price: 999,
    discountPrice: 899,
    images: [{ url: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=600&h=600&fit=crop' }],
    colors: ['Seawater Blue', 'Hasselblad Brown'],
    specs: { Display: '6.82" LTPO AMOLED', Processor: 'Snapdragon 8 Gen 3', Camera: '50MP Hasselblad Quad Camera', Battery: '5000mAh, 100W SUPERVOOC', Storage: '256GB / 512GB' },
    stock: 35,
    sku: 'OPP-FX7U-001',
    rating: 4.7,
    numReviews: 1876,
    isNew: true,
    isFeatured: true,
  },
  {
    name: 'OPPO Reno 11 Pro 5G',
    brand: 'oppo',
    category: 'Smartphones',
    description: 'Portrait expert with telephoto lens. Flagship camera capabilities at a mid-range price with 80W SUPERVOOC fast charging.',
    price: 549,
    discountPrice: 499,
    images: [{ url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&h=600&fit=crop' }],
    colors: ['Pearl White', 'Rock Gray', 'Nebula Silver'],
    specs: { Display: '6.7" AMOLED 120Hz', Processor: 'Dimensity 8200', Camera: '50MP + 32MP + 8MP', Battery: '4600mAh, 80W SUPERVOOC', Storage: '256GB / 512GB' },
    stock: 48,
    sku: 'OPP-R11P-001',
    rating: 4.4,
    numReviews: 2100,
  },
  {
    name: 'OPPO Pad 2',
    brand: 'oppo',
    category: 'Tablets',
    description: 'Big screen entertainment and productivity powered by Dimensity 9000 with 67W SUPERVOOC fast charging and 144Hz display.',
    price: 449,
    discountPrice: 399,
    images: [{ url: 'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=600&h=600&fit=crop' }],
    colors: ['Gray', 'Gold'],
    specs: { Display: '11.61" LCD 144Hz', Processor: 'Dimensity 9000', Memory: '8GB / 12GB', Battery: '9510mAh, 67W SUPERVOOC', Storage: '128GB / 256GB / 512GB' },
    stock: 22,
    sku: 'OPP-PAD2-001',
    rating: 4.4,
    numReviews: 654,
  },
  {
    name: 'OPPO Watch 4 Pro',
    brand: 'oppo',
    category: 'Wearables',
    description: 'LTPO display, eSIM support, and comprehensive health tracking with Snapdragon W5 Gen 1 processor.',
    price: 299,
    discountPrice: 269,
    images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop' }],
    colors: ['Black', 'Brown'],
    specs: { Display: '1.91" LTPO AMOLED', Processor: 'Snapdragon W5 Gen 1', 'Water Resistance': '5ATM', Battery: 'Up to 5 days', Connectivity: 'Bluetooth + LTE (eSIM)' },
    stock: 30,
    sku: 'OPP-OW4P-001',
    rating: 4.3,
    numReviews: 432,
    isNew: true,
  },
  {
    name: 'OPPO Enco X2',
    brand: 'oppo',
    category: 'Audio',
    description: 'Co-created with Dynaudio for studio-quality sound. Adaptive noise cancellation with LHDC 4.0 high-resolution codec.',
    price: 179,
    discountPrice: 149,
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop' }],
    colors: ['Black', 'White'],
    specs: { Driver: '11mm + 6mm', ANC: 'Adaptive Noise Cancellation', Battery: 'Up to 5.5 hours (25 with case)', Connectivity: 'Bluetooth 5.2', 'Water Resistance': 'IP54' },
    stock: 65,
    sku: 'OPP-EX2-001',
    rating: 4.5,
    numReviews: 1234,
    isFeatured: true,
  },

  // ─── XIAOMI (5) ───
  {
    name: 'Xiaomi 14 Ultra',
    brand: 'xiaomi',
    category: 'Smartphones',
    description: 'Leica Summilux quad camera system — every photo, a masterpiece. Snapdragon 8 Gen 3 with 90W HyperCharge.',
    price: 899,
    discountPrice: 799,
    images: [{ url: 'https://images.unsplash.com/photo-1592950630581-03cb41342cc5?w=600&h=600&fit=crop' }],
    colors: ['Black', 'White'],
    specs: { Display: '6.73" LTPO AMOLED 120Hz', Processor: 'Snapdragon 8 Gen 3', Camera: '50MP Leica Quad Camera', Battery: '5000mAh, 90W HyperCharge', Storage: '256GB / 512GB / 1TB' },
    stock: 38,
    sku: 'XIA-14U-001',
    rating: 4.7,
    numReviews: 2456,
    isNew: true,
    isFeatured: true,
  },
  {
    name: 'Redmi Note 13 Pro+ 5G',
    brand: 'xiaomi',
    category: 'Smartphones',
    description: '200MP camera, 120W HyperCharge, flagship features at an incredible price. The ultimate value flagship killer.',
    price: 349,
    discountPrice: 299,
    images: [{ url: 'https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&h=600&fit=crop' }],
    colors: ['Midnight Black', 'Ice Blue', 'Aurora Purple'],
    specs: { Display: '6.67" AMOLED 120Hz', Processor: 'Dimensity 7200-Ultra', Camera: '200MP + 8MP + 2MP', Battery: '5000mAh, 120W HyperCharge', Storage: '256GB / 512GB' },
    stock: 70,
    sku: 'XIA-RN13PP-001',
    rating: 4.5,
    numReviews: 4567,
  },
  {
    name: 'Xiaomi Pad 6 Pro',
    brand: 'xiaomi',
    category: 'Tablets',
    description: 'Snapdragon 8+ Gen 1 performance with 144Hz display and 67W fast charging. Incredible value for productivity and entertainment.',
    price: 399,
    discountPrice: 349,
    images: [{ url: 'https://images.unsplash.com/photo-1632882765546-1ee75f53becb?w=600&h=600&fit=crop' }],
    colors: ['Black', 'Gold'],
    specs: { Display: '11" LCD 144Hz', Processor: 'Snapdragon 8+ Gen 1', Memory: '8GB / 12GB', Battery: '8600mAh, 67W', Storage: '128GB / 256GB / 512GB' },
    stock: 25,
    sku: 'XIA-PAD6P-001',
    rating: 4.5,
    numReviews: 987,
  },
  {
    name: 'Xiaomi Watch S3',
    brand: 'xiaomi',
    category: 'Wearables',
    description: 'Swappable bezels for ultimate personalization. Dual-band GNSS, comprehensive health tracking, and up to 15 days battery.',
    price: 149,
    discountPrice: 129,
    images: [{ url: 'https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=600&h=600&fit=crop' }],
    colors: ['Black', 'Silver', 'Brown'],
    specs: { Display: '1.43" AMOLED', Processor: 'BES 2700', 'Water Resistance': '5ATM', Battery: 'Up to 15 days', Connectivity: 'Bluetooth 5.2 + GNSS' },
    stock: 60,
    sku: 'XIA-WS3-001',
    rating: 4.3,
    numReviews: 1543,
    isNew: true,
  },
  {
    name: 'Xiaomi Buds 4 Pro',
    brand: 'xiaomi',
    category: 'Audio',
    description: '48dB ANC, LDAC Hi-Res audio support, spatial audio, and IP54 water resistance. Premium sound at an unbeatable price.',
    price: 99,
    discountPrice: 79,
    images: [{ url: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=600&h=600&fit=crop' }],
    colors: ['Black', 'Gold'],
    specs: { Driver: '11mm', ANC: '48dB Active Noise Cancellation', Battery: 'Up to 9 hours (38 with case)', Connectivity: 'Bluetooth 5.3', 'Water Resistance': 'IP54' },
    stock: 95,
    sku: 'XIA-B4P-001',
    rating: 4.4,
    numReviews: 3210,
    isFeatured: true,
  },
];

// ═══════════════════════════════════════
// SEED FUNCTION
// ═══════════════════════════════════════
const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Cart.deleteMany({}),
      Order.deleteMany({}),
      Message.deleteMany({}),
    ]);

    // Seed users (passwords auto-hashed by pre-save hook)
    console.log('👤 Seeding users...');
    const createdUsers = await User.create(users);
    console.log(`   Created ${createdUsers.length} users`);

    // Seed products
    console.log('📱 Seeding products...');
    const createdProducts = await Product.create(products);
    console.log(`   Created ${createdProducts.length} products`);

    console.log('\n══════════════════════════════════════');
    console.log('✅ SEED COMPLETE');
    console.log('══════════════════════════════════════');
    console.log(`\n👑 Admin:    hamzakanth@gmail.com / hamza@123`);
    console.log(`👤 Customer: john@example.com / customer1234`);
    console.log(`📱 Products: ${createdProducts.length} products across 4 brands\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }
};

seed();

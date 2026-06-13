import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf-8');
      const match = envContent.match(/DATABASE_URL=['"]?([^'\s"]+)['"]?/);
      if (match && match[1]) {
        databaseUrl = match[1];
      }
    }
  } catch (err) {
    console.error('Failed to load DATABASE_URL from .env.local:', err);
  }
}

if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Please define it in your .env.local file.');
}

const sql = neon(databaseUrl);
const db = drizzle(sql, { schema });

async function seed() {
  console.log('Seeding started...');

  // 1. Clean existing tables
  console.log('Clearing existing data...');
  await db.delete(schema.hotProducts);
  await db.delete(schema.specialEvents);
  await db.delete(schema.orderItems);
  await db.delete(schema.orders);
  await db.delete(schema.products);
  await db.delete(schema.banners);
  await db.delete(schema.users);
  await db.delete(schema.settings);

  // 2. Seed Users
  console.log('Seeding users...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const customerPassword = await bcrypt.hash('customer123', 10);

  const [adminUser] = await db.insert(schema.users).values({
    email: 'admin@example.com',
    password: adminPassword,
    role: 'admin',
  }).returning();

  const [customerUser] = await db.insert(schema.users).values({
    email: 'customer@example.com',
    password: customerPassword,
    role: 'customer',
  }).returning();

  // Seed two more users for user management demo
  await db.insert(schema.users).values([
    {
      email: 'john.doe@example.com',
      password: customerPassword,
      role: 'customer',
    },
    {
      email: 'jane.smith@example.com',
      password: customerPassword,
      role: 'customer',
    }
  ]);

  console.log(`Seeded users: Admin (${adminUser.email}), Customer (${customerUser.email})`);

  // 3. Seed Banners
  console.log('Seeding banners...');
  await db.insert(schema.banners).values([
    {
      title: 'Sequoia Inspiring Musico',
      subtitle: 'Premium High-Fidelity Audio Experience',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products/1',
      isActive: true,
      orderIndex: 1,
    },
    {
      title: 'iPhone 16 Pro Max',
      subtitle: 'Extraordinary Visual and Exceptional Power',
      imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products/4',
      isActive: true,
      orderIndex: 2,
    },
    {
      title: 'Sony WH-1000XM5 Studio',
      subtitle: 'Redefining Pure Noise Cancellation',
      imageUrl: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products/17',
      isActive: true,
      orderIndex: 3,
    },
    {
      title: 'Quest 3 Virtual Reality',
      subtitle: 'Immerse Yourself in Next-Gen Mixed Reality',
      imageUrl: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products/30',
      isActive: true,
      orderIndex: 4,
    }
  ]);

  // 4. Seed Products
  console.log('Seeding products...');
  await db.insert(schema.products).values([
    {
      id: 1,
      name: 'Sequoia Inspiring Musico',
      description: 'Clear Sounds. Experience ultimate comfort and superior noise cancellation with the new Sequoia Musico series. Features an active hybrid ANC system, lightweight titanium core headband, deep cushion ear cups, and up to 45 hours of high-fidelity playback.',
      price: '299.99',
      compareAtPrice: '399.99',
      discountPercent: 25,
      badge: 'Sale',
      brand: 'Sequoia',
      stock: 15,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Headphones',
      colors: ['#3b82f6', '#ea580c', '#10b981'],
      rating: '4.8',
      reviewsCount: 120,
    },
    {
      id: 2,
      name: 'New Gen X-Bud Pro',
      description: 'Experience rich acoustic sound with custom dynamic transducers. Features 24-hour battery life, active noise cancellation, low-latency gaming mode, and a sleek matte wireless charging case.',
      price: '89.99',
      compareAtPrice: '129.99',
      discountPercent: 30,
      badge: 'Hot Deal',
      brand: 'Nitec',
      stock: 4,
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Earbuds',
      colors: ['#ffffff', '#1f2937'],
      rating: '4.6',
      reviewsCount: 85,
    },
    {
      id: 3,
      name: 'Light Grey Surface Headphone',
      description: 'Boosted with bass. Lightweight over-ear design with premium 40mm audio drivers, adaptive sound settings, and intuitive touch controls on the side panel.',
      price: '349.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'New',
      brand: 'Nitec',
      stock: 8,
      images: [
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Headphones',
      colors: ['#d1d5db', '#111827'],
      rating: '4.7',
      reviewsCount: 64,
    },
    {
      id: 4,
      name: 'iPhone 16 Pro Max',
      description: 'The ultimate iPhone. 4K Ultra HD XDR Display, high-resolution triple camera system, A18 Pro chip, and advanced wireless charging support. Constructed with premium Grade-5 titanium for absolute durability.',
      price: '1399.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Popular',
      brand: 'Apple',
      stock: 25,
      images: [
        'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Mobile',
      colors: ['#c2b2a2', '#e3e4e5', '#3c3d3a'],
      rating: '4.9',
      reviewsCount: 2200,
    },
    {
      id: 5,
      name: 'Smartwatch Ultra Pro',
      description: 'Rugged design with dual-frequency GPS, health tracking metrics, heart rate monitor, sleep analysis, and up to 36 hours of battery life on a single charge. Engineered for extreme outdoor environments.',
      price: '299.99',
      compareAtPrice: '349.99',
      discountPercent: 14,
      badge: 'Sale',
      brand: 'Samsung',
      stock: 5,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Smartwatch',
      colors: ['#1f2937', '#ea580c'],
      rating: '4.5',
      reviewsCount: 42,
    },
    {
      id: 6,
      name: 'CyberRing Gen 3',
      description: 'State-of-the-art smart ring crafted from aero-grade titanium. Offers continuous heart rate monitoring, skin temperature tracking, sleep stages assessment, and gesture controls for your smart home devices.',
      price: '199.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Tech Award',
      brand: 'CyberWear',
      stock: 12,
      images: [
        'https://images.unsplash.com/photo-1613483187141-d552ca45f634?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Smart Wearables',
      colors: ['#111827', '#e5e7eb', '#c2b2a2'],
      rating: '4.7',
      reviewsCount: 38,
    },
    {
      id: 7,
      name: 'VisionX VR Headset',
      description: 'Next-generation standalone mixed reality headset. Featuring dual 4K micro-OLED displays, advanced spatial audio, hand-tracking cameras, and a comfortable balanced headstrap system.',
      price: '899.99',
      compareAtPrice: '999.99',
      discountPercent: 10,
      badge: 'Best Seller',
      brand: 'VRX',
      stock: 8,
      images: [
        'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'VR Gear',
      colors: ['#ffffff', '#111827'],
      rating: '4.8',
      reviewsCount: 29,
    },
    {
      id: 8,
      name: 'KeyMech Neon 75',
      description: 'Hot-swappable 75% mechanical keyboard. Features tactile linear yellow switches, sound-dampening foam, pre-lubed stabilizers, double-shot PBT keycaps, and customizable RGB backlighting.',
      price: '149.99',
      compareAtPrice: '199.99',
      discountPercent: 25,
      badge: 'Custom Build',
      brand: 'KeyMech',
      stock: 15,
      images: [
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Accessories',
      colors: ['#1f2937', '#e5e7eb'],
      rating: '4.9',
      reviewsCount: 78,
    },
    {
      id: 9,
      name: 'Aeropoint Pro Mouse',
      description: 'Ultra-lightweight wireless gaming mouse weighing only 58 grams. Equipped with a 26,000 DPI optical sensor, optical switches rated for 90 million clicks, and zero-latency wireless connection.',
      price: '79.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: null,
      brand: 'Nitec',
      stock: 20,
      images: [
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1625842268584-8f3296236761?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Accessories',
      colors: ['#111827', '#ffffff'],
      rating: '4.7',
      reviewsCount: 96,
    },
    {
      id: 10,
      name: 'SoundBase Premium Soundbar',
      description: 'Immersive Dolby Atmos soundbar with 5.1 channel surround audio. Includes a wireless down-firing subwoofer, built-in voice assistants, and HDMI eARC connection for premium cinema setups.',
      price: '249.99',
      compareAtPrice: '299.99',
      discountPercent: 16,
      badge: 'Limited Stock',
      brand: 'Bose',
      stock: 6,
      images: [
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Audio',
      colors: ['#111827'],
      rating: '4.6',
      reviewsCount: 52,
    },
    {
      id: 11,
      name: 'ChargeBeam Duo Stand',
      description: '3-in-1 magnetic wireless fast charging stand. Powers up your folding phone, Apple or Android smartwatch, and wireless earbuds simultaneously with a minimal space footprint.',
      price: '49.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: null,
      brand: 'Nitec',
      stock: 35,
      images: [
        'https://images.unsplash.com/photo-1622445262465-2481c4574875?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Accessories',
      colors: ['#ffffff', '#111827'],
      rating: '4.5',
      reviewsCount: 104,
    },
    {
      id: 12,
      name: 'NeoWatch Horizon Series',
      description: 'Sleek geometric smartwatch with always-on AMOLED display, comprehensive sleep scoring, body battery monitoring, multi-sport tracking, and water resistance up to 50 meters.',
      price: '179.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Elegant',
      brand: 'Samsung',
      stock: 14,
      images: [
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Smartwatch',
      colors: ['#3c3d3a', '#c2b2a2'],
      rating: '4.6',
      reviewsCount: 31,
    },
    {
      id: 13,
      name: 'X-Phone Fold Pro',
      description: 'Leading book-style folding smartphone. Features a 7.9-inch flexible OLED internal screen with an ultra-thin zero-gap hinge, Snapdragon Gen 3, and triple high-resolution zoom cameras.',
      price: '1799.99',
      compareAtPrice: '1999.99',
      discountPercent: 10,
      badge: 'Flagship',
      brand: 'Samsung',
      stock: 7,
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1573148195900-7845dcb9b127?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Mobile',
      colors: ['#111827', '#c2b2a2'],
      rating: '4.9',
      reviewsCount: 57,
    },
    {
      id: 14,
      name: 'ProSound Studio Mic',
      description: 'Professional USB condenser microphone. High-resolution 24-bit/96kHz recording, four selectable polar patterns, built-in pop filter, zero-latency headphone monitoring, and shock mount.',
      price: '129.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: null,
      brand: 'Bose',
      stock: 10,
      images: [
        'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1590602846989-e2079f32a8ae?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Audio',
      colors: ['#111827', '#e3e4e5'],
      rating: '4.7',
      reviewsCount: 88,
    },
    {
      id: 15,
      name: 'CyberBuds Neon Edition',
      description: 'High-performance gaming earbuds with ultra-low 40ms audio latency, custom equalizer settings via app, hybrid ANC, and dual-tone cyber neon illumination on the charging stem.',
      price: '119.99',
      compareAtPrice: '149.99',
      discountPercent: 20,
      badge: 'Gamer Choice',
      brand: 'Nitec',
      stock: 18,
      images: [
        'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Earbuds',
      colors: ['#06b6d4', '#10b981'],
      rating: '4.6',
      reviewsCount: 65,
    },
    {
      id: 16,
      name: 'AeroGlass Smart Spectacles',
      description: 'Lightweight AR smart spectacles with integrated heads-up display. Streams navigational maps, notifications, and real-time text translations right in your field of view.',
      price: '299.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Futuristic',
      brand: 'CyberWear',
      stock: 10,
      images: [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Smart Wearables',
      colors: ['#1f2937', '#e5e7eb'],
      rating: '4.4',
      reviewsCount: 19,
    },
    {
      id: 17,
      name: 'Sony WH-1000XM5 Studio',
      description: 'The industry-leading noise cancellation headphones. Features custom dual-processor systems, 8 microphones, LDAC audio codec support, speak-to-chat features, and 30-hour battery life.',
      price: '399.99',
      compareAtPrice: '449.99',
      discountPercent: 11,
      badge: 'Best ANC',
      brand: 'Sony',
      stock: 12,
      images: [
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Headphones',
      colors: ['#111827', '#e5e7eb'],
      rating: '4.8',
      reviewsCount: 345,
    },
    {
      id: 18,
      name: 'Bose QuietComfort Ultra',
      description: 'Immersive sound headphones with elite spatialized audio. Quiet, Aware, and Immersion modes let you customize your audio profile instantly. Up to 24 hours of adaptive ANC playback.',
      price: '429.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Comfort King',
      brand: 'Bose',
      stock: 14,
      images: [
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Headphones',
      colors: ['#111827', '#ffffff'],
      rating: '4.7',
      reviewsCount: 190,
    },
    {
      id: 19,
      name: 'Apple AirPods Max Space Grey',
      description: 'Masterfully designed over-ear headphones. High-fidelity audio with active noise cancellation, custom dynamic drivers, transparency mode, spatial audio with dynamic head tracking.',
      price: '549.99',
      compareAtPrice: '599.99',
      discountPercent: 8,
      badge: 'Premium Pick',
      brand: 'Apple',
      stock: 8,
      images: [
        'https://images.unsplash.com/photo-1613040809024-b4ef7ba99bc3?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Headphones',
      colors: ['#1f2937', '#ffffff', '#ef4444'],
      rating: '4.8',
      reviewsCount: 812,
    },
    {
      id: 20,
      name: 'Apple AirPods Pro 2',
      description: 'Rich acoustics, up to 2x more Active Noise Cancellation, Adaptive Audio, Transparency mode, and Personalized Spatial Audio. Touch control lets you adjust volume with a swipe.',
      price: '249.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Best Seller',
      brand: 'Apple',
      stock: 30,
      images: [
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Earbuds',
      colors: ['#ffffff'],
      rating: '4.7',
      reviewsCount: 1540,
    },
    {
      id: 21,
      name: 'Samsung Galaxy Buds3 Pro',
      description: 'Hi-Fi studio sound with 24-bit audio processing. Redesigned look featuring Blade Lights on the stem, customizable touch sliders, and optimized active adaptive noise cancellation.',
      price: '189.99',
      compareAtPrice: '219.99',
      discountPercent: 13,
      badge: 'Sale',
      brand: 'Samsung',
      stock: 16,
      images: [
        'https://images.unsplash.com/photo-1608156639585-b3a032ef9689?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Earbuds',
      colors: ['#e5e7eb', '#111827'],
      rating: '4.5',
      reviewsCount: 220,
    },
    {
      id: 22,
      name: 'Google Pixel 9 Pro',
      description: 'The AI-first phone with Gemini built-in. Features a stunning Super Actua display, professional triple camera system with 5x optical zoom, and 7 years of direct software updates.',
      price: '999.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'New AI',
      brand: 'Nitec',
      stock: 11,
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Mobile',
      colors: ['#1f2937', '#e5e7eb', '#10b981'],
      rating: '4.6',
      reviewsCount: 88,
    },
    {
      id: 23,
      name: 'Samsung Galaxy S24 Ultra',
      description: 'Ultimate power and productivity. Features the built-in S Pen, Snapdragon 8 Gen 3 processor, 200MP main camera with AI photo assist, and durable titanium outer frame panels.',
      price: '1299.99',
      compareAtPrice: '1399.99',
      discountPercent: 7,
      badge: 'Hot Deal',
      brand: 'Samsung',
      stock: 18,
      images: [
        'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1573148195900-7845dcb9b127?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Mobile',
      colors: ['#111827', '#c2b2a2', '#3b82f6'],
      rating: '4.8',
      reviewsCount: 654,
    },
    {
      id: 24,
      name: 'Apple Watch Ultra 2',
      description: 'The most rugged watch. Features a 49mm lightweight aerospace-grade titanium case, double tap gesture control, 3000 nits display, customized precision dual-frequency GPS system.',
      price: '799.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Ultimate Outdoor',
      brand: 'Apple',
      stock: 10,
      images: [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'Smartwatch',
      colors: ['#ea580c', '#ffffff'],
      rating: '4.9',
      reviewsCount: 450,
    },
    {
      id: 25,
      name: 'Garmin Fenix 7X Pro',
      description: 'Premium multisport GPS smartwatch built for all-day performance. Features solar-powered battery, built-in LED flashlight, maps tracking, heart rate, and training readiness metrics.',
      price: '899.99',
      compareAtPrice: '999.99',
      discountPercent: 10,
      badge: 'Solar GPS',
      brand: 'CyberWear',
      stock: 9,
      images: [
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Smartwatch',
      colors: ['#111827'],
      rating: '4.8',
      reviewsCount: 94,
    },
    {
      id: 26,
      name: 'KeyMech Keycap Theme Set',
      description: 'Charming retro custom PBT double-shot keycap profile. 138-key layout designed to fit major keyboard layouts including 60%, 75%, TKL, and full-size layouts. Heavy duty thick keycaps.',
      price: '39.99',
      compareAtPrice: '49.99',
      discountPercent: 20,
      badge: 'Keycaps',
      brand: 'KeyMech',
      stock: 22,
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Accessories',
      colors: ['#ef4444', '#3b82f6', '#ffffff'],
      rating: '4.6',
      reviewsCount: 47,
    },
    {
      id: 27,
      name: 'Razer DeathAdder V3 Pro',
      description: 'Refined ergonomic design with a 63-gram lightweight profile. Powered by the Razer Focus Pro 30K Optical Sensor, optical switches, and hyperspeed wireless polling rate.',
      price: '149.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'E-Sports',
      brand: 'KeyMech',
      stock: 13,
      images: [
        'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1625842268584-8f3296236761?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Accessories',
      colors: ['#111827', '#ffffff'],
      rating: '4.8',
      reviewsCount: 204,
    },
    {
      id: 28,
      name: 'Elgato Stream Deck MK.2',
      description: 'Configure 15 customizable LCD keys to trigger app shortcuts, launch social posts, adjust audio settings, and command plugins. Comes with replaceable premium faceplates.',
      price: '149.99',
      compareAtPrice: '169.99',
      discountPercent: 11,
      badge: 'Stream Choice',
      brand: 'Nitec',
      stock: 15,
      images: [
        'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Accessories',
      colors: ['#1f2937'],
      rating: '4.8',
      reviewsCount: 310,
    },
    {
      id: 29,
      name: 'Sonos Move 2 Smart Speaker',
      description: 'Powerful stereo battery speaker with up to 24 hours of playback. IP56 weather resistance, Bluetooth / WiFi capability, and automated Trueplay speaker tuning mapping.',
      price: '449.99',
      compareAtPrice: null,
      discountPercent: 0,
      badge: 'Outdoor Audio',
      brand: 'Bose',
      stock: 8,
      images: [
        'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Audio',
      colors: ['#111827', '#ffffff'],
      rating: '4.7',
      reviewsCount: 63,
    },
    {
      id: 30,
      name: 'Quest 3 Virtual Reality Gear',
      description: 'Breakthrough standalone mixed reality headset. Rebuilt completely with pancake lenses for 40% thinner optical profile, Snapdragon XR2 Gen 2, and double GPU processing speed.',
      price: '499.99',
      compareAtPrice: '549.99',
      discountPercent: 9,
      badge: 'Best VR',
      brand: 'VRX',
      stock: 14,
      images: [
        'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: true,
      category: 'VR Gear',
      colors: ['#ffffff'],
      rating: '4.8',
      reviewsCount: 114,
    },
    {
      id: 31,
      name: 'Meta Smart Glasses Wearable',
      description: 'Sleek design with 12MP built-in camera, high fidelity open-ear speakers, and AI assistant voice controls. Instantly stream video live to Instagram or make hands-free calls.',
      price: '299.99',
      compareAtPrice: '329.99',
      discountPercent: 9,
      badge: 'Award Winner',
      brand: 'CyberWear',
      stock: 9,
      images: [
        'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=600&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=600&auto=format&fit=crop'
      ],
      isFeatured: false,
      category: 'Smart Wearables',
      colors: ['#111827', '#3b82f6'],
      rating: '4.5',
      reviewsCount: 55,
    }
  ]);
  console.log('Seeding products finished!');

  // 5. Seed Today's Hot Product
  console.log('Seeding Today\'s Hot Product...');
  const targetDate = new Date();
  targetDate.setHours(targetDate.getHours() + 18); // Ends in 18 hours

  await db.insert(schema.hotProducts).values({
    productId: 30, // Quest 3 VR Gear
    tagline: 'Immerse in next-generation mixed reality with double processing power and pancake lenses.',
    endTime: targetDate,
    isActive: true,
  });

  // 6. Seed Special Event Sale
  console.log('Seeding Special Event Sale...');
  const eventEndDate = new Date();
  eventEndDate.setDate(eventEndDate.getDate() + 7); // Ends in 7 days

  await db.insert(schema.specialEvents).values({
    title: 'Summer Flash Tech Spectacular',
    subtitle: 'Exclusive Flash Event',
    description: 'Save big on selected smart wearables and mobile gear. Double rewards points, instant cashback, and interest-free installments available.',
    imageUrl: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=1200&auto=format&fit=crop',
    linkUrl: '/shop?category=Smart%20Wearables',
    discountCode: 'TECHSUMMER15',
    badgeText: '15% OFF COUPON',
    endsAt: eventEndDate,
    isActive: true,
  });

  // 7. Seed Settings
  console.log('Seeding settings...');
  await db.insert(schema.settings).values({
    key: 'global_cod_enabled',
    value: 'true',
  });

  console.log('Seeding completed successfully!');
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});

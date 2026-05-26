import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import Order from '../models/orderModel.js';
import Cart from '../models/cartModel.js';
import connectDB from '../config/db.js';

dotenv.config();

const users = [
  {
    name: 'System Admin',
    email: 'admin@novamart.com',
    password: 'admin123', // Will be hashed via schema pre('save')
    role: 'admin',
  },
  {
    name: 'Jane Doe',
    email: 'user@novamart.com',
    password: 'user123', // Will be hashed via schema pre('save')
    role: 'user',
  },
];

const products = [
  {
    title: 'AeroSound Pro Wireless Headphones',
    description: 'Experience pure audio bliss with active noise cancellation, 40-hour battery life, spatial audio support, and ultra-soft memory foam earcups. Perfect for audiophiles and travelers.',
    price: 199.99,
    category: 'Electronics',
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.8,
    reviews: [
      {
        name: 'John Smith',
        rating: 5,
        comment: 'Absolutely amazing noise cancellation! Worth every penny.',
      },
      {
        name: 'Sarah Lee',
        rating: 4.5,
        comment: 'Great sound profile, but a bit heavy on long listening sessions.',
      },
    ],
  },
  {
    title: 'Chronos Minimalist Smartwatch',
    description: 'A elegant smartwatch with a titanium case, AMOLED touch display, 24/7 heart rate monitor, sleep tracking, and built-in GPS. Up to 7 days of battery life on a single charge.',
    price: 249.99,
    category: 'Electronics',
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.5,
    reviews: [
      {
        name: 'Mark Miller',
        rating: 4,
        comment: 'Looks fantastic and counts steps accurately. Battery lasts 6 days for me.',
      },
    ],
  },
  {
    title: 'Luxe Leather Everyday Backpack',
    description: 'Handcrafted from full-grain water-resistant leather, this versatile backpack features a padded 15-inch laptop compartment, luggage strap, and quick-access pockets for items.',
    price: 129.50,
    category: 'Fashion',
    stock: 40,
    images: [
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.7,
    reviews: [
      {
        name: 'Emily Davis',
        rating: 5,
        comment: 'Stunning quality! The leather smells great and fits all my gear.',
      },
    ],
  },
  {
    title: 'ZenGlow Ceramic Aromatherapy Diffuser',
    description: 'Ultrasonic cool-mist diffuser with premium textured ceramic cover, ambient LED light rings, auto shut-off, and continuous or intermittent misting options.',
    price: 39.99,
    category: 'Home & Living',
    stock: 60,
    images: [
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.3,
    reviews: [],
  },
  {
    title: 'Precision Fit Adjustable Dumbbells',
    description: 'All-in-one dumbbell set adjustable from 5 to 52.5 lbs with a durable selector dial system. Replaces 15 pairs of dumbbells to save space in your home gym.',
    price: 299.99,
    category: 'Fitness',
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.9,
    reviews: [
      {
        name: 'Alex Rivera',
        rating: 5,
        comment: 'Perfect for a compact home gym. Shifting weights is smooth.',
      },
    ],
  },
  {
    title: 'Urban Explorer Cotton Hoodie',
    description: 'Premium heavyweight organic cotton hoodie featuring a brushed fleece lining, kangaroo pocket, and relaxed streetwear fit. Highly durable and shrink-resistant.',
    price: 59.99,
    category: 'Fashion',
    stock: 50,
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.6,
    reviews: [],
  },
  {
    title: 'Apex Mechanical Keyboard',
    description: 'Tenkeyless RGB mechanical keyboard featuring hot-swappable tactile switches, double-shot PBT keycaps, and durable aluminum top plate. Connects via USB-C.',
    price: 109.99,
    category: 'Electronics',
    stock: 18,
    images: [
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.7,
    reviews: [],
  },
  {
    title: 'Velocita Ergonomic Office Chair',
    description: 'High-back ergonomic task chair with ventilated mesh back, adjustable lumbar support, 3D armrests, and multi-angle lock tilt mechanism for maximum comfort.',
    price: 189.00,
    category: 'Home & Living',
    stock: 12,
    images: [
      'https://images.unsplash.com/photo-1580481072645-022f9a6dbf27?w=800&auto=format&fit=crop&q=80',
    ],
    ratings: 4.4,
    reviews: [],
  },
];

const seedData = async () => {
  try {
    // Connect to database (since we are executing this script directly)
    await connectDB();

    // Clear existing records
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();
    await Cart.deleteMany();

    console.log('Database cleared.');

    // Seed users (using loop to trigger pre('save') password hashing)
    const seededUsers = [];
    for (const u of users) {
      const newUser = await User.create(u);
      seededUsers.push(newUser);
      // Initialize cart
      await Cart.create({ user: newUser._id, items: [] });
    }
    console.log(`${seededUsers.length} Users seeded.`);

    // Seed products
    const seededProducts = await Product.insertMany(products);
    console.log(`${seededProducts.length} Products seeded.`);

    // Link review user ID to standard user
    const sampleUser = seededUsers.find((u) => u.role === 'user');
    if (sampleUser) {
      for (const p of seededProducts) {
        if (p.reviews.length > 0) {
          p.reviews.forEach((r) => {
            r.user = sampleUser._id;
          });
          await p.save();
        }
      }
    }

    console.log('Data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error during seeding: ${error.message}`);
    process.exit(1);
  }
};

seedData();

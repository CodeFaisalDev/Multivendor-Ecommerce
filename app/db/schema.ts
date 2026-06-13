import { pgTable, serial, text, integer, boolean, timestamp, numeric, jsonb } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('customer'), // 'admin' | 'customer'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
  compareAtPrice: numeric('compare_at_price', { precision: 10, scale: 2 }), // Original price for discount display
  costPrice: numeric('cost_price', { precision: 10, scale: 2 }).notNull().default('0.00'), // Supplier cost price for profit metrics
  discountPercent: integer('discount_percent').notNull().default(0), // Percentage discount badge
  badge: text('badge'), // e.g. "New", "Hot Deal", "Best Seller"
  brand: text('brand'), // brand filter
  stock: integer('stock').notNull().default(0),
  images: jsonb('images').$type<string[]>().notNull(), // array of image URLs
  isFeatured: boolean('is_featured').notNull().default(false),
  category: text('category').notNull(),
  colors: jsonb('colors').$type<string[]>().notNull(), // hex color options, e.g. ['#3b82f6', '#ef4444']
  properties: jsonb('properties').$type<Record<string, string[]>>().notNull().default({}), // Dynamic properties e.g., size, storage variables
  rating: numeric('rating', { precision: 2, scale: 1 }).notNull().default('5.0'),
  reviewsCount: integer('reviews_count').notNull().default(0),
  supportsCod: boolean('supports_cod').notNull().default(true),
});

export const banners = pgTable('banners', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  imageUrl: text('image_url').notNull(),
  linkUrl: text('link_url').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  orderIndex: integer('order_index').notNull().default(0),
});

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default('Guest Customer'),
  phone: text('phone').notNull().default('N/A'),
  city: text('city').notNull().default('N/A'),
  postalCode: text('postal_code').notNull().default('N/A'),
  shippingAddress: text('shipping_address').notNull(),
  orderNotes: text('order_notes'),
  paymentMethod: text('payment_method').notNull().default('card'), // 'card' | 'cod'
  paymentStatus: text('payment_status').notNull().default('pending'), // 'pending' | 'paid' | 'failed'
  status: text('status').notNull().default('pending'), // 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  totalAmount: numeric('total_amount', { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').references(() => orders.id).notNull(),
  productId: integer('product_id').references(() => products.id).notNull(),
  quantity: integer('quantity').notNull(),
  price: numeric('price', { precision: 10, scale: 2 }).notNull(),
});

export const hotProducts = pgTable('hot_products', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').references(() => products.id, { onDelete: 'cascade' }).notNull(),
  tagline: text('tagline').notNull(),
  endTime: timestamp('end_time').notNull(),
  isActive: boolean('is_active').notNull().default(true),
});

export const specialEvents = pgTable('special_events', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull(),
  description: text('description').notNull(),
  imageUrl: text('image_url').notNull(),
  linkUrl: text('link_url').notNull(),
  discountCode: text('discount_code').notNull(),
  badgeText: text('badge_text').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  endsAt: timestamp('ends_at').notNull(),
});

export const settings = pgTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});


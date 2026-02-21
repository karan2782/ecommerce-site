/*
  # E-commerce Platform Database Schema

  ## Overview
  This migration creates the complete database schema for a full-featured e-commerce platform
  with products, shopping cart, orders, and user management.

  ## New Tables

  ### 1. `products`
  Stores all product information for the e-commerce catalog
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name
  - `description` (text) - Detailed product description
  - `price` (decimal) - Product price
  - `image_url` (text) - Product image URL
  - `category` (text) - Product category
  - `stock` (integer) - Available stock quantity
  - `rating` (decimal) - Average product rating
  - `created_at` (timestamptz) - Creation timestamp

  ### 2. `cart_items`
  Stores shopping cart items for authenticated users
  - `id` (uuid, primary key) - Unique cart item identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `product_id` (uuid, foreign key) - References products
  - `quantity` (integer) - Quantity of product in cart
  - `created_at` (timestamptz) - When item was added to cart
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. `orders`
  Stores customer orders
  - `id` (uuid, primary key) - Unique order identifier
  - `user_id` (uuid, foreign key) - References auth.users
  - `total_amount` (decimal) - Total order amount
  - `status` (text) - Order status (pending, processing, shipped, delivered, cancelled)
  - `shipping_address` (jsonb) - Shipping address details
  - `payment_status` (text) - Payment status (pending, completed, failed)
  - `payment_id` (text) - Payment transaction ID
  - `created_at` (timestamptz) - Order creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. `order_items`
  Stores individual items within each order
  - `id` (uuid, primary key) - Unique order item identifier
  - `order_id` (uuid, foreign key) - References orders
  - `product_id` (uuid, foreign key) - References products
  - `quantity` (integer) - Quantity ordered
  - `price` (decimal) - Price at time of order
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  
  All tables have Row Level Security (RLS) enabled with the following policies:
  
  ### Products Table
  - Anyone can view products (public read access)
  - Only authenticated users can insert/update (for admin functionality)
  
  ### Cart Items Table
  - Users can only view their own cart items
  - Users can insert items to their own cart
  - Users can update their own cart items
  - Users can delete their own cart items
  
  ### Orders Table
  - Users can only view their own orders
  - Users can create their own orders
  - Users can update their own orders
  
  ### Order Items Table
  - Users can view order items for their own orders
  - Users can insert order items for their own orders

  ## Important Notes
  - All foreign key relationships are properly constrained
  - Timestamps are automatically managed
  - Indexes are added for frequently queried columns
  - RLS policies ensure data isolation between users
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price decimal(10, 2) NOT NULL CHECK (price >= 0),
  image_url text NOT NULL,
  category text NOT NULL,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  rating decimal(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  created_at timestamptz DEFAULT now()
);

-- Create cart_items table
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, product_id)
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount decimal(10, 2) NOT NULL CHECK (total_amount >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  shipping_address jsonb NOT NULL,
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed')),
  payment_id text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create order_items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  price decimal(10, 2) NOT NULL CHECK (price >= 0),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for products table
CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for cart_items table
CREATE POLICY "Users can view own cart items"
  ON cart_items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own cart items"
  ON cart_items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart items"
  ON cart_items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own cart items"
  ON cart_items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for orders table
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for order_items table
CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Insert sample products
INSERT INTO products (name, description, price, image_url, category, stock, rating) VALUES
  ('Wireless Headphones', 'Premium noise-cancelling wireless headphones with 30-hour battery life', 79.99, 'https://images.pexels.com/photos/3587478/pexels-photo-3587478.jpeg', 'Electronics', 50, 4.5),
  ('Smart Watch', 'Fitness tracking smartwatch with heart rate monitor and GPS', 199.99, 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg', 'Electronics', 30, 4.3),
  ('Laptop Backpack', 'Durable waterproof backpack with padded laptop compartment', 49.99, 'https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg', 'Accessories', 100, 4.7),
  ('Bluetooth Speaker', 'Portable waterproof speaker with 360-degree sound', 59.99, 'https://images.pexels.com/photos/1279406/pexels-photo-1279406.jpeg', 'Electronics', 75, 4.4),
  ('Running Shoes', 'Lightweight running shoes with superior cushioning', 89.99, 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg', 'Fashion', 60, 4.6),
  ('Coffee Maker', 'Programmable coffee maker with thermal carafe', 69.99, 'https://images.pexels.com/photos/324028/pexels-photo-324028.jpeg', 'Home & Kitchen', 40, 4.2),
  ('Yoga Mat', 'Extra thick exercise yoga mat with carrying strap', 29.99, 'https://images.pexels.com/photos/3822843/pexels-photo-3822843.jpeg', 'Sports', 80, 4.8),
  ('Gaming Mouse', 'RGB gaming mouse with programmable buttons', 39.99, 'https://images.pexels.com/photos/2115257/pexels-photo-2115257.jpeg', 'Electronics', 90, 4.5),
  ('Sunglasses', 'Polarized UV protection sunglasses', 34.99, 'https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg', 'Fashion', 120, 4.3),
  ('Water Bottle', 'Insulated stainless steel water bottle 32oz', 24.99, 'https://images.pexels.com/photos/3682261/pexels-photo-3682261.jpeg', 'Sports', 150, 4.7),
  ('Desk Lamp', 'LED desk lamp with adjustable brightness and color temperature', 44.99, 'https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg', 'Home & Kitchen', 55, 4.4),
  ('Phone Case', 'Shockproof protective phone case with card holder', 19.99, 'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg', 'Accessories', 200, 4.1);

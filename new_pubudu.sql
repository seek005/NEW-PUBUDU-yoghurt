-- ==========================================
-- NEW PUBUDU Yoghurt Delivery Management System
-- Production Ready MySQL Database Schema & Seed Data
-- ==========================================

CREATE DATABASE IF NOT EXISTS new_pubudu_db;
USE new_pubudu_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role ENUM('Admin', 'Manager', 'Cashier', 'Delivery Rider', 'Sales Representative', 'Owner') NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  avatar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Suppliers Table
CREATE TABLE IF NOT EXISTS suppliers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  contact_name VARCHAR(100),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  address TEXT,
  outstanding_balance DECIMAL(12, 2) DEFAULT 0.00
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(50) PRIMARY KEY,
  name_si VARCHAR(150) NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  category ENUM('Yoghurt', 'Curd', 'Flavoured Milk', 'Ice Cream', 'Fresh Milk', 'Butter', 'Cheese', 'Drinks') NOT NULL,
  image_url VARCHAR(255),
  description TEXT,
  cost_price DECIMAL(10, 2) NOT NULL,
  selling_price DECIMAL(10, 2) NOT NULL,
  wholesale_price DECIMAL(10, 2) NOT NULL,
  retail_price DECIMAL(10, 2) NOT NULL,
  barcode VARCHAR(50),
  qr_code VARCHAR(100),
  sku VARCHAR(50) UNIQUE NOT NULL,
  minimum_stock INT DEFAULT 10,
  current_stock INT DEFAULT 0,
  unit VARCHAR(20) DEFAULT 'Cups',
  expiry_date DATE,
  manufacturing_date DATE,
  batch_number VARCHAR(50),
  supplier_id VARCHAR(50),
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE SET NULL
);

-- 4. Vehicles Table
CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(50) PRIMARY KEY,
  vehicle_number VARCHAR(20) UNIQUE NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL,
  insurance_expiry DATE NOT NULL,
  license_expiry DATE NOT NULL,
  last_service_date DATE NOT NULL,
  status ENUM('Active', 'Under Repair', 'Inactive') DEFAULT 'Active'
);

-- 5. Delivery Routes Table
CREATE TABLE IF NOT EXISTS delivery_routes (
  id VARCHAR(50) PRIMARY KEY,
  route_name_si VARCHAR(100) NOT NULL,
  route_name_en VARCHAR(100) NOT NULL,
  driver_id VARCHAR(50),
  vehicle_id VARCHAR(50),
  status ENUM('Pending', 'Active', 'Completed') DEFAULT 'Pending',
  FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL
);

-- 6. Customers Table
CREATE TABLE IF NOT EXISTS customers (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  customer_code VARCHAR(20) UNIQUE NOT NULL,
  mobile VARCHAR(20) NOT NULL,
  whatsapp VARCHAR(20),
  address TEXT NOT NULL,
  google_map_location TEXT,
  credit_limit DECIMAL(10, 2) DEFAULT 0.00,
  outstanding_balance DECIMAL(12, 2) DEFAULT 0.00,
  area VARCHAR(100) NOT NULL,
  route_id VARCHAR(50),
  delivery_day VARCHAR(20) NOT NULL,
  customer_type ENUM('Retail', 'Wholesale', 'Hotel', 'Restaurant', 'Super Market', 'Shop') NOT NULL,
  FOREIGN KEY (route_id) REFERENCES delivery_routes(id) ON DELETE SET NULL
);

-- 7. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(50) PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id VARCHAR(50) NOT NULL,
  order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  delivery_date DATE,
  subtotal DECIMAL(12, 2) NOT NULL,
  discount_type ENUM('Percentage', 'Fixed') DEFAULT 'Fixed',
  discount_value DECIMAL(10, 2) DEFAULT 0.00,
  tax DECIMAL(10, 2) DEFAULT 0.00,
  delivery_charge DECIMAL(10, 2) DEFAULT 0.00,
  total DECIMAL(12, 2) NOT NULL,
  payment_method ENUM('Cash', 'Card', 'Bank Transfer', 'Credit') NOT NULL,
  payment_status ENUM('Paid', 'Unpaid', 'Partially Paid') DEFAULT 'Unpaid',
  status ENUM('Pending', 'Preparing', 'Packed', 'Out for Delivery', 'Delivered', 'Returned', 'Cancelled') DEFAULT 'Pending',
  notes TEXT,
  route_id VARCHAR(50),
  rider_id VARCHAR(50),
  signature_proof TEXT,
  photo_proof TEXT,
  created_by VARCHAR(50) NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT,
  FOREIGN KEY (route_id) REFERENCES delivery_routes(id) ON DELETE SET NULL,
  FOREIGN KEY (rider_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
);

-- 8. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(50) NOT NULL,
  product_id VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  discount DECIMAL(10, 2) DEFAULT 0.00,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- 9. Stock Transactions Table
CREATE TABLE IF NOT EXISTS stock_transactions (
  id VARCHAR(50) PRIMARY KEY,
  product_id VARCHAR(50) NOT NULL,
  type ENUM('Stock In', 'Stock Out', 'Damage', 'Expired', 'Return', 'Adjustment', 'Transfer') NOT NULL,
  quantity INT NOT NULL,
  date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  batch_number VARCHAR(50),
  reason TEXT,
  reference_id VARCHAR(50),
  created_by VARCHAR(50) NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
);

-- 10. Purchase Orders Table
CREATE TABLE IF NOT EXISTS purchase_orders (
  id VARCHAR(50) PRIMARY KEY,
  po_number VARCHAR(50) UNIQUE NOT NULL,
  supplier_id VARCHAR(50) NOT NULL,
  date DATE NOT NULL,
  total DECIMAL(12, 2) NOT NULL,
  status ENUM('Draft', 'Sent', 'Received', 'Cancelled') DEFAULT 'Draft',
  FOREIGN KEY (supplier_id) REFERENCES suppliers(id) ON DELETE RESTRICT
);

-- 11. Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id VARCHAR(50) PRIMARY KEY,
  category ENUM('Fuel', 'Salary', 'Electricity', 'Water', 'Transport', 'Maintenance', 'Office', 'Other') NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT NOT NULL,
  reference_no VARCHAR(50),
  created_by VARCHAR(50) NOT NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
);

-- 12. Employees Table
CREATE TABLE IF NOT EXISTS employees (
  id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50),
  name VARCHAR(100) NOT NULL,
  nic VARCHAR(20) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  designation VARCHAR(50) NOT NULL,
  joined_date DATE NOT NULL,
  salary DECIMAL(10, 2) NOT NULL,
  commission_rate DECIMAL(5, 2) DEFAULT 0.00,
  status ENUM('Active', 'Inactive') DEFAULT 'Active',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 13. Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id VARCHAR(50) PRIMARY KEY,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  user_id VARCHAR(50),
  username VARCHAR(50) NOT NULL,
  action VARCHAR(100) NOT NULL,
  details TEXT NOT NULL,
  ip_address VARCHAR(50)
);

-- ==========================================
-- INITIAL SEED DATA
-- ==========================================

-- Seed Users (Passwords are hashed as 'password123')
INSERT INTO users (id, username, password_hash, name, role, phone, email, status) VALUES
('usr_admin', 'admin', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Admin Pubudu', 'Admin', '0771234567', 'admin@newpubudu.com', 'Active'),
('usr_manager', 'manager', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Nuwan Perera', 'Manager', '0772345678', 'manager@newpubudu.com', 'Active'),
('usr_cashier', 'cashier', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Dilini Silva', 'Cashier', '0773456789', 'cashier@newpubudu.com', 'Active'),
('usr_rider1', 'rider1', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Kasun Fernando', 'Delivery Rider', '0774567890', 'kasun@newpubudu.com', 'Active'),
('usr_rider2', 'rider2', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Sunil Shantha', 'Delivery Rider', '0775678901', 'sunil@newpubudu.com', 'Active'),
('usr_sales', 'sales', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Amila Rajapakse', 'Sales Representative', '0776789012', 'amila@newpubudu.com', 'Active'),
('usr_owner', 'owner', '$2b$10$T1UaN1bXsh/5MebvN3IeIunq.2fK6uD6nFFr5pA4KkI6x58YwN6Z6', 'Mr. Pubudu Karunaratne', 'Owner', '0777890123', 'owner@newpubudu.com', 'Active');

-- Seed Suppliers
INSERT INTO suppliers (id, name, contact_name, phone, email, address, outstanding_balance) VALUES
('sup_milco', 'Milco Private Limited', 'Nimal Jayasinghe', '0112581452', 'info@milco.lk', 'Narahenpita, Colombo 05', 125000.00),
('sup_richlife', 'Richlife Dairies', 'Saman Kumara', '0112456789', 'sales@richlife.lk', 'Pannipitiya, Sri Lanka', 45000.00);

-- Seed Products
INSERT INTO products (id, name_si, name_en, category, cost_price, selling_price, wholesale_price, retail_price, barcode, qr_code, sku, minimum_stock, current_stock, unit, expiry_date, manufacturing_date, batch_number, supplier_id, status) VALUES
('prod_yoghurt_vanilla', 'වැනිලා යෝගට්', 'Vanilla Yoghurt', 'Yoghurt', 45.00, 60.00, 52.00, 60.00, '4796001230010', 'qr_vanilla_yog', 'NP-YOG-01', 100, 2500, 'Cups', '2026-08-15', '2026-07-10', 'B-YOG-88', 'sup_milco', 'Active'),
('prod_yoghurt_mango', 'අඹ යෝගට්', 'Mango Yoghurt', 'Yoghurt', 50.00, 65.00, 57.00, 65.00, '4796001230027', 'qr_mango_yog', 'NP-YOG-02', 50, 1200, 'Cups', '2026-08-15', '2026-07-10', 'B-YOG-89', 'sup_milco', 'Active'),
('prod_curd_pot', 'මුදවපු කිරි හට්ටිය', 'Curd Clay Pot', 'Curd', 280.00, 380.00, 330.00, 380.00, '4796001230034', 'qr_curd_pot', 'NP-CRD-01', 20, 150, 'Cups', '2026-08-30', '2026-07-09', 'B-CRD-12', 'sup_richlife', 'Active'),
('prod_flav_chocolate', 'චොකලට් රස කළ කිරි', 'Chocolate Flavoured Milk', 'Flavoured Milk', 70.00, 90.00, 80.00, 90.00, '4796001230041', 'qr_flav_choc', 'NP-FM-01', 50, 450, 'Cups', '2026-10-10', '2026-07-10', 'B-FM-05', 'sup_milco', 'Active'),
('prod_fresh_milk_1l', 'නැවුම් කිරි ලීටරය', 'Fresh Milk 1L', 'Fresh Milk', 200.00, 260.00, 230.00, 260.00, '4796001230058', 'qr_fresh_1l', 'NP-MILK-01', 30, 200, 'Cups', '2026-07-20', '2026-07-10', 'B-MILK-42', 'sup_richlife', 'Active');

-- Seed Vehicles
INSERT INTO vehicles (id, vehicle_number, vehicle_type, insurance_expiry, license_expiry, last_service_date, status) VALUES
('veh_1', 'WP LH-4521', 'Tata Ace Freezer Truck', '2027-01-15', '2027-01-15', '2026-06-10', 'Active'),
('veh_2', 'WP EP-8895', 'Bajaj RE Three Wheeler', '2026-12-20', '2026-12-20', '2026-07-01', 'Active');

-- Seed Delivery Routes
INSERT INTO delivery_routes (id, route_name_si, route_name_en, driver_id, vehicle_id, status) VALUES
('route_gampaha', 'ගම්පහ - යක්කල', 'Gampaha - Yakkala', 'usr_rider1', 'veh_1', 'Active'),
('route_kadawatha', 'කඩවත - කිරිල්ලවල', 'Kadawatha - Kirillawala', 'usr_rider2', 'veh_2', 'Pending');

-- Seed Customers
INSERT INTO customers (id, name, customer_code, mobile, whatsapp, address, google_map_location, credit_limit, outstanding_balance, area, route_id, delivery_day, customer_type) VALUES
('cust_perera_stores', 'Perera Retailers', 'NP-CUST-101', '0711112222', '0711112222', 'No. 24, Kandy Road, Yakkala', 'https://maps.google.com/?q=7.0911,80.0381', 50000.00, 12500.00, 'Yakkala', 'route_gampaha', 'Monday', 'Shop'),
('cust_royal_hotel', 'Royal Regency Hotel', 'NP-CUST-102', '0713334444', '0713334444', 'No. 112, Colombo Road, Gampaha', 'https://maps.google.com/?q=7.0873,80.0104', 150000.00, 45000.00, 'Gampaha', 'route_gampaha', 'Monday', 'Hotel'),
('cust_nilwala_super', 'Nilwala Supermarket', 'NP-CUST-103', '0715556666', '', 'No. 45, Court Road, Kadawatha', '', 200000.00, 0.00, 'Kadawatha', 'route_kadawatha', 'Tuesday', 'Super Market');

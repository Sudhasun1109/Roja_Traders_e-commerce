
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'whatsapp_ecommerce',
  port: parseInt(process.env.DB_PORT || '3306', 10),

  // Enable SSL for TiDB Cloud
  ssl: process.env.DB_HOST
    ? { minVersion: 'TLSv1.2', rejectUnauthorized: false }
    : undefined,

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  charset: 'utf8mb4'
});

async function initDatabaseSchema() {
  try {
    const connection = await pool.getConnection();
    console.log('🔄 Checking and verifying database schema columns...');

    // 1. Ensure 'role' in 'users'
    try {
      const [userCols] = await connection.query(
        "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'"
      );
      if (userCols.length === 0) {
        console.log("➕ Adding 'role' column to 'users' table...");
        await connection.query("ALTER TABLE users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'customer' AFTER mobile_number");
        console.log("✅ Added 'role' column to 'users'");
      }
    } catch (colErr) {
      console.warn("⚠️ Check/add 'role' in users:", colErr.message);
    }

    // 2. Ensure 'mobile_number' in 'admins'
    try {
      const [adminCols] = await connection.query(
        "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'admins' AND COLUMN_NAME = 'mobile_number'"
      );
      if (adminCols.length === 0) {
        console.log("➕ Adding 'mobile_number' column to 'admins' table...");
        await connection.query("ALTER TABLE admins ADD COLUMN mobile_number VARCHAR(20) DEFAULT NULL AFTER username");
        console.log("✅ Added 'mobile_number' column to 'admins'");
      }
    } catch (colErr) {
      console.warn("⚠️ Check/add 'mobile_number' in admins:", colErr.message);
    }

    // 3. Ensure index on admins (mobile_number)
    try {
      await connection.query("CREATE INDEX idx_admins_mobile ON admins (mobile_number)");
    } catch (idxErr) {
      // index already exists or not supported
    }

    // 4. Default admin mobile fallback if null
    try {
      await connection.query("UPDATE admins SET mobile_number = '+919876543210' WHERE id = 1 AND (mobile_number IS NULL OR mobile_number = '')");
    } catch (upErr) {
      // ignore
    }

    // 5. Ensure offer_banners image_url is LONGTEXT NOT NULL to support high-resolution base64 data URLs & long links
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS offer_banners (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          subtitle VARCHAR(255) NULL,
          badge_text VARCHAR(100) NULL DEFAULT 'SPECIAL OFFER',
          discount_tag VARCHAR(100) NULL,
          image_url LONGTEXT NOT NULL,
          link_url VARCHAR(255) DEFAULT '/products',
          button_text VARCHAR(100) DEFAULT 'Order on WhatsApp',
          display_order INT DEFAULT 0,
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await connection.query("ALTER TABLE offer_banners MODIFY COLUMN image_url LONGTEXT NOT NULL");
      console.log("✅ Verified offer_banners.image_url is LONGTEXT");
    } catch (bannerColErr) {
      console.warn("⚠️ Check/alter offer_banners image_url:", bannerColErr.message);
    }

    // 6. Ensure product_images image_url is LONGTEXT NOT NULL to support high-resolution base64 data URLs & long links
    try {
      await connection.query("ALTER TABLE product_images MODIFY COLUMN image_url LONGTEXT NOT NULL");
      console.log("✅ Verified product_images.image_url is LONGTEXT");
    } catch (prodColErr) {
      console.warn("⚠️ Check/alter product_images image_url:", prodColErr.message);
    }

    // 7. Ensure stock_notifications table exists for out-of-stock "Notify Me" customer requests
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS stock_notifications (
          id INT AUTO_INCREMENT PRIMARY KEY,
          product_id INT NULL,
          product_name VARCHAR(255) NOT NULL,
          customer_name VARCHAR(255) NOT NULL,
          customer_phone VARCHAR(50) NOT NULL,
          customer_email VARCHAR(255) NULL,
          user_id INT NULL,
          notes TEXT NULL,
          status VARCHAR(50) DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_sn_product_id (product_id),
          INDEX idx_sn_status (status),
          INDEX idx_sn_phone (customer_phone)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log("✅ Verified stock_notifications table exists");
    } catch (snErr) {
      console.warn("⚠️ Check/create stock_notifications table:", snErr.message);
    }

    // 8. Ensure customer_feedbacks table exists for footer customer feedback submissions
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS customer_feedbacks (
          id INT AUTO_INCREMENT PRIMARY KEY,
          customer_name VARCHAR(255) NOT NULL,
          customer_phone VARCHAR(50) NULL,
          customer_email VARCHAR(255) NULL,
          rating INT DEFAULT 5,
          feedback_type VARCHAR(100) DEFAULT 'general',
          message TEXT NOT NULL,
          status VARCHAR(50) DEFAULT 'unread',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_cf_status (status),
          INDEX idx_cf_rating (rating)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      console.log("✅ Verified customer_feedbacks table exists");
    } catch (cfErr) {
      console.warn("⚠️ Check/create customer_feedbacks table:", cfErr.message);
    }

    // 9. Ensure 'is_priority' column exists in 'products' table
    try {
      const [prioCols] = await connection.query(
        "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products' AND COLUMN_NAME = 'is_priority'"
      );
      if (prioCols.length === 0) {
        console.log("➕ Adding 'is_priority' column to 'products' table...");
        await connection.query("ALTER TABLE products ADD COLUMN is_priority TINYINT(1) NOT NULL DEFAULT 0 AFTER status");
        console.log("✅ Added 'is_priority' column to 'products'");
      }
    } catch (prioErr) {
      console.warn("⚠️ Check/add 'is_priority' in products:", prioErr.message);
    }

    connection.release();
    console.log('✅ Database schema verified and up to date.');
  } catch (error) {
    console.error('❌ Schema initialization error:', error.message);
  }
}

async function testConnection() {
  try {
    const connection = await pool.getConnection();

    console.log(
      '✅ Connected successfully to MySQL database:',
      process.env.DB_NAME
    );

    connection.release();

    // Run auto-migration check immediately after connecting
    await initDatabaseSchema();
  } catch (error) {
    console.error(
      '❌ Failed to connect to MySQL database:',
      error.message
    );
  }
}

testConnection();

pool.initDatabaseSchema = initDatabaseSchema;
module.exports = pool;

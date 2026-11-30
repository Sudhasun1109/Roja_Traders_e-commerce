const pool = require('../config/db');

async function createBannersTable() {
  const connection = await pool.getConnection();
  try {
    console.log('🚀 Creating offer_banners table...');

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS offer_banners (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        subtitle VARCHAR(255) NULL,
        badge_text VARCHAR(100) NULL DEFAULT 'SPECIAL OFFER',
        discount_tag VARCHAR(100) NULL,
        image_url MEDIUMTEXT NOT NULL,
        link_url VARCHAR(255) DEFAULT '/products',
        button_text VARCHAR(100) DEFAULT 'Order on WhatsApp',
        display_order INT DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Ensure image_url is MEDIUMTEXT
    try {
      await connection.query('ALTER TABLE offer_banners MODIFY image_url MEDIUMTEXT NOT NULL');
    } catch (e) {}

    console.log('✅ offer_banners table verified/created.');
  } catch (error) {
    console.error('❌ Error creating offer_banners table:', error.message);
  } finally {
    connection.release();
    process.exit(0);
  }
}

  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    connection.release();
    pool.end();
  }
}

createBannersTable();

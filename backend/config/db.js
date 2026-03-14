/**
 * MySQL Database Connection Pool
 * Uses mysql2/promise for async/await support
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

let pool = null;

function getPool() {
    if (!pool) {
        try {
            pool = mysql.createPool({
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT || '3306'),
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD || '',
                database: process.env.DB_NAME || 'wealth_calculator',
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0,
                enableKeepAlive: true,
                keepAliveInitialDelay: 0,
            });
            console.log('✅ MySQL connection pool created');
        } catch (err) {
            console.warn('⚠️  MySQL not available — running without database:', err.message);
            pool = null;
        }
    }
    return pool;
}

/**
 * Initialize database tables if they don't exist
 */
async function initDatabase() {
    const db = getPool();
    if (!db) {
        console.warn('⚠️  Skipping database initialization — MySQL not connected');
        return false;
    }

    try {
        await db.query(`
      CREATE TABLE IF NOT EXISTS calculation_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        session_id VARCHAR(64),
        calc_type ENUM('sip', 'topup') NOT NULL,
        monthly_sip DECIMAL(12, 2),
        annual_rate DECIMAL(5, 2),
        years INT,
        topup_rate DECIMAL(5, 2) DEFAULT NULL,
        corpus DECIMAL(15, 2),
        invested DECIMAL(15, 2),
        returns_amount DECIMAL(15, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

        await db.query(`
      CREATE TABLE IF NOT EXISTS calculator_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        setting_key VARCHAR(50) UNIQUE,
        setting_value TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

        console.log('✅ Database tables initialized');
        return true;
    } catch (err) {
        console.warn('⚠️  Database initialization failed:', err.message);
        return false;
    }
}

module.exports = { getPool, initDatabase };

import mysql from 'serverless-mysql';

// Initialize the database connection
const db = mysql({
  config: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: process.env.MYSQL_PORT || '3306',
    database: process.env.MYSQL_DATABASE || 'brand_champions',
    user: process.env.MYSQL_USER || 'brandadmin',
    password: process.env.MYSQL_PASSWORD || 'YourStrongPassword123!',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: true } : false
  }
});

// Helper function to execute SQL queries
export async function query(q, values) {
  try {
    const results = await db.query(q, values);
    await db.end();
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// For testing the connection
export async function testConnection() {
  try {
    const result = await query('SELECT 1 as test');
    return result[0].test === 1;
  } catch (error) {
    console.error('Connection test failed:', error);
    return false;
  }
} 
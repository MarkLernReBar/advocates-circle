/* eslint-disable @typescript-eslint/no-explicit-any */
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Database configuration
const dbConfig = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: parseInt(process.env.MYSQL_PORT || '3306', 10),
  user: process.env.MYSQL_USER || 'brandadmin',
  password: process.env.MYSQL_PASSWORD || 'YourStrongPassword123!',
  database: process.env.MYSQL_DATABASE || 'brand_champions',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

console.log('Database configuration:', {
  host: dbConfig.host,
  port: dbConfig.port,
  user: dbConfig.user,
  database: dbConfig.database
});

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Database connection successful');
    connection.release();
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
};

// Get table schema information to diagnose issues
const getTableSchema = async (tableName: string) => {
  try {
    const [rows] = await pool.query(
      `DESCRIBE ${tableName}`
    );
    console.log(`Schema for table ${tableName}:`, rows);
    return rows;
  } catch (error) {
    console.error(`Error getting schema for table ${tableName}:`, error);
    return null;
  }
};

// Check if a column exists in a table
const columnExists = async (tableName: string, columnName: string): Promise<boolean> => {
  try {
    const [rows] = await pool.query(
      `SHOW COLUMNS FROM ${tableName} LIKE ?`,
      [columnName]
    );
    return Array.isArray(rows) && rows.length > 0;
  } catch (error) {
    console.error(`Error checking if column ${columnName} exists in table ${tableName}:`, error);
    return false;
  }
};

// Execute a query with detailed logging
const executeQuery = async (sql: string, params: any[] = []) => {
  try {
    console.log('Executing SQL:', sql);
    console.log('SQL Parameters:', params);
    const [result] = await pool.query(sql, params);
    console.log('SQL Result:', result);
    return result;
  } catch (error) {
    console.error('SQL Error:', error);
    throw error;
  }
};

export { pool, testConnection, getTableSchema, columnExists, executeQuery }; 
/* eslint-disable @typescript-eslint/no-var-requires */
// Database setup script
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const {
  MYSQL_USER = 'brandadmin',
  MYSQL_PASSWORD = 'YourStrongPassword123!',
  MYSQL_HOST = '127.0.0.1',
  MYSQL_PORT = '3306'
} = process.env;

console.log('Setting up database...');
console.log(`Using MySQL host: ${MYSQL_HOST}, port: ${MYSQL_PORT}`);

// Function to run SQL file
const runSqlFile = (filename) => {
  return new Promise((resolve, reject) => {
    const filePath = path.join(__dirname, filename);
    console.log(`Running SQL file: ${filename}`);
    
    const mysql = spawn('mysql', [
      `-u${MYSQL_USER}`,
      `-p${MYSQL_PASSWORD}`,
      `-h${MYSQL_HOST}`,
      `-P${MYSQL_PORT}`
    ]);
    
    const sqlContent = fs.readFileSync(filePath, 'utf8');
    
    mysql.stdin.write(sqlContent);
    mysql.stdin.end();
    
    let output = '';
    mysql.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    let error = '';
    mysql.stderr.on('data', (data) => {
      error += data.toString();
      // Don't treat warnings as errors
      if (!error.includes('Warning')) {
        console.error(`SQL error: ${error}`);
      }
    });
    
    mysql.on('close', (code) => {
      if (code !== 0) {
        console.error(`Error executing ${filename}:`, error);
        reject(new Error(`SQL execution failed with code ${code}`));
      } else {
        console.log(`Successfully executed ${filename}`);
        resolve(output);
      }
    });
  });
};

// Run all SQL files in sequence
const setupDatabase = async () => {
  try {
    // Create database schema
    await runSqlFile('init.sql');
    
    // Seed users
    await runSqlFile('seed-users.sql');
    
    // Seed challenges
    await runSqlFile('seed-challenges.sql');
    
    console.log('Database setup completed successfully!');
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  }
};

// Run the setup
setupDatabase(); 
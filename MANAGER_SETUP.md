# Advocates Circle - Manager Setup Guide

This document will help you set up and run the Advocates Circle application on your local machine.

## Prerequisites

1. Node.js (v16 or higher)
2. MySQL (v8.0 recommended) or Docker

## Setup Instructions

### Option 1: Using Docker (Recommended)

1. Install Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop/)

2. Open a terminal and navigate to the project directory

3. Start the database using Docker:
   ```
   docker-compose up -d
   ```

4. Install dependencies:
   ```
   npm install
   ```

5. Start the application:
   ```
   npm run dev
   ```

6. Access the application at: http://localhost:5173

### Option 2: Manual Setup

1. Install MySQL on your machine if not already installed

2. Create a MySQL database:
   ```
   mysql -u root -p
   CREATE DATABASE advocacy_circle;
   exit
   ```

3. Deploy the database schema:
   ```
   mysql -u root -p advocacy_circle < database/schema.sql
   ```

4. Install the application dependencies:
   ```
   npm install
   ```

5. Configure environment variables:
   - Create a `.env` file in the `packages/server` directory with:
     ```
     PORT=3001
     NODE_ENV=development
     MYSQL_HOST=localhost
     MYSQL_USER=root
     MYSQL_PASSWORD=your_password
     MYSQL_DATABASE=advocacy_circle
     JWT_SECRET=some_random_string
     ```

6. Start the application:
   ```
   npm run dev
   ```

7. Access the application at: http://localhost:5173

## Using the Application

1. The default admin credentials are:
   - Email: admin@example.com
   - Password: password

2. After logging in, you can:
   - Create invite links for new users
   - Manage advocate challenges
   - View platform analytics

## Troubleshooting

If you encounter any issues:

1. Make sure MySQL is running and accessible
2. Check that all dependencies are installed with `npm install`
3. Verify the environment variables are set correctly
4. Restart the application with `npm run dev`

For additional support, please contact the development team. 
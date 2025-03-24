# Development Setup Guide

## 1. Environment Configuration

### For advocates-circle (Frontend)
Create a `.env` file in the `advocates-circle` directory with:

```
# Azure B2C Configuration
VITE_AZURE_CLIENT_ID=your_client_id
VITE_AZURE_B2C_TENANT=your_tenant_name
VITE_AZURE_B2C_POLICY=B2C_1_sign_up_sign_in

# API Configuration
VITE_API_URL=http://localhost:3001
```

### For packages/server (Backend)
Create a `.env` file in the `packages/server` directory with:

```
# Server Configuration
PORT=3001
NODE_ENV=development

# Development Database Configuration
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=advocates_circle

# JWT Secret (for development auth)
JWT_SECRET=your_jwt_secret_here
```

## 2. Database Setup

1. Make sure you have MySQL installed and running
2. Create a database named `advocates_circle`:
   ```sql
   CREATE DATABASE advocates_circle;
   ```
3. Import the schema (if available)
   ```bash
   mysql -u root -p advocates_circle < db-schema.sql
   ```

## 3. Running the Application

### Start the Server
```bash
cd packages/server
npm install
npm run dev
```

### Start the Client (Frontend)
In a separate terminal:
```bash
cd advocates-circle
npm install
npm run dev
```

## 4. Verify API Connections

1. Check that your API services in `advocates-circle/src/services` are correctly pointing to the server endpoints
2. Make sure the server is accepting requests from the client's origin

## 5. Troubleshooting

- If you encounter CORS issues, check the server configuration
- For authentication problems, verify your Azure B2C settings
- Database connection issues might require checking the MySQL server status and credentials 
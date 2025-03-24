#!/bin/bash

# Local MySQL connection details
MYSQL_HOST="127.0.0.1"
MYSQL_PORT="3306"
MYSQL_USER="brandadmin"
MYSQL_PASSWORD="YourStrongPassword123!"
MYSQL_DATABASE="brand_champions"

echo "Deploying schema to local MySQL database..."
mysql -h $MYSQL_HOST -P $MYSQL_PORT -u $MYSQL_USER -p$MYSQL_PASSWORD $MYSQL_DATABASE < database/schema.sql

echo "Schema deployment complete!" 
-- Fix Admin User Script
USE brand_champions;

-- Delete any existing row in User_Roles for admin user
DELETE FROM User_Roles WHERE userId = 'admin';

-- Check if admin user exists
SET @admin_exists := (SELECT COUNT(*) FROM Users WHERE userId = 'admin');

-- If admin user doesn't exist, create it
SET @sql := IF(@admin_exists = 0, 
  'INSERT INTO Users (userId, email, name, joinDate, totalPoints, pointsAvailable) VALUES (\'admin\', \'admin@example.com\', \'Admin User\', NOW(), 0, 0)',
  'SELECT \'Admin user already exists\''
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add admin role
INSERT INTO User_Roles (userId, role) VALUES ('admin', 'admin');

-- Update any invites with invalid invitedBy to use admin
UPDATE Invites SET invitedBy = 'admin' WHERE invitedBy NOT IN (SELECT userId FROM Users);

-- Add log
SELECT 'Admin user fix completed' as Message; 
-- Create Admin User Script
USE brand_champions;

-- Delete any existing admin user record
DELETE FROM Users WHERE userId = 'admin';

-- Insert the admin user
INSERT INTO Users (
  userId, email, name, joinDate, totalPoints, pointsRedeemed, 
  pointsAvailable, advocacyTier, profilePictureUrl, lastActive, 
  hasCompletedOnboarding
) 
VALUES (
  'admin', 'admin@example.com', 'Admin User', NOW(), 1000, 0, 
  1000, 3, NULL, NOW(), 
  1
);

-- Delete any existing admin role record
DELETE FROM User_Roles WHERE userId = 'admin';

-- Insert admin role
INSERT INTO User_Roles (userId, role) VALUES ('admin', 'admin');

-- Verify admin user exists
SELECT * FROM Users WHERE userId = 'admin';

-- Add log
SELECT 'Admin user created successfully' as Message; 
-- Fix admin user ID script
USE brand_champions;

-- Temporarily disable foreign key checks
SET FOREIGN_KEY_CHECKS = 0;

-- First, create a new admin user with the correct ID
-- This will avoid foreign key issues
INSERT IGNORE INTO Users (
  userId, email, name, joinDate, totalPoints, pointsRedeemed, 
  pointsAvailable, advocacyTier, profilePictureUrl, lastActive, referralCode, hasCompletedOnboarding
) 
SELECT 
  'admin', email, name, joinDate, totalPoints, pointsRedeemed, 
  pointsAvailable, advocacyTier, profilePictureUrl, lastActive, referralCode, hasCompletedOnboarding
FROM Users 
WHERE userId = '91cd725e-068e-11f0-a126-0242ac170002';

-- Update User_Roles
UPDATE User_Roles 
SET userId = 'admin' 
WHERE userId = '91cd725e-068e-11f0-a126-0242ac170002';

-- Update any Invites with invitedBy
UPDATE Invites 
SET invitedBy = 'admin' 
WHERE invitedBy = '91cd725e-068e-11f0-a126-0242ac170002';

-- Update Challenge_Completions (if it contains any rows with the old admin ID)
UPDATE Challenge_Completions 
SET userId = 'admin' 
WHERE userId = '91cd725e-068e-11f0-a126-0242ac170002';

-- Update verifiedBy in Challenge_Completions
UPDATE Challenge_Completions 
SET verifiedBy = 'admin' 
WHERE verifiedBy = '91cd725e-068e-11f0-a126-0242ac170002';

-- Update Activity_Log
UPDATE Activity_Log 
SET userId = 'admin' 
WHERE userId = '91cd725e-068e-11f0-a126-0242ac170002';

-- Delete the old admin user
DELETE FROM Users 
WHERE userId = '91cd725e-068e-11f0-a126-0242ac170002';

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Verify admin user exists
SELECT * FROM Users WHERE userId = 'admin';

-- Add log
SELECT 'Admin user ID fix completed' as Message; 
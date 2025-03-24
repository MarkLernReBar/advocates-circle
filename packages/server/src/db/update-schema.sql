-- Update Schema Script
-- This script adds the hasCompletedOnboarding column to the Users table

USE brand_champions;

-- Check if column exists before adding it
SET @exists := (
  SELECT COUNT(*)
  FROM INFORMATION_SCHEMA.COLUMNS
  WHERE TABLE_SCHEMA = 'brand_champions'
  AND TABLE_NAME = 'Users'
  AND COLUMN_NAME = 'hasCompletedOnboarding'
);

-- Only add the column if it doesn't exist
SET @query := IF(
  @exists = 0,
  'ALTER TABLE Users ADD COLUMN hasCompletedOnboarding BOOLEAN DEFAULT FALSE;',
  'SELECT "Column hasCompletedOnboarding already exists in Users table."'
);

PREPARE stmt FROM @query;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Update existing users to have hasCompletedOnboarding set to false
UPDATE Users SET hasCompletedOnboarding = FALSE WHERE hasCompletedOnboarding IS NULL;

-- Add inviteToken field to Invites table
ALTER TABLE Invites 
ADD COLUMN inviteToken VARCHAR(255) NOT NULL AFTER inviteId,
ADD COLUMN role VARCHAR(50) NOT NULL DEFAULT 'advocate' AFTER accessLevel,
ADD COLUMN expiryDate DATETIME AFTER message;

-- Add unique constraint to inviteToken
ALTER TABLE Invites ADD UNIQUE (inviteToken);

-- Update status field to add 'completed' status
ALTER TABLE Invites MODIFY COLUMN status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired', 'completed')); 
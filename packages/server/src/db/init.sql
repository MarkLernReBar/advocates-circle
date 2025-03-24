-- Drop database if exists and create a new one
DROP DATABASE IF EXISTS brand_champions;
CREATE DATABASE brand_champions;
USE brand_champions;

-- Users table
CREATE TABLE Users (
    userId VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    joinDate DATETIME NOT NULL,
    totalPoints INT DEFAULT 0,
    pointsRedeemed INT DEFAULT 0,
    pointsAvailable INT DEFAULT 0,
    advocacyTier INT DEFAULT 1,
    profilePictureUrl VARCHAR(255),
    lastActive DATETIME,
    referralCode VARCHAR(50),
    referredBy VARCHAR(36),
    FOREIGN KEY (referredBy) REFERENCES Users(userId)
);

-- User_Roles table
CREATE TABLE User_Roles (
    userId VARCHAR(36) NOT NULL,
    role VARCHAR(50) NOT NULL,
    PRIMARY KEY (userId, role),
    FOREIGN KEY (userId) REFERENCES Users(userId)
);

-- Challenges table
CREATE TABLE Challenges (
    challengeId VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    pointsValue INT NOT NULL,
    isFeature BOOLEAN DEFAULT FALSE,
    startDate DATETIME,
    endDate DATETIME,
    maxParticipants INT,
    requiredTier INT,
    completionType VARCHAR(50),
    imageUrl VARCHAR(255),
    extraParams JSON,
    updatedAt DATETIME NULL DEFAULT NULL
);

-- Challenge_Completions table
CREATE TABLE Challenge_Completions (
    completionId VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL,
    challengeId VARCHAR(36) NOT NULL,
    submissionDate DATETIME NOT NULL,
    verificationStatus VARCHAR(50) DEFAULT 'pending',
    verificationDate DATETIME,
    verifiedBy VARCHAR(36),
    proofLink TEXT,
    pointsAwarded INT,
    adminNotes TEXT,
    userFeedback TEXT,
    FOREIGN KEY (userId) REFERENCES Users(userId),
    FOREIGN KEY (challengeId) REFERENCES Challenges(challengeId),
    FOREIGN KEY (verifiedBy) REFERENCES Users(userId)
);

-- Badges table
CREATE TABLE Badges (
    badgeId VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    imageUrl VARCHAR(255),
    requirements JSON,
    tier INT,
    isHidden BOOLEAN DEFAULT FALSE
);

-- User_Badges table
CREATE TABLE User_Badges (
    userBadgeId VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL,
    badgeId VARCHAR(36) NOT NULL,
    earnedDate DATETIME NOT NULL,
    displayOnProfile BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (userId) REFERENCES Users(userId),
    FOREIGN KEY (badgeId) REFERENCES Badges(badgeId)
);

-- Rewards table
CREATE TABLE Rewards (
    rewardId VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    pointsCost INT NOT NULL,
    category VARCHAR(50),
    imageUrl VARCHAR(255),
    quantity INT,
    startDate DATETIME,
    endDate DATETIME,
    requiredTier INT,
    isActive BOOLEAN DEFAULT TRUE,
    redemptionInstructions TEXT
);

-- Reward_Redemptions table
CREATE TABLE Reward_Redemptions (
    redemptionId VARCHAR(36) PRIMARY KEY,
    userId VARCHAR(36) NOT NULL,
    rewardId VARCHAR(36) NOT NULL,
    redemptionDate DATETIME NOT NULL,
    pointsSpent INT NOT NULL,
    status VARCHAR(50),
    fulfillmentDate DATETIME,
    fulfillmentDetails TEXT,
    adminNotes TEXT,
    FOREIGN KEY (userId) REFERENCES Users(userId),
    FOREIGN KEY (rewardId) REFERENCES Rewards(rewardId)
);

-- Activity_Log table
CREATE TABLE Activity_Log (
    activityId VARCHAR(36) PRIMARY KEY,
    timestamp DATETIME NOT NULL,
    userId VARCHAR(36) NOT NULL,
    activityType VARCHAR(50) NOT NULL,
    description TEXT,
    relatedId VARCHAR(36),
    pointsImpact INT DEFAULT 0,
    FOREIGN KEY (userId) REFERENCES Users(userId)
);

-- Tiers table
CREATE TABLE Tiers (
    tierId INT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    minPoints INT NOT NULL,
    benefits JSON,
    badgeImageUrl VARCHAR(255),
    color VARCHAR(50)
);

-- Invites table
CREATE TABLE Invites (
    inviteId VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    invitedBy VARCHAR(36) NOT NULL,
    inviteDate DATETIME NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    accessLevel VARCHAR(50),
    message TEXT,
    FOREIGN KEY (invitedBy) REFERENCES Users(userId)
);

-- System_Config table
CREATE TABLE System_Config (
    settingKey VARCHAR(255) PRIMARY KEY,
    settingValue TEXT,
    description TEXT,
    lastUpdated DATETIME,
    updatedBy VARCHAR(36),
    FOREIGN KEY (updatedBy) REFERENCES Users(userId)
);

-- Insert default admin user for development
INSERT IGNORE INTO Users (userId, email, name, joinDate) 
VALUES ('admin', 'admin@example.com', 'Admin User', NOW());

INSERT IGNORE INTO User_Roles (userId, role)
VALUES ('admin', 'admin'); 
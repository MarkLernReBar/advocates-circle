-- Create main tables for advocacy portal

-- Users table
CREATE TABLE users (
  userId VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  advocacyLevel VARCHAR(50) DEFAULT 'Beginner',
  totalPoints INT DEFAULT 0,
  unlockedRewards INT DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Challenges table
CREATE TABLE challenges (
  challengeId VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  pointsValue INT DEFAULT 0,
  difficulty VARCHAR(50),
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Challenge Submissions table
CREATE TABLE challenge_submissions (
  completionId VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  challengeId VARCHAR(255) NOT NULL,
  proofLink TEXT,
  userFeedback TEXT,
  submissionDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  verificationStatus ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  adminNotes TEXT,
  pointsAwarded INT DEFAULT 0,
  FOREIGN KEY (userId) REFERENCES users(userId),
  FOREIGN KEY (challengeId) REFERENCES challenges(challengeId)
);

-- Rewards table
CREATE TABLE rewards (
  rewardId VARCHAR(255) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  pointsRequired INT NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- User Rewards table (for tracking claimed rewards)
CREATE TABLE user_rewards (
  userRewardId VARCHAR(255) PRIMARY KEY,
  userId VARCHAR(255) NOT NULL,
  rewardId VARCHAR(255) NOT NULL,
  claimedDate DATETIME DEFAULT CURRENT_TIMESTAMP,
  status ENUM('pending', 'fulfilled') DEFAULT 'pending',
  FOREIGN KEY (userId) REFERENCES users(userId),
  FOREIGN KEY (rewardId) REFERENCES rewards(rewardId)
);

-- Sample data for testing
INSERT INTO users (userId, name, email, advocacyLevel, totalPoints, unlockedRewards)
VALUES ('user1', 'Test Advocate', 'test@example.com', 'Beginner', 0, 0);

INSERT INTO challenges (challengeId, title, description, category, pointsValue, difficulty)
VALUES 
('challenge1', 'Social Media Post', 'Share our product on social media', 'Social', 10, 'Easy'),
('challenge2', 'Blog Review', 'Write a blog post reviewing our product', 'Content', 30, 'Medium'),
('challenge3', 'Video Tutorial', 'Create a video tutorial for our product', 'Content', 50, 'Hard');

-- No sample submissions yet 
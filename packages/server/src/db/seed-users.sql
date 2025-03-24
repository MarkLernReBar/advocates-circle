-- Insert test user data
INSERT INTO Users (userId, email, name, joinDate, totalPoints, pointsRedeemed, pointsAvailable, advocacyTier, profilePictureUrl, lastActive, referralCode)
VALUES
(UUID(), 'test@example.com', 'Test User', NOW(), 500, 50, 450, 2, 'https://source.unsplash.com/random/300x300/?profile', NOW(), 'TESTREF123');

-- Insert admin user
INSERT INTO Users (userId, email, name, joinDate, totalPoints, pointsRedeemed, pointsAvailable, advocacyTier, profilePictureUrl, lastActive, referralCode)
VALUES
(UUID(), 'admin@example.com', 'Admin User', NOW(), 1000, 0, 1000, 3, 'https://source.unsplash.com/random/300x300/?admin', NOW(), 'ADMINREF456');

-- Insert user roles
INSERT INTO User_Roles (userId, role)
SELECT userId, 'user' FROM Users WHERE email = 'test@example.com';

INSERT INTO User_Roles (userId, role)
SELECT userId, 'admin' FROM Users WHERE email = 'admin@example.com'; 
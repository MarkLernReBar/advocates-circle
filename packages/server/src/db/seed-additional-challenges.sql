-- Additional Challenge Seed Data
-- This script adds more diverse challenges for comprehensive testing

USE brand_champions;

-- Social Media Challenges
INSERT INTO Challenges (challengeId, title, description, category, pointsValue, isFeature, startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl)
VALUES
(UUID(), 'Twitter Product Review', 'Post a thoughtful review of our product on Twitter. Include specific features you find most valuable.', 'Social', 200, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), NULL, 1, 'link', 'https://source.unsplash.com/random/300x200/?twitter'),
(UUID(), 'LinkedIn Article', 'Write a LinkedIn article about how our solution helped solve a business problem. Include metrics if possible.', 'Content', 300, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 25, 2, 'document', 'https://source.unsplash.com/random/300x200/?linkedin'),
(UUID(), 'Instagram Story Feature', 'Create an Instagram story showcasing our product in action. Be creative and highlight key features.', 'Social', 150, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), NULL, 1, 'image', 'https://source.unsplash.com/random/300x200/?instagram');

-- Community Challenges
INSERT INTO Challenges (challengeId, title, description, category, pointsValue, isFeature, startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl)
VALUES
(UUID(), 'Answer Community Questions', 'Answer at least 5 questions in our community forum. Help other users solve their problems.', 'Community', 175, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 21 DAY), NULL, 1, 'verification', 'https://source.unsplash.com/random/300x200/?community'),
(UUID(), 'Run a User Group Meeting', 'Organize and run a local or virtual user group meeting focused on our product. Submit meeting notes and attendance.', 'Community', 400, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 45 DAY), 10, 3, 'form', 'https://source.unsplash.com/random/300x200/?meeting');

-- Content Creation Challenges
INSERT INTO Challenges (challengeId, title, description, category, pointsValue, isFeature, startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl)
VALUES
(UUID(), 'Product Integration Guide', 'Create a detailed guide showing how to integrate our product with another popular tool or service.', 'Content', 350, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 15, 2, 'document', 'https://source.unsplash.com/random/300x200/?guide'),
(UUID(), 'Feature Highlight Video', 'Create a short 2-3 minute video highlighting a specific feature of our product and how it adds value.', 'Video', 300, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 21 DAY), 20, 2, 'video', 'https://source.unsplash.com/random/300x200/?video'),
(UUID(), 'Product Case Study', 'Write a detailed case study about how you implemented our product and the results achieved.', 'Content', 400, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 60 DAY), 10, 3, 'document', 'https://source.unsplash.com/random/300x200/?casestudy');

-- Feedback Challenges
INSERT INTO Challenges (challengeId, title, description, category, pointsValue, isFeature, startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl)
VALUES
(UUID(), 'Beta Feature Feedback', 'Test our new beta feature and provide detailed feedback on your experience and suggestions for improvement.', 'Feedback', 250, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 14 DAY), 50, 2, 'form', 'https://source.unsplash.com/random/300x200/?beta'),
(UUID(), 'Competitive Analysis', 'Create a comparison of our product vs a competitor. Highlight strengths and areas for improvement.', 'Feedback', 350, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), 15, 3, 'document', 'https://source.unsplash.com/random/300x200/?analysis');

-- Quick and Easy Challenges (Tier 1)
INSERT INTO Challenges (challengeId, title, description, category, pointsValue, isFeature, startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl)
VALUES
(UUID(), 'Product Poll Participation', 'Complete a quick 5-question poll about your experience with our latest feature release.', 'Feedback', 50, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), NULL, 1, 'form', 'https://source.unsplash.com/random/300x200/?poll'),
(UUID(), 'Share Our Newsletter', 'Share our monthly newsletter on your social media platforms with a brief comment about what you found interesting.', 'Social', 75, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 10 DAY), NULL, 1, 'link', 'https://source.unsplash.com/random/300x200/?newsletter'),
(UUID(), 'Add Product Badge to Profile', 'Add our official product user badge to your professional profile or website.', 'Branding', 50, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY), NULL, 1, 'link', 'https://source.unsplash.com/random/300x200/?badge');

-- High-Value Expert Challenges (Tier 3)
INSERT INTO Challenges (challengeId, title, description, category, pointsValue, isFeature, startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl)
VALUES
(UUID(), 'Conference Speaking Engagement', 'Present a session about our product at an industry conference or large meetup. Submit presentation materials and photos.', 'Event', 500, TRUE, NOW(), DATE_ADD(NOW(), INTERVAL 90 DAY), 5, 3, 'document', 'https://source.unsplash.com/random/300x200/?conference'),
(UUID(), 'Product Implementation Webinar', 'Host a webinar showing an advanced implementation of our product in a real-world scenario.', 'Event', 450, FALSE, NOW(), DATE_ADD(NOW(), INTERVAL 45 DAY), 10, 3, 'video', 'https://source.unsplash.com/random/300x200/?webinar'); 
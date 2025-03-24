/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-console */
/* eslint-disable @typescript-eslint/no-explicit-any */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, testConnection, columnExists, executeQuery, getTableSchema } from './db/database';
import crypto from 'crypto';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { RowDataPacket, OkPacket, ResultSetHeader } from 'mysql2/promise';

// Define interfaces for database models
interface UserRow extends RowDataPacket {
  userId: string;
  name: string;
  email: string;
  pointsAvailable: number;
  advocacyTier: number;
  profilePictureUrl: string | null;
  hasCompletedOnboarding?: number; // 1 for true, 0 for false
  role?: string; // When joined with User_Roles
}

interface ChallengeRow extends RowDataPacket {
  challengeId: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category: string;
  pointsValue: number;
  isFeature: boolean;
  startDate: string;
  endDate: string;
  maxParticipants: number | null;
  requiredTier: number;
  completionType: string;
  extraParams: string; // JSON string in the database
  completionsCount?: number;
}

interface CompletionRow extends RowDataPacket {
  completionId: string;
  userId: string;
  challengeId: string;
  submissionDate: Date;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  verificationDate?: Date;
  verifiedBy?: string;
  proofLink: string;
  pointsAwarded: number;
  adminNotes?: string;
  userFeedback?: string;
}

// Type for the parsed challenge with extraParams as an object
interface ParsedChallenge extends Omit<ChallengeRow, 'extraParams'> {
  extraParams: Record<string, unknown>;
}

interface CompletionCountRow extends RowDataPacket {
  count: number;
}

interface InviteRow extends RowDataPacket {
  inviteId: string;
  inviteToken: string;
  email: string;
  invitedBy: string;
  inviteDate: string;
  status: string;
  accessLevel: string;
  role: string;
  message: string;
  expiryDate: string | null;
}

interface ChallengeCompletionRow extends RowDataPacket {
  completionId: string;
  userId: string;
  challengeId: string;
  submissionDate: string;
  verificationStatus: string;
  verificationDate?: string;
  verifiedBy?: string;
  proofLink: string;
  pointsAwarded?: number;
  adminNotes?: string;
  userFeedback?: string;
  challengeTitle?: string;
  challengeDescription?: string;
  challengeImage?: string;
  pointsValue?: number;
  category?: string;
  userName?: string;
  userEmail?: string;
}

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Check database connection
(async () => {
  await testConnection();
  
  // Check Users table schema
  const usersSchema = await executeQuery('DESCRIBE Users');
  console.log('Users table schema:', usersSchema);
  
  // Ensure admin user exists
  await ensureAdminUserExists();
})();

// Ensure admin user exists
async function ensureAdminUserExists() {
  try {
    // Check if admin user exists by ID
    const [adminsById] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', ['admin']);
    
    // Check if admin user exists by email
    const [adminsByEmail] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE email = ?', ['admin@example.com']);
    
    if (Array.isArray(adminsById) && adminsById.length === 0) {
      if (Array.isArray(adminsByEmail) && adminsByEmail.length > 0) {
        // We have a user with admin email but not with admin ID
        // Instead of trying to update the user ID (which causes foreign key constraint issues),
        // we'll use a simpler approach - delete any existing admin by ID and 
        // create a new admin user with the correct ID
        console.log('Found user with admin email but not admin ID. Creating proper admin user...');
        
        // Create admin user if not exists
        await pool.query(
          `INSERT IGNORE INTO Users (userId, email, name, joinDate, totalPoints, pointsAvailable) 
           VALUES (?, ?, ?, NOW(), 0, 0)`,
          ['admin', 'admin@example.com', 'Admin User']
        );
        
        console.log('Admin user created successfully');
      } else {
        // Create admin user if not exists
        console.log('Creating default admin user...');
        await pool.query(
          `INSERT INTO Users (userId, email, name, joinDate, totalPoints, pointsAvailable) 
           VALUES (?, ?, ?, NOW(), 0, 0)`,
          ['admin', 'admin@example.com', 'Admin User']
        );
        
        console.log('Admin user created successfully');
      }
      
      // Ensure admin role exists for this user
      const [adminRoles] = await pool.query(
        `SELECT * FROM User_Roles WHERE userId = ? AND role = ?`,
        ['admin', 'admin']
      );
      
      if (Array.isArray(adminRoles) && adminRoles.length === 0) {
        await pool.query(
          `INSERT IGNORE INTO User_Roles (userId, role) VALUES (?, ?)`,
          ['admin', 'admin']
        );
        console.log('Admin role assigned successfully');
      }
    } else {
      console.log('Admin user already exists');
    }
    
    // Update any invites with invalid invitedBy to use admin
    await pool.query(
      `UPDATE Invites SET invitedBy = 'admin' WHERE invitedBy NOT IN (SELECT userId FROM Users)`
    );
  } catch (error) {
    console.error('Error ensuring admin user exists:', error);
  }
}

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// API Routes
// Get all challenges
app.get('/challenges', async (req, res) => {
  try {
    // Get challenges with completion counts
    const [rows] = await pool.query<ChallengeRow[]>(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM Challenge_Completions cc WHERE cc.challengeId = c.challengeId) AS completionsCount
      FROM Challenges c
      ORDER BY c.startDate DESC
    `);
    
    // Transform rows to parse extraParams
    const challenges = rows.map(transformChallengeRow);
    
    res.json(challenges);
  } catch (error) {
    console.error('Error fetching challenges:', error);
    res.status(500).json({ error: 'Failed to fetch challenges' });
  }
});

// Get featured challenges
app.get('/challenges/featured', async (req, res) => {
  try {
    const [rows] = await pool.query<ChallengeRow[]>(`
      SELECT * FROM Challenges 
      WHERE isFeature = 1
      ORDER BY startDate DESC
    `);
    
    // Transform rows to parse extraParams
    const challenges = rows.map(transformChallengeRow);
    
    res.json(challenges);
  } catch (error) {
    console.error('Error fetching featured challenges:', error);
    res.status(500).json({ error: 'Failed to fetch featured challenges' });
  }
});

// Get a specific challenge
app.get('/challenges/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query<ChallengeRow[]>(
      'SELECT * FROM Challenges WHERE challengeId = ?',
      [id]
    );
    
    if (Array.isArray(rows) && rows.length > 0) {
      const challenge = transformChallengeRow(rows[0]);
      res.json(challenge);
    } else {
      res.status(404).json({ error: 'Challenge not found' });
    }
  } catch (error) {
    console.error('Error fetching challenge:', error);
    res.status(500).json({ error: 'Failed to fetch challenge' });
  }
});

// Create a new challenge
app.post('/challenges', async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      pointsValue,
      isFeature,
      startDate,
      endDate,
      maxParticipants,
      requiredTier,
      completionType,
      imageUrl,
      extraParams
    } = req.body;
    
    // Generate a unique ID
    const challengeId = crypto.randomUUID();
    
    // Ensure extraParams is properly serialized
    const serializedExtraParams = typeof extraParams === 'object' 
      ? JSON.stringify(extraParams) 
      : JSON.stringify({});
    
    await pool.query<ResultSetHeader>(
      `INSERT INTO Challenges (
        challengeId, title, description, category, pointsValue, isFeature,
        startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl, extraParams
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        challengeId, title, description, category, pointsValue, isFeature ? 1 : 0,
        startDate, endDate, maxParticipants, requiredTier, completionType, imageUrl,
        serializedExtraParams
      ]
    );
    
    // Get the newly created challenge
    const [rows] = await pool.query<ChallengeRow[]>('SELECT * FROM Challenges WHERE challengeId = ?', [challengeId]);
    
    if (Array.isArray(rows) && rows.length > 0) {
      const challenge = transformChallengeRow(rows[0]);
      res.status(201).json(challenge);
    } else {
      res.status(500).json({ error: 'Failed to retrieve created challenge' });
    }
  } catch (error) {
    console.error('Error creating challenge:', error);
    res.status(500).json({ 
      error: 'Failed to create challenge',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Update an existing challenge
app.put('/challenges/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    // Check if the challenge exists
    const [checkRows] = await pool.query<ChallengeRow[]>('SELECT * FROM Challenges WHERE challengeId = ?', [id]);
    
    if (!Array.isArray(checkRows) || checkRows.length === 0) {
      return res.status(404).json({ error: 'Challenge not found' });
    }
    
    // Handle extraParams separately to ensure it's properly serialized
    let extraParamsJson: string | null = null;
    if (updateData.extraParams) {
      extraParamsJson = JSON.stringify(updateData.extraParams);
      // Remove it from updateData as we'll handle it separately
      delete updateData.extraParams;
    }
    
    // Build the update query
    const allowedFields = [
      'title', 'description', 'category', 'pointsValue', 'isFeature',
      'startDate', 'endDate', 'maxParticipants', 'requiredTier', 'completionType', 'imageUrl'
    ];
    const updateFields = [];
    const updateValues = [];
    
    // Add regular fields
    for (const field in updateData) {
      if (allowedFields.includes(field)) {
        updateFields.push(`${field} = ?`);
        updateValues.push(updateData[field]);
      }
    }
    
    // Add extraParams if it was provided
    if (extraParamsJson !== null) {
      updateFields.push('extraParams = ?');
      updateValues.push(extraParamsJson);
    }
    
    // Add updatedAt if the column exists
    const hasUpdatedAt = await columnExists('Challenges', 'updatedAt');
    if (hasUpdatedAt) {
      updateFields.push('updatedAt = CURRENT_TIMESTAMP');
    }
    
    // Add challenge ID as the last parameter
    updateValues.push(id);
    
    // Debug the SQL query we're about to execute
    const sqlQuery = `UPDATE Challenges SET ${updateFields.join(', ')} WHERE challengeId = ?`;
    console.log('Update Query:', sqlQuery);
    console.log('Update Values:', updateValues);
    
    // Execute the update
    await pool.query(sqlQuery, updateValues);
    
    // Get and return the updated challenge
    const [rows] = await pool.query<ChallengeRow[]>('SELECT * FROM Challenges WHERE challengeId = ?', [id]);
    
    if (Array.isArray(rows) && rows.length > 0) {
      const challenge = transformChallengeRow(rows[0]);
      res.json(challenge);
    } else {
      res.status(500).json({ error: 'Failed to retrieve updated challenge' });
    }
  } catch (error) {
    console.error('Error updating challenge:', error);
    res.status(500).json({ 
      error: 'Failed to update challenge', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
});

// Delete a challenge
app.delete('/challenges/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // First check if the challenge exists
    const [checkRows] = await pool.query<ChallengeRow[]>('SELECT * FROM Challenges WHERE challengeId = ?', [id]);
    if (!Array.isArray(checkRows) || checkRows.length === 0) {
      return res.status(404).json({ error: 'Challenge not found' });
    }
    
    // Check if there are any completions for this challenge
    const [completions] = await pool.query<RowDataPacket[]>(
      'SELECT completionId FROM Challenge_Completions WHERE challengeId = ? LIMIT 1',
      [id]
    );
    
    if (Array.isArray(completions) && completions.length > 0) {
      // Option 1: Return a meaningful error that the challenge has completions
      return res.status(400).json({
        error: 'Cannot delete challenge because it has completions. Delete the completions first or archive the challenge instead.',
      });
      
      // Option 2 (alternative approach): Delete completions first, then delete the challenge
      // Uncomment below and comment out the return statement above if you want to delete both
      /*
      await pool.query('DELETE FROM Challenge_Completions WHERE challengeId = ?', [id]);
      console.log(`Deleted ${completions.length} completions for challenge ${id}`);
      */
    }
    
    // Delete the challenge
    await pool.query('DELETE FROM Challenges WHERE challengeId = ?', [id]);
    
    res.json({ message: 'Challenge deleted successfully' });
  } catch (error) {
    console.error('Error deleting challenge:', error);
    res.status(500).json({ error: 'Failed to delete challenge', details: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// User login (simplified for testing)
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    // For testing, any valid email format will work with password "password"
    if (email && email.includes('@') && password === 'password') {
      const [rows] = await pool.query<UserRow[]>(
        'SELECT u.*, r.role FROM Users u JOIN User_Roles r ON u.userId = r.userId WHERE u.email = ?',
        [email]
      );
      
      if (Array.isArray(rows) && rows.length > 0) {
        const user = rows[0];
        res.json({
          userId: user.userId,
          email: user.email,
          name: user.name,
          role: user.role,
          token: 'test-token-' + Date.now() // Simple token for testing
        });
      } else {
        // For testing - create a dummy user response if not found
        res.json({
          userId: 'test-user-id',
          email: email,
          name: 'Test User',
          role: 'user',
          token: 'test-token-' + Date.now()
        });
      }
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// User registration endpoint
app.post('/auth/register', async (req, res) => {
  const { username, email, password } = req.body;
  
  try {
    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    
    if (!email.includes('@')) {
      return res.status(400).json({ error: 'Invalid email format' });
    }
    
    // Check if user already exists
    const [existingUsers] = await pool.query<UserRow[]>(
      'SELECT * FROM Users WHERE email = ?',
      [email]
    );
    
    if (Array.isArray(existingUsers) && existingUsers.length > 0) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    
    // Generate a user ID (in production, would use a more secure method)
    const userId = `user-${Date.now()}`;
    
    // Insert the new user
    await pool.query(
      'INSERT INTO Users (userId, email, name, joinDate, hasCompletedOnboarding) VALUES (?, ?, ?, NOW(), FALSE)',
      [userId, email, username]
    );
    
    // Assign default role (advocate)
    await pool.query(
      'INSERT INTO User_Roles (userId, role) VALUES (?, ?)',
      [userId, 'advocate']
    );
    
    // Return user data with token
    res.status(201).json({
      token: 'test-token-' + Date.now(),
      user: {
        userId,
        email,
        name: username,
        role: 'advocate'
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Invite management endpoints
// Create a new invite (admin only)
app.post('/invites', async (req, res) => {
  try {
    const { email, role, message, accessLevel } = req.body;
    let invitedBy = req.body.invitedBy || 'admin'; // In production, get from authenticated user

    // Validate input
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' });
    }

    // Check if user with email already exists
    const [existingUsers] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE email = ?', [email]);
    if (Array.isArray(existingUsers) && existingUsers.length > 0) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    // Check if an active invite already exists for this email
    const [existingInvites] = await pool.query<InviteRow[]>(
      'SELECT * FROM Invites WHERE email = ? AND status = "pending"',
      [email]
    );
    if (Array.isArray(existingInvites) && existingInvites.length > 0) {
      return res.status(409).json({ error: 'An active invite already exists for this email' });
    }

    // Make sure admin user exists (simplified approach)
    const [admins] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', ['admin']);
    if (Array.isArray(admins) && admins.length === 0) {
      // Create admin user as it doesn't exist
      await pool.query(
        `INSERT IGNORE INTO Users (userId, email, name, joinDate, totalPoints, pointsAvailable) 
         VALUES (?, ?, ?, NOW(), 0, 0)`,
        ['admin', 'admin@example.com', 'Admin User']
      );
      
      // Add admin role
      await pool.query(
        `INSERT IGNORE INTO User_Roles (userId, role) VALUES (?, ?)`,
        ['admin', 'admin']
      );
    }
    
    // Force invitedBy to be 'admin' to avoid foreign key issues
    invitedBy = 'admin';

    // Generate unique IDs and token
    const inviteId = crypto.randomUUID();
    const inviteToken = crypto.randomBytes(32).toString('hex');
    
    // Set expiry date to 7 days from now
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7);

    // Insert the invite
    await pool.query(
      `INSERT INTO Invites (
        inviteId, inviteToken, email, invitedBy, inviteDate, status, accessLevel, role, message, expiryDate
      ) VALUES (?, ?, ?, ?, NOW(), "pending", ?, ?, ?, ?)`,
      [inviteId, inviteToken, email, invitedBy, accessLevel || 'regular', role || 'advocate', message || '', expiryDate]
    );

    // Get the created invite
    const [invites] = await pool.query<InviteRow[]>('SELECT * FROM Invites WHERE inviteId = ?', [inviteId]);
    
    res.status(201).json({
      invite: invites[0],
      inviteLink: `${process.env.CLIENT_URL || 'http://localhost:5173'}/register?token=${inviteToken}`
    });
  } catch (error) {
    console.error('Error creating invite:', error);
    res.status(500).json({ error: 'Failed to create invite' });
  }
});

// Get all invites (admin only)
app.get('/invites', async (req, res) => {
  try {
    const [invites] = await pool.query<InviteRow[]>('SELECT * FROM Invites ORDER BY inviteDate DESC');
    res.json(invites);
  } catch (error) {
    console.error('Error fetching invites:', error);
    res.status(500).json({ error: 'Failed to fetch invites' });
  }
});

// Get current user's challenge submissions
app.get('/submissions/my', async (req, res) => {
  try {
    // In a production app, get userId from authenticated session
    // For testing, we'll use a token parameter or default test user
    const userId = req.query.userId || req.headers.authorization?.split(' ')[1] || 'test-user-1742765241517';
    
    console.log(`Fetching submissions for user ID: ${userId}`);
    
    // Get the user's submissions with challenge details
    const [rows] = await pool.query<ChallengeCompletionRow[]>(`
      SELECT cc.*, c.title as challengeTitle, c.description as challengeDescription, 
             c.imageUrl as challengeImage, c.pointsValue, c.category
      FROM Challenge_Completions cc
      LEFT JOIN Challenges c ON cc.challengeId = c.challengeId
      WHERE cc.userId = ?
      ORDER BY cc.submissionDate DESC
    `, [userId]);
    
    // Log the results
    console.log(`Found ${Array.isArray(rows) ? rows.length : 0} submissions for user ${userId}`);
    
    // If no submissions found, return empty array (not an error)
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.json([]);
    }
    
    // Transform rows to include challenge info
    const submissions = rows.map(row => ({
      completionId: row.completionId,
      userId: row.userId,
      challengeId: row.challengeId,
      submissionDate: row.submissionDate,
      verificationStatus: row.verificationStatus,
      verificationDate: row.verificationDate,
      verifiedBy: row.verifiedBy,
      proofLink: row.proofLink,
      pointsAwarded: row.pointsAwarded,
      adminNotes: row.adminNotes,
      userFeedback: row.userFeedback,
      challenge: {
        challengeId: row.challengeId,
        title: row.challengeTitle,
        description: row.challengeDescription,
        imageUrl: row.challengeImage,
        pointsValue: row.pointsValue,
        category: row.category
      }
    }));
    
    res.json(submissions);
  } catch (error) {
    console.error('Error fetching user submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// Get pending submissions (admin only)
app.get('/submissions/pending', async (req, res) => {
  try {
    // Get all pending submissions with user and challenge details
    const [rows] = await pool.query<ChallengeCompletionRow[]>(`
      SELECT cc.*, u.name as userName, u.email as userEmail, 
             c.title as challengeTitle, c.description as challengeDescription,
             c.imageUrl as challengeImage, c.pointsValue, c.category
      FROM Challenge_Completions cc
      JOIN Users u ON cc.userId = u.userId
      JOIN Challenges c ON cc.challengeId = c.challengeId
      WHERE cc.verificationStatus = 'pending'
      ORDER BY cc.submissionDate ASC
    `);
    
    // If no pending submissions, return empty array
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.json([]);
    }
    
    // Transform rows to include user and challenge info
    const submissions = rows.map(row => ({
      completionId: row.completionId,
      userId: row.userId,
      challengeId: row.challengeId,
      submissionDate: row.submissionDate,
      verificationStatus: row.verificationStatus,
      proofLink: row.proofLink,
      userFeedback: row.userFeedback,
      user: {
        name: row.userName,
        email: row.userEmail
      },
      challenge: {
        challengeId: row.challengeId,
        title: row.challengeTitle,
        description: row.challengeDescription,
        imageUrl: row.challengeImage,
        pointsValue: row.pointsValue,
        category: row.category
      }
    }));
    
    res.json(submissions);
  } catch (error) {
    console.error('Error fetching pending submissions:', error);
    res.status(500).json({ error: 'Failed to fetch pending submissions' });
  }
});

// Verify invite token
app.get('/invites/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    // Find the invite by token
    const [invites] = await pool.query<InviteRow[]>(
      'SELECT * FROM Invites WHERE inviteToken = ? AND status = "pending"',
      [token]
    );
    
    if (!Array.isArray(invites) || invites.length === 0) {
      return res.status(404).json({ valid: false, error: 'Invalid or expired invite token' });
    }
    
    const invite = invites[0];
    
    // Check if invite has expired
    if (invite.expiryDate && new Date(invite.expiryDate) < new Date()) {
      // Update invite status to expired
      await pool.query('UPDATE Invites SET status = "expired" WHERE inviteId = ?', [invite.inviteId]);
      return res.status(400).json({ valid: false, error: 'Invite has expired' });
    }
    
    // Return invite information (without the token for security)
    res.json({
      valid: true,
      invite: {
        email: invite.email,
        role: invite.role,
        inviteDate: invite.inviteDate,
        accessLevel: invite.accessLevel,
        message: invite.message
      }
    });
  } catch (error) {
    console.error('Error verifying invite:', error);
    res.status(500).json({ valid: false, error: 'Failed to verify invite' });
  }
});

// Register with invite token
app.post('/auth/register-with-invite', async (req, res) => {
  try {
    const { username, email, password, token } = req.body;
    
    // Validate input
    if (!username || !email || !password || !token) {
      return res.status(400).json({ error: 'Username, email, password, and token are required' });
    }
    
    // Find the invite
    const [invites] = await pool.query<InviteRow[]>(
      'SELECT * FROM Invites WHERE inviteToken = ? AND status = "pending"',
      [token]
    );
    
    if (!Array.isArray(invites) || invites.length === 0) {
      return res.status(404).json({ error: 'Invalid or expired invite token' });
    }
    
    const invite = invites[0];
    
    // Verify email matches invite email
    if (email.toLowerCase() !== invite.email.toLowerCase()) {
      return res.status(400).json({ error: 'Email does not match the invited email' });
    }
    
    // Check if invite has expired
    if (invite.expiryDate && new Date(invite.expiryDate) < new Date()) {
      // Update invite status to expired
      await pool.query('UPDATE Invites SET status = "expired" WHERE inviteId = ?', [invite.inviteId]);
      return res.status(400).json({ error: 'Invite has expired' });
    }
    
    // Check if user already exists
    const [existingUsers] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE email = ?', [email]);
    if (Array.isArray(existingUsers) && existingUsers.length > 0) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    
    // Create the user
    const userId = crypto.randomUUID();
    
    // Insert the new user
    await pool.query(
      'INSERT INTO Users (userId, email, name, joinDate, hasCompletedOnboarding) VALUES (?, ?, ?, NOW(), FALSE)',
      [userId, email, username]
    );
    
    // Assign the role from the invite
    await pool.query(
      'INSERT INTO User_Roles (userId, role) VALUES (?, ?)',
      [userId, invite.role]
    );
    
    // Update invite status to completed
    await pool.query('UPDATE Invites SET status = "completed" WHERE inviteId = ?', [invite.inviteId]);
    
    // Return user data with token
    res.status(201).json({
      token: 'test-token-' + Date.now(),
      user: {
        userId,
        email,
        name: username,
        role: invite.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Get invite statistics (admin only)
app.get('/invites/stats', async (req, res) => {
  try {
    // Get counts of invites by status
    const [statusCounts] = await pool.query<RowDataPacket[]>(
      'SELECT status, COUNT(*) as count FROM Invites GROUP BY status'
    );
    
    // Convert to a more usable format
    const stats = {
      total: 0,
      pending: 0,
      accepted: 0,
      completed: 0,
      declined: 0,
      expired: 0
    };
    
    if (Array.isArray(statusCounts)) {
      statusCounts.forEach(row => {
        const status = row.status as keyof typeof stats;
        stats[status] = row.count;
        stats.total += row.count;
      });
    }
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching invite stats:', error);
    res.status(500).json({ error: 'Failed to fetch invite statistics' });
  }
});

// Get user profile
app.get('/users/profile', async (req, res) => {
  try {
    // Get userId from query params, auth token or headers
    let userId = req.query.userId as string || '';
    
    // If no userId in query params, try to get from Authorization header
    if (!userId && req.headers.authorization) {
      const authToken = req.headers.authorization.split(' ')[1];
      
      // Special handling for test tokens
      if (authToken && authToken.startsWith('test-token-')) {
        // Extract userId from the token or use a default test user
        userId = req.headers['x-user-id'] as string || 'test-user';
      }
    }
    
    // If no userId found in headers either, get the first user (for testing)
    const query = userId 
      ? 'SELECT * FROM Users WHERE userId = ?' 
      : 'SELECT * FROM Users LIMIT 1';
    
    const params = userId ? [userId] : [];
    
    const [rows] = await pool.query<UserRow[]>(query, params);
    
    if (Array.isArray(rows) && rows.length > 0) {
      const user = rows[0];
      
      // Get user's completed challenges count
      const [completions] = await pool.query<CompletionCountRow[]>(
        'SELECT COUNT(*) as count FROM Challenge_Completions WHERE userId = ?',
        [user.userId]
      );
      
      res.json({
        userId: user.userId,
        name: user.name,
        email: user.email,
        points: user.pointsAvailable,
        completedChallenges: completions[0]?.count || 0,
        tier: user.advocacyTier,
        profilePictureUrl: user.profilePictureUrl,
        hasCompletedOnboarding: Boolean(user.hasCompletedOnboarding)
      });
    } else {
      // For testing purposes, return a default profile
      if (userId && userId.includes('test')) {
        res.json({
          userId: userId,
          name: "Test User",
          email: "test@example.com",
          points: 0,
          completedChallenges: 0,
          tier: 1,
          profilePictureUrl: null,
          hasCompletedOnboarding: false
        });
      } else {
        res.status(404).json({ error: 'User not found' });
      }
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// Get advocate profile data
app.get('/users/:userId/advocate-profile', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get the user data
    const [userRows] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
    
    if (Array.isArray(userRows) && userRows.length > 0) {
      const user = userRows[0];
      
      // Get total points earned (current + spent)
      const [pointsQuery] = await pool.query<RowDataPacket[]>(
        'SELECT SUM(pointsAwarded) as totalEarned FROM Challenge_Completions WHERE userId = ? AND verificationStatus = "approved"',
        [userId]
      );
      
      const totalPointsEarned = pointsQuery[0]?.totalEarned || 0;
      
      // Get unlocked rewards count
      const [rewardsQuery] = await pool.query<RowDataPacket[]>(
        'SELECT COUNT(*) as count FROM Reward_Redemptions WHERE userId = ?',
        [userId]
      );
      
      const unlockedRewards = rewardsQuery[0]?.count || 0;
      
      // Determine advocacy level based on tier
      let advocacyLevel = 'Bronze';
      if (user.advocacyTier >= 3) {
        advocacyLevel = 'Gold';
      } else if (user.advocacyTier >= 2) {
        advocacyLevel = 'Silver';
      }
      
      res.json({
        userId: user.userId,
        name: user.name,
        email: user.email,
        advocacyLevel,
        totalPoints: totalPointsEarned,
        unlockedRewards,
        profileImage: user.profilePictureUrl
      });
    } else {
      // For testing, return default profile if user not found
      // In production, this would return a 404
      console.log(`User with ID ${userId} not found, returning default profile for testing`);
      
      res.json({
        userId: userId,
        name: "New Advocate",
        email: "advocate@example.com",
        advocacyLevel: "Bronze",
        totalPoints: 0,
        unlockedRewards: 0,
        profileImage: null
      });
    }
  } catch (error) {
    console.error('Error fetching advocate profile:', error);
    res.status(500).json({ error: 'Failed to fetch advocate profile' });
  }
});

// Check onboarding status
app.get('/users/:userId/onboarding-status', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get the user data
    const [userRows] = await pool.query<UserRow[]>('SELECT hasCompletedOnboarding FROM Users WHERE userId = ?', [userId]);
    
    if (Array.isArray(userRows) && userRows.length > 0) {
      // Convert from tinyint to boolean (1 -> true, 0 -> false)
      const hasCompletedOnboarding = Boolean(userRows[0].hasCompletedOnboarding);
      res.json({ hasCompletedOnboarding });
    } else {
      // If user not found, assume onboarding is needed
      console.log(`User with ID ${userId} not found, returning default onboarding status`);
      res.json({ hasCompletedOnboarding: false });
    }
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    res.status(500).json({ error: 'Failed to check onboarding status' });
  }
});

// Update onboarding status
app.post('/users/:userId/complete-onboarding', async (req, res) => {
  try {
    const { userId } = req.params;
    const profileData = req.body;
    
    console.log('Completing onboarding for user:', userId);
    console.log('Profile data:', profileData);
    
    // Check if user exists by ID
    const [userRows] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
    
    if (Array.isArray(userRows) && userRows.length > 0) {
      console.log('Existing user found, updating onboarding status');
      
      // Always update hasCompletedOnboarding status
      await pool.query(
        'UPDATE Users SET hasCompletedOnboarding = TRUE WHERE userId = ?',
        [userId]
      );
      
      // Build update query for fields that exist in the table
      const updates = [];
      const params = [];
      
      if (profileData.name) {
        updates.push('name = ?');
        params.push(profileData.name);
      }
      
      if (profileData.profilePictureUrl || profileData.profileImage) {
        updates.push('profilePictureUrl = ?');
        params.push(profileData.profilePictureUrl || profileData.profileImage);
      }
      
      // Only add updates if there are fields to update
      if (updates.length > 0) {
        params.push(userId); // Add userId as the last parameter
        await pool.query(
          `UPDATE Users SET ${updates.join(', ')} WHERE userId = ?`,
          params
        );
      }
      
      res.json({ 
        success: true, 
        message: 'Onboarding completed successfully',
        hasCompletedOnboarding: true
      });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    console.error('Error completing onboarding:', error);
    res.status(500).json({ error: 'Failed to complete onboarding' });
  }
});

// Update user profile
app.put('/users/:userId/profile', async (req, res) => {
  try {
    const { userId } = req.params;
    const profileData = req.body;
    
    console.log('Updating profile for user:', userId);
    console.log('Profile data:', profileData);
    
    // Check if user exists by ID
    const [userRows] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
    
    if (Array.isArray(userRows) && userRows.length > 0) {
      console.log('Existing user found, updating profile');
      
      // Build update query dynamically based on provided fields
      const updates = [];
      const params = [];
      
      // Only add fields that exist in the Users table
      if (profileData.name) {
        updates.push('name = ?');
        params.push(profileData.name);
      }
      
      if (profileData.profileImage) {
        updates.push('profilePictureUrl = ?');
        params.push(profileData.profileImage);
      }
      
      if (profileData.hasCompletedOnboarding !== undefined) {
        updates.push('hasCompletedOnboarding = ?');
        params.push(profileData.hasCompletedOnboarding ? 1 : 0);
      }
      
      if (updates.length > 0) {
        params.push(userId); // Add userId as the last parameter
        const updateQuery = `UPDATE Users SET ${updates.join(', ')} WHERE userId = ?`;
        console.log('Update query:', updateQuery);
        
        await pool.query(updateQuery, params);
        
        // Get updated user data to return
        const [updatedRows] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
        
        if (Array.isArray(updatedRows) && updatedRows.length > 0) {
          const updatedUser = updatedRows[0];
          res.json({
            userId: updatedUser.userId,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role || 'advocate',
            profileImage: updatedUser.profilePictureUrl,
            hasCompletedOnboarding: Boolean(updatedUser.hasCompletedOnboarding),
            createdAt: updatedUser.joinDate?.toISOString() || new Date().toISOString(),
            lastLoginAt: updatedUser.lastActive?.toISOString() || new Date().toISOString()
          });
        } else {
          res.status(404).json({ error: 'Failed to retrieve updated user' });
        }
      } else {
        res.status(400).json({ error: 'No valid fields provided for update' });
      }
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});

// Submit a challenge
app.post('/challenges/:challengeId/submit', async (req, res) => {
  try {
    const { challengeId } = req.params;
    const { userId, proofLink, userFeedback } = req.body;
    
    console.log(`User submitting challenge ${challengeId}`);
    console.log('Submission data:', req.body);
    
    // Validate required fields
    if (!proofLink) {
      return res.status(400).json({ error: 'Proof link is required' });
    }
    
    // Get the user ID from the token or request body
    const submittingUserId = userId || req.headers['x-user-id'] || 
                            (req.headers.authorization?.split(' ')[1]);
    
    if (!submittingUserId) {
      return res.status(400).json({ error: 'User ID is required' });
    }
    
    // Check if challenge exists
    const [challengeRows] = await pool.query<ChallengeRow[]>(
      'SELECT * FROM Challenges WHERE challengeId = ?', 
      [challengeId]
    );
    
    if (!Array.isArray(challengeRows) || challengeRows.length === 0) {
      return res.status(404).json({ error: 'Challenge not found' });
    }
    
    const challenge = challengeRows[0];
    
    // Check if user exists, create if not (for testing purposes)
    const [userRows] = await pool.query<UserRow[]>(
      'SELECT * FROM Users WHERE userId = ?',
      [submittingUserId]
    );
    
    if (Array.isArray(userRows) && userRows.length === 0) {
      console.log(`Test user ${submittingUserId} not found. Creating test user for submission...`);
      
      // Create a test user
      await pool.query(
        'INSERT INTO Users (userId, email, name, joinDate, hasCompletedOnboarding) VALUES (?, ?, ?, NOW(), TRUE)',
        [
          submittingUserId, 
          `test-${Date.now()}@example.com`, 
          `Test User ${Date.now()}`
        ]
      );
      
      // Assign advocate role
      await pool.query(
        'INSERT INTO User_Roles (userId, role) VALUES (?, ?)',
        [submittingUserId, 'advocate']
      );
      
      console.log(`Created test user ${submittingUserId} successfully`);
    }
    
    // Check if user has already submitted this challenge
    const [existingRows] = await pool.query<CompletionRow[]>(
      'SELECT * FROM Challenge_Completions WHERE userId = ? AND challengeId = ?',
      [submittingUserId, challengeId]
    );
    
    if (Array.isArray(existingRows) && existingRows.length > 0) {
      return res.status(409).json({ 
        error: 'Challenge already submitted',
        submissionId: existingRows[0].completionId
      });
    }
    
    // Get the structure of the Challenge_Completions table to debug
    try {
      const [tableInfo] = await pool.query('DESCRIBE Challenge_Completions');
      console.log('Challenge_Completions table structure:', tableInfo);
    } catch (describeError) {
      console.error('Error describing Challenge_Completions table:', describeError);
    }
    
    // Create a new challenge submission with pending status
    const completionId = crypto.randomUUID();
    const submissionDate = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    // Log the query we're about to execute
    const insertSQL = `INSERT INTO Challenge_Completions (
      completionId, userId, challengeId, submissionDate,
      verificationStatus, pointsAwarded, proofLink, userFeedback
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    const insertParams = [
      completionId,
      submittingUserId,
      challengeId,
      submissionDate,
      'pending',
      challenge.pointsValue,
      proofLink,
      userFeedback || ''
    ];
    
    console.log('Insert SQL:', insertSQL);
    console.log('Insert Params:', insertParams);
    
    try {
      await pool.query(
        insertSQL,
        insertParams
      );
      
      res.status(201).json({
        completionId,
        message: 'Challenge submission received and pending verification',
        verificationStatus: 'pending',
        submissionDate
      });
    } catch (insertError) {
      console.error('Error inserting into Challenge_Completions:', insertError);
      
      // Try to provide more specific error message
      let errorMessage = 'Failed to submit challenge';
      if (insertError instanceof Error) {
        errorMessage += `: ${insertError.message}`;
      }
      
      res.status(500).json({ error: errorMessage });
    }
  } catch (error) {
    console.error('Error submitting challenge:', error);
    res.status(500).json({ error: 'Failed to submit challenge' });
  }
});

// Review a submission (admin only)
app.put('/submissions/:submissionId/review', async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { status, adminNotes, pointsAwarded } = req.body;

    console.log(`Reviewing submission ${submissionId} with status: ${status}`);
    
    // Validate the status
    if (status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ error: 'Invalid status. Must be either "approved" or "rejected"' });
    }
    
    // Check if submission exists
    const [rows] = await pool.query<ChallengeCompletionRow[]>(
      'SELECT * FROM Challenge_Completions WHERE completionId = ?', 
      [submissionId]
    );
    
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    
    const submission = rows[0];
    
    // Only allow reviewing pending submissions
    if (submission.verificationStatus !== 'pending') {
      return res.status(400).json({ 
        error: `Cannot review a submission that is already ${submission.verificationStatus}`
      });
    }
    
    // In a real app, you would get the admin ID from the authenticated session
    const adminId = 'admin';
    const verificationDate = new Date().toISOString().slice(0, 19).replace('T', ' ');
    
    // Update the submission status
    await pool.query(
      `UPDATE Challenge_Completions SET 
        verificationStatus = ?, 
        verificationDate = ?,
        verifiedBy = ?,
        adminNotes = ?,
        pointsAwarded = ?
      WHERE completionId = ?`,
      [
        status, 
        verificationDate, 
        adminId,
        adminNotes || '',
        status === 'approved' ? (pointsAwarded || submission.pointsAwarded) : 0,
        submissionId
      ]
    );
    
    // If approved, update the user's points
    if (status === 'approved') {
      const pointsToAward = pointsAwarded || submission.pointsAwarded || 0;
      
      await pool.query(
        `UPDATE Users 
        SET totalPoints = totalPoints + ?, 
            pointsAvailable = pointsAvailable + ? 
        WHERE userId = ?`,
        [pointsToAward, pointsToAward, submission.userId]
      );
      
      console.log(`Awarded ${pointsToAward} points to user ${submission.userId}`);
    }
    
    res.json({
      message: `Submission ${status === 'approved' ? 'approved' : 'rejected'} successfully`,
      submissionId,
      status,
      verificationDate
    });
  } catch (error) {
    console.error('Error reviewing submission:', error);
    res.status(500).json({ error: 'Failed to review submission' });
  }
});

// Helper function to transform challenge rows from DB
function transformChallengeRow(row: ChallengeRow): ParsedChallenge {
  const challenge = { ...row };
  
  // Parse extraParams JSON if it's a string
  if (typeof challenge.extraParams === 'string' && challenge.extraParams) {
    try {
      const parsedParams = JSON.parse(challenge.extraParams);
      // Use type assertion since we're changing the type
      (challenge as any).extraParams = parsedParams;
    } catch (err) {
      console.error('Error parsing extraParams:', err);
      (challenge as any).extraParams = {};
    }
  } else if (!challenge.extraParams) {
    (challenge as any).extraParams = {};
  }
  
  return challenge as unknown as ParsedChallenge;
}

// Get user dashboard statistics
app.get('/users/stats', async (req, res) => {
  try {
    // For admin dashboard
    if (req.query.admin === 'true') {
      const [totalUsersResult] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM Users');
      const [activeUsersResult] = await pool.query<RowDataPacket[]>(
        'SELECT COUNT(*) as count FROM Users WHERE lastActive > DATE_SUB(NOW(), INTERVAL 30 DAY)'
      );
      const [newUsersResult] = await pool.query<RowDataPacket[]>(
        'SELECT COUNT(*) as count FROM Users WHERE joinDate > DATE_SUB(NOW(), INTERVAL 7 DAY)'
      );
      
      res.json({
        totalUsers: totalUsersResult[0]?.count || 0,
        activeUsers: activeUsersResult[0]?.count || 0,
        newUsers: newUsersResult[0]?.count || 0
      });
      return;
    }
    
    // For advocate dashboard
    const userId = req.query.userId || 
                 (req.headers.authorization?.split(' ')[1]) || 
                 req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }
    
    // Get user's total, completed, and pending challenges
    const [completedResult] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) as count FROM Challenge_Completions WHERE userId = ? AND verificationStatus = "approved"',
      [userId]
    );
    
    const [pendingResult] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) as count FROM Challenge_Completions WHERE userId = ? AND verificationStatus = "pending"',
      [userId]
    );
    
    // Get user's total points
    const [pointsResult] = await pool.query<RowDataPacket[]>(
      'SELECT SUM(pointsAwarded) as total FROM Challenge_Completions WHERE userId = ? AND verificationStatus = "approved"',
      [userId]
    );
    
    // Calculate next level threshold (simple calculation for testing)
    const totalPoints = pointsResult[0]?.total || 0;
    const currentTier = Math.floor(totalPoints / 500) + 1;
    const nextLevelPoints = currentTier * 500;
    const progressToNextLevel = Math.min(100, Math.round((totalPoints / nextLevelPoints) * 100));
    const pointsToNextLevel = nextLevelPoints - totalPoints;
    
    res.json({
      completedChallenges: completedResult[0]?.count || 0,
      pendingChallenges: pendingResult[0]?.count || 0,
      totalPoints: totalPoints,
      nextLevelPoints: nextLevelPoints,
      progressToNextLevel: progressToNextLevel,
      pointsToNextLevel: pointsToNextLevel
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

// Get in-progress challenges
app.get('/challenges/in-progress', async (req, res) => {
  try {
    let userId = req.query.userId as string || '';
    
    // If no userId in query params, try to get from Authorization header
    if (!userId && req.headers.authorization) {
      const authToken = req.headers.authorization.split(' ')[1];
      
      // Special handling for test tokens
      if (authToken && authToken.startsWith('test-token-')) {
        // Extract userId from the token or use a default test user
        userId = req.headers['x-user-id'] as string || 'test-user';
      }
    }
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }
    
    // Get user's in-progress challenges (submissions with pending status)
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT c.*, cc.submissionDate, cc.evidence, cc.verificationStatus 
       FROM Challenge_Completions cc
       JOIN Challenges c ON cc.challengeId = c.challengeId
       WHERE cc.userId = ? AND cc.verificationStatus = 'pending'
       ORDER BY cc.submissionDate DESC`,
      [userId]
    );
    
    if (Array.isArray(rows) && rows.length > 0) {
      res.json(rows);
    } else {
      // For test users, return an empty array rather than error
      if (userId.includes('test')) {
        res.json([]);
      } else {
        // If we have a non-test user, check if they exist first
        const [userRow] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
        if (!Array.isArray(userRow) || userRow.length === 0) {
          return res.status(404).json({ error: 'User not found' });
        }
        
        // User exists but has no in-progress challenges
        res.json([]);
      }
    }
  } catch (error) {
    console.error('Error fetching in-progress challenges:', error);
    res.status(500).json({ error: 'Failed to fetch in-progress challenges' });
  }
});

// Get user progress tracking data
app.get('/users/progress', async (req, res) => {
  try {
    const userId = req.query.userId || 
                 (req.headers.authorization?.split(' ')[1]) || 
                 req.headers['x-user-id'];
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }
    
    // Get user's challenge completions over time (last 6 months)
    const [monthlyProgress] = await pool.query<RowDataPacket[]>(
      `SELECT 
         DATE_FORMAT(submissionDate, '%Y-%m') as month,
         COUNT(*) as completions,
         SUM(pointsAwarded) as pointsEarned
       FROM Challenge_Completions 
       WHERE userId = ? AND verificationStatus = 'approved'
       AND submissionDate > DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(submissionDate, '%Y-%m')
       ORDER BY month ASC`,
      [userId]
    );
    
    // Get user's category distribution
    const [categoryDistribution] = await pool.query<RowDataPacket[]>(
      `SELECT 
         c.category,
         COUNT(*) as count
       FROM Challenge_Completions cc
       JOIN Challenges c ON cc.challengeId = c.challengeId
       WHERE cc.userId = ? AND cc.verificationStatus = 'approved'
       GROUP BY c.category`,
      [userId]
    );
    
    // Get user's progress milestones
    const [userRow] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
    const user = userRow[0];
    
    const [totalCompletions] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) as count FROM Challenge_Completions WHERE userId = ? AND verificationStatus = "approved"',
      [userId]
    );
    
    const totalCompleted = totalCompletions[0]?.count || 0;
    
    const milestones = [
      { name: "First Challenge", achieved: totalCompleted > 0 },
      { name: "5 Challenges", achieved: totalCompleted >= 5 },
      { name: "10 Challenges", achieved: totalCompleted >= 10 },
      { name: "25 Challenges", achieved: totalCompleted >= 25 },
      { name: "50 Challenges", achieved: totalCompleted >= 50 },
      { name: "100 Challenges", achieved: totalCompleted >= 100 }
    ];
    
    res.json({
      monthlyProgress: monthlyProgress || [],
      categoryDistribution: categoryDistribution || [],
      milestones: milestones,
      totalChallengesCompleted: totalCompleted,
      joinDate: user?.joinDate || new Date(),
      daysActive: user?.joinDate ? Math.floor((Date.now() - user.joinDate.getTime()) / (1000 * 60 * 60 * 24)) : 0
    });
  } catch (error) {
    console.error('Error fetching user progress data:', error);
    res.status(500).json({ error: 'Failed to fetch user progress data' });
  }
});

// Get user tier information
app.get('/users/tier', async (req, res) => {
  try {
    let userId = req.query.userId as string || '';
    
    // If no userId in query params, try to get from Authorization header
    if (!userId && req.headers.authorization) {
      const authToken = req.headers.authorization.split(' ')[1];
      
      // Special handling for test tokens
      if (authToken && authToken.startsWith('test-token-')) {
        // Extract userId from the token or use a default test user
        userId = req.headers['x-user-id'] as string || 'test-user';
      }
    }
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }
    
    // Get user's current tier information
    const [userRow] = await pool.query<UserRow[]>('SELECT * FROM Users WHERE userId = ?', [userId]);
    
    // For test users, create default response
    if (!Array.isArray(userRow) || userRow.length === 0) {
      if (userId.includes('test')) {
        // Return default tier data for test users
        return res.json({
          currentTier: "Bronze",
          tierLevel: 1,
          currentRewards: ["Community Access", "Basic Support"],
          nextTierName: "Silver",
          nextTierThreshold: 500,
          nextTierRewards: ["Community Access", "Priority Support", "Digital Badge"],
          totalPoints: 0,
          progressToNextTier: 0,
          pointsToNextTier: 500
        });
      } else {
        return res.status(404).json({ error: 'User not found' });
      }
    }
    
    const user = userRow[0];
    
    // Get total points earned
    const [pointsResult] = await pool.query<RowDataPacket[]>(
      'SELECT SUM(pointsAwarded) as total FROM Challenge_Completions WHERE userId = ? AND verificationStatus = "approved"',
      [userId]
    );
    
    const totalPoints = pointsResult[0]?.total || 0;
    
    // Calculate tier levels - simple version for testing
    const tierThresholds = [
      { tier: 1, name: "Bronze", threshold: 0, rewards: ["Community Access", "Basic Support"] },
      { tier: 2, name: "Silver", threshold: 500, rewards: ["Community Access", "Priority Support", "Digital Badge"] },
      { tier: 3, name: "Gold", threshold: 1500, rewards: ["All Silver Benefits", "Early Access", "Exclusive Events"] },
      { tier: 4, name: "Platinum", threshold: 5000, rewards: ["All Gold Benefits", "VIP Status", "Product Discounts"] }
    ];
    
    // Find current tier
    let currentTier = tierThresholds[0];
    let nextTier = tierThresholds[1] || null;
    
    for (let i = tierThresholds.length - 1; i >= 0; i--) {
      if (totalPoints >= tierThresholds[i].threshold) {
        currentTier = tierThresholds[i];
        nextTier = tierThresholds[i+1] || null;
        break;
      }
    }
    
    // Calculate progress to next tier
    let progressToNextTier = 100;
    let pointsToNextTier = 0;
    
    if (nextTier) {
      const pointsNeeded = nextTier.threshold - currentTier.threshold;
      const pointsEarned = totalPoints - currentTier.threshold;
      progressToNextTier = Math.min(100, Math.round((pointsEarned / pointsNeeded) * 100));
      pointsToNextTier = nextTier.threshold - totalPoints;
    }
    
    res.json({
      currentTier: currentTier.name,
      tierLevel: currentTier.tier,
      currentRewards: currentTier.rewards,
      nextTierName: nextTier ? nextTier.name : null,
      nextTierThreshold: nextTier ? nextTier.threshold : null,
      nextTierRewards: nextTier ? nextTier.rewards : [],
      totalPoints: totalPoints,
      progressToNextTier: progressToNextTier,
      pointsToNextTier: pointsToNextTier
    });
  } catch (error) {
    console.error('Error fetching user tier data:', error);
    res.status(500).json({ error: 'Failed to fetch user tier data' });
  }
});

// Enhanced token authentication endpoint for testing
app.get('/auth/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  // For test environment, we'll accept tokens prefixed with 'test-token-'
  if (token.startsWith('test-token-')) {
    res.json({ 
      valid: true,
      message: 'Token is valid',
      user: {
        userId: 'test-user',
        name: 'Test User',
        email: 'test@example.com',
        role: 'advocate'
      }
    });
  } else {
    res.status(401).json({ 
      valid: false,
      error: 'Invalid token' 
    });
  }
});

// Create a new submission
app.post('/submissions', async (req, res) => {
  try {
    const { challengeId, evidence, notes } = req.body;
    let userId = req.query.userId as string || '';
    
    // If no userId in query params, try to get from Authorization header
    if (!userId && req.headers.authorization) {
      const authToken = req.headers.authorization.split(' ')[1];
      
      // Special handling for test tokens
      if (authToken && authToken.startsWith('test-token-')) {
        // Extract userId from the token or use a default test user
        userId = req.headers['x-user-id'] as string || 'test-user';
      }
    }
    
    if (!userId) {
      return res.status(401).json({ error: 'User ID required' });
    }
    
    if (!challengeId) {
      return res.status(400).json({ error: 'Challenge ID is required' });
    }
    
    let actualChallengeId = challengeId;
    
    // Check if challenge exists
    const [challengeRows] = await pool.query<ChallengeRow[]>(
      'SELECT * FROM Challenges WHERE challengeId = ?',
      [challengeId]
    );
    
    // For testing: If challenge doesn't exist, create a test challenge
    if (!Array.isArray(challengeRows) || challengeRows.length === 0) {
      console.log(`Challenge with ID ${challengeId} not found, creating a test challenge for submission`);
      
      // Generate a unique challenge ID
      actualChallengeId = `test-challenge-${Date.now()}`;
      
      // Insert a test challenge
      await pool.query(
        `INSERT INTO Challenges 
         (challengeId, title, description, category, difficulty, pointsAwarded, createdAt, isFeatured) 
         VALUES (?, ?, ?, ?, ?, ?, NOW(), FALSE)`,
        [
          actualChallengeId, 
          'Test Challenge', 
          'This is a test challenge created for submission testing', 
          'Testing', 
          'Easy', 
          100
        ]
      );
      
      console.log(`Created test challenge with ID ${actualChallengeId}`);
    }
    
    // Check if user already submitted this challenge
    const [existingRows] = await pool.query<CompletionRow[]>(
      'SELECT * FROM Challenge_Completions WHERE userId = ? AND challengeId = ?',
      [userId, actualChallengeId]
    );
    
    if (Array.isArray(existingRows) && existingRows.length > 0) {
      return res.status(409).json({ error: 'You have already submitted this challenge' });
    }
    
    // Generate a unique submission ID
    const submissionId = `submission-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Insert the new submission
    await pool.query(
      `INSERT INTO Challenge_Completions 
       (completionId, userId, challengeId, submissionDate, evidence, notes, verificationStatus, pointsAwarded) 
       VALUES (?, ?, ?, NOW(), ?, ?, 'pending', 0)`,
      [submissionId, userId, actualChallengeId, evidence || '', notes || '']
    );
    
    res.status(201).json({ 
      submissionId,
      challengeId: actualChallengeId,
      userId,
      submissionDate: new Date(),
      evidence: evidence || '',
      notes: notes || '',
      verificationStatus: 'pending',
      pointsAwarded: 0
    });
  } catch (error) {
    console.error('Error creating submission:', error);
    res.status(500).json({ error: 'Failed to create submission' });
  }
});

// Start server
const PORT = process.env.PORT || 3001;
testConnection().then(connected => {
  if (connected) {
    // Ensure admin user exists before starting the server
    ensureAdminUserExists().then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    });
  }
}); 
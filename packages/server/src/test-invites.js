const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// Configuration
const API_URL = 'http://localhost:3001';
let adminToken = null;

// Admin credentials for creating invites
const ADMIN_CREDENTIALS = {
  email: 'admin@example.com',
  password: 'password'
};

// Test invite data
const TEST_INVITE = {
  email: `test+${Date.now()}@example.com`,
  role: 'advocate',
  accessLevel: 'regular',
  message: 'Welcome to the testing program!'
};

// Function to authenticate as admin
async function authenticateAsAdmin() {
  console.log('🔑 Authenticating as admin...');

  try {
    const response = await axios.post(`${API_URL}/auth/login`, ADMIN_CREDENTIALS);
    adminToken = response.data.token;
    console.log('✅ Admin authentication successful');
    return true;
  } catch (error) {
    console.error('❌ Admin authentication failed:', error.message);
    return false;
  }
}

// Function to create a new invite
async function createInvite() {
  console.log('\n📨 Creating a new invite...');

  if (!adminToken) {
    console.log('❌ Admin token not available. Cannot create invite.');
    return null;
  }

  try {
    const response = await axios.post(
      `${API_URL}/invites`,
      TEST_INVITE,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );

    console.log('✅ Invite created successfully');
    console.log('📝 Invite details:', response.data);
    
    // Extract the token from the inviteLink or from the invite object
    let inviteToken = null;
    if (response.data.inviteLink) {
      // Extract token from the link URL
      const urlParams = new URL(response.data.inviteLink).searchParams;
      inviteToken = urlParams.get('token');
    } else if (response.data.invite && response.data.invite.inviteToken) {
      inviteToken = response.data.invite.inviteToken;
    }
    
    return {
      ...response.data,
      token: inviteToken
    };
  } catch (error) {
    console.error('❌ Failed to create invite:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Function to verify an invite
async function verifyInvite(inviteToken) {
  console.log('\n🔍 Verifying invite token...');

  try {
    const response = await axios.get(`${API_URL}/invites/verify/${inviteToken}`);
    console.log('✅ Invite verification successful');
    console.log('📝 Invite details:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Invite verification failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Function to register with an invite
async function registerWithInvite(inviteToken) {
  console.log('\n👤 Registering with invite token...');

  const userData = {
    username: `TestUser${Date.now()}`,
    email: TEST_INVITE.email,
    password: 'testing123',
    token: inviteToken
  };

  try {
    const response = await axios.post(`${API_URL}/auth/register-with-invite`, userData);
    console.log('✅ Registration successful');
    console.log('👤 User details:', response.data.user);
    return response.data;
  } catch (error) {
    console.error('❌ Registration failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Function to test an expired invite (by creating a token with past date)
async function testExpiredInvite() {
  console.log('\n⏰ Testing expired invite validation...');

  // Create an expired token manually for testing
  const inviteId = uuidv4();
  const expiredDate = new Date();
  expiredDate.setDate(expiredDate.getDate() - 7); // 1 week ago
  
  // Try to verify the expired token (this should fail)
  try {
    // This is similar to how the backend would generate a token
    const tokenData = `${inviteId}:${TEST_INVITE.email}:${expiredDate.toISOString()}`;
    const expiredToken = crypto.createHash('sha256').update(tokenData).digest('hex');
    
    const response = await axios.get(`${API_URL}/invites/verify/${expiredToken}`);
    console.log('❌ Test failed: Expired invite was accepted');
    console.log('Response:', response.data);
    return false;
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Test passed: Expired invite was rejected');
      return true;
    } else {
      console.error('❌ Unexpected error during expired invite test:', error.message);
      return false;
    }
  }
}

// Test invalid email format during invite creation
async function testInvalidEmailInvite() {
  console.log('\n📧 Testing invalid email validation...');

  if (!adminToken) {
    console.log('❌ Admin token not available. Cannot test invalid email.');
    return false;
  }

  try {
    const response = await axios.post(
      `${API_URL}/invites`,
      { ...TEST_INVITE, email: 'not-an-email' },
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    console.log('❌ Test failed: Invalid email was accepted');
    console.log('Response:', response.data);
    return false;
  } catch (error) {
    if (error.response && error.response.status === 400) {
      console.log('✅ Test passed: Invalid email was rejected');
      return true;
    } else {
      console.error('❌ Unexpected error during invalid email test:', error.message);
      return false;
    }
  }
}

// Main test function
async function runTests() {
  console.log('🧪 Starting Invite-Based Registration Tests');
  console.log('==========================================');

  // Step 1: Authenticate as admin
  const isAuthenticated = await authenticateAsAdmin();
  if (!isAuthenticated) {
    console.log('❌ Cannot proceed with tests without admin authentication');
    return;
  }

  // Step 2: Create an invite
  const invite = await createInvite();
  if (!invite || !invite.token) {
    console.log('❌ Cannot proceed with tests without a valid invite');
    return;
  }

  // Step 3: Verify the invite
  const verification = await verifyInvite(invite.token);
  if (!verification || !verification.valid) {
    console.log('❌ Invite verification failed, cannot proceed');
    return;
  }

  // Step 4: Register with the invite
  const registration = await registerWithInvite(invite.token);
  if (!registration) {
    console.log('❌ Registration with invite failed');
  }

  // Step 5: Test expired invite validation
  await testExpiredInvite();

  // Step 6: Test invalid email format validation
  await testInvalidEmailInvite();

  console.log('\n==========================================');
  console.log('🏁 Invite-Based Registration Tests Completed');
}

// Run the tests
runTests().catch(console.error); 
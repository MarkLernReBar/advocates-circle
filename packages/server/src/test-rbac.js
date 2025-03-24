const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3001';

// Test credentials
const ADMIN_CREDENTIALS = {
  email: 'admin@example.com',
  password: 'password'
};

// Advocate credentials (assuming we have an advocate user created from previous tests)
// We'll also try to create a new advocate if needed
const ADVOCATE_CREDENTIALS = {
  email: `advocate+${Date.now()}@example.com`,
  password: 'password123'
};

let adminToken = null;
let advocateToken = null;

// Authenticate as admin
async function authenticateAsAdmin() {
  console.log('\n🔑 Authenticating as admin...');
  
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

// Create an advocate user through the invite system
async function createAdvocateUser() {
  console.log('\n👤 Creating a new advocate user for testing...');
  
  if (!adminToken) {
    console.log('❌ Admin token not available. Cannot create advocate user.');
    return false;
  }
  
  try {
    // 1. Create an invite
    const inviteResponse = await axios.post(
      `${API_URL}/invites`,
      {
        email: ADVOCATE_CREDENTIALS.email,
        role: 'advocate',
        accessLevel: 'regular',
        message: 'Test invite for RBAC testing'
      },
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    
    console.log('✅ Invite created successfully');
    
    // Extract the token from the invite
    let inviteToken = null;
    if (inviteResponse.data.inviteLink) {
      // Extract token from the link URL
      const urlParams = new URL(inviteResponse.data.inviteLink).searchParams;
      inviteToken = urlParams.get('token');
    } else if (inviteResponse.data.invite && inviteResponse.data.invite.inviteToken) {
      inviteToken = inviteResponse.data.invite.inviteToken;
    }
    
    if (!inviteToken) {
      console.log('❌ Could not extract invite token');
      return false;
    }
    
    // 2. Register with the invite
    const registerResponse = await axios.post(
      `${API_URL}/auth/register-with-invite`,
      {
        username: `AdvocateTest${Date.now()}`,
        email: ADVOCATE_CREDENTIALS.email,
        password: ADVOCATE_CREDENTIALS.password,
        token: inviteToken
      }
    );
    
    console.log('✅ Advocate user created successfully');
    
    // Store the token from registration
    advocateToken = registerResponse.data.token;
    console.log('✅ Advocate token received during registration');
    
    return true;
  } catch (error) {
    console.error('❌ Failed to create advocate user:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Authenticate as advocate
async function authenticateAsAdvocate() {
  console.log('\n🔑 Authenticating as advocate...');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, ADVOCATE_CREDENTIALS);
    advocateToken = response.data.token;
    console.log('✅ Advocate authentication successful');
    return true;
  } catch (error) {
    console.error('❌ Advocate authentication failed:', error.message);
    return false;
  }
}

// Test admin-only endpoints
async function testAdminOnlyEndpoints() {
  console.log('\n🔒 Testing admin-only endpoints...');
  
  // 1. Test with admin token
  try {
    const adminResponse = await axios.get(
      `${API_URL}/invites`,
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    
    console.log('✅ Admin can access admin-only endpoint (invites listing)');
  } catch (error) {
    console.error('❌ Admin failed to access admin-only endpoint:', error.message);
    return false;
  }
  
  // 2. Test with advocate token
  try {
    const advocateResponse = await axios.get(
      `${API_URL}/invites`,
      {
        headers: {
          'Authorization': `Bearer ${advocateToken}`
        }
      }
    );
    
    console.log('❌ Test failed: Advocate was able to access admin-only endpoint');
    return false;
  } catch (error) {
    if (error.response && (error.response.status === 403 || error.response.status === 401)) {
      console.log('✅ Test passed: Advocate correctly denied access to admin-only endpoint');
    } else {
      console.error('❌ Unexpected error when advocate tried to access admin endpoint:', error.message);
      return false;
    }
  }
  
  return true;
}

// Test authentication middleware
async function testAuthenticationMiddleware() {
  console.log('\n🛡️ Testing authentication middleware...');
  
  // 1. Test with valid token
  try {
    const validResponse = await axios.get(
      `${API_URL}/users/profile`,
      {
        headers: {
          'Authorization': `Bearer ${advocateToken}`
        }
      }
    );
    
    console.log('✅ Valid token allowed access to protected endpoint');
  } catch (error) {
    console.error('❌ Valid token denied access to protected endpoint:', error.message);
    return false;
  }
  
  // 2. Test with invalid token
  try {
    const invalidResponse = await axios.get(
      `${API_URL}/users/profile`,
      {
        headers: {
          'Authorization': 'Bearer invalidtoken12345'
        }
      }
    );
    
    console.log('❌ Test failed: Invalid token was allowed access');
    console.log('Response:', invalidResponse.status, invalidResponse.data);
    return false;
  } catch (error) {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.log('✅ Test passed: Invalid token correctly denied access');
    } else {
      console.error('❌ Unexpected error with invalid token:', error.message);
      return false;
    }
  }
  
  // 3. Test with no token
  try {
    const noTokenResponse = await axios.get(`${API_URL}/users/profile`);
    
    console.log('❌ Test failed: No token was allowed access');
    console.log('Response:', noTokenResponse.status, noTokenResponse.data);
    return false;
  } catch (error) {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      console.log('✅ Test passed: No token correctly denied access');
    } else {
      console.error('❌ Unexpected error with no token:', error.message);
      return false;
    }
  }
  
  return true;
}

// Main test function
async function runTests() {
  console.log('🧪 Starting Role-Based Access Control Tests');
  console.log('==========================================');
  
  // Step 1: Authenticate as admin
  const adminAuth = await authenticateAsAdmin();
  if (!adminAuth) {
    console.log('❌ Cannot proceed with tests without admin authentication');
    return;
  }
  
  // Step 2: Create an advocate user (and get token during registration)
  const advocateCreated = await createAdvocateUser();
  if (!advocateCreated) {
    console.log('❌ Cannot proceed with tests without creating an advocate user');
    return;
  }
  
  // Skip separate advocate authentication since we already have the token from registration
  if (!advocateToken) {
    console.log('❌ No advocate token available, cannot proceed with tests');
    return;
  } else {
    console.log('✅ Using advocate token from registration');
  }
  
  // Step 4: Test admin-only endpoints
  await testAdminOnlyEndpoints();
  
  // Step 5: Test authentication middleware
  await testAuthenticationMiddleware();
  
  console.log('\n==========================================');
  console.log('🏁 Role-Based Access Control Tests Completed');
}

// Run the tests
runTests().catch(console.error); 
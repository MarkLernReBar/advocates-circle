const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3001';

// Test user credentials for registration
const TEST_USER = {
  email: `test+onboarding${Date.now()}@example.com`,
  password: 'testpassword123',
  username: `TestUser${Date.now()}`
};

let adminToken = null;
let userToken = null;
let userId = null;
let inviteToken = null;

// Authenticate as admin to create invite
async function authenticateAsAdmin() {
  console.log('\n🔑 Authenticating as admin...');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'password'
    });
    
    adminToken = response.data.token;
    console.log('✅ Admin authentication successful');
    return true;
  } catch (error) {
    console.error('❌ Admin authentication failed:', error.message);
    return false;
  }
}

// Create an invite for the test user
async function createInvite() {
  console.log('\n📨 Creating an invite for test user...');
  
  if (!adminToken) {
    console.log('❌ Admin token not available. Cannot create invite.');
    return false;
  }
  
  try {
    const response = await axios.post(
      `${API_URL}/invites`,
      {
        email: TEST_USER.email,
        role: 'advocate',
        accessLevel: 'regular',
        message: 'Welcome to the onboarding test!'
      },
      {
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      }
    );
    
    console.log('✅ Invite created successfully');
    
    // Extract the token from the invite
    if (response.data.inviteLink) {
      // Extract token from the link URL
      const urlParams = new URL(response.data.inviteLink).searchParams;
      inviteToken = urlParams.get('token');
    } else if (response.data.invite && response.data.invite.inviteToken) {
      inviteToken = response.data.invite.inviteToken;
    }
    
    if (!inviteToken) {
      console.log('❌ Could not extract invite token');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('❌ Failed to create invite:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Register with invite and get user token
async function registerUser() {
  console.log('\n👤 Registering test user...');
  
  if (!inviteToken) {
    console.log('❌ No invite token available. Cannot register user.');
    return false;
  }
  
  try {
    const response = await axios.post(
      `${API_URL}/auth/register-with-invite`,
      {
        username: TEST_USER.username,
        email: TEST_USER.email,
        password: TEST_USER.password,
        token: inviteToken
      }
    );
    
    console.log('✅ User registration successful');
    userToken = response.data.token;
    userId = response.data.userId || response.data.user.userId;
    
    console.log(`👤 User ID: ${userId}`);
    return true;
  } catch (error) {
    console.error('❌ User registration failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Check onboarding status
async function checkOnboardingStatus() {
  console.log('\n🔍 Checking onboarding status...');
  
  if (!userToken || !userId) {
    console.log('❌ No user token or ID available. Cannot check onboarding status.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/users/${userId}/onboarding-status`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Onboarding status retrieved');
    console.log('Status:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to get onboarding status:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Complete onboarding process
async function completeOnboarding() {
  console.log('\n📝 Completing onboarding process...');
  
  if (!userToken || !userId) {
    console.log('❌ No user token or ID available. Cannot complete onboarding.');
    return false;
  }
  
  try {
    const profileData = {
      name: `${TEST_USER.username} Full Name`,
      email: TEST_USER.email,
      bio: 'This is a test bio for onboarding',
      interests: ['Testing', 'Advocacy', 'Technology'],
      skills: ['JavaScript', 'Testing', 'QA'],
      hasCompletedOnboarding: true
    };
    
    const response = await axios.post(
      `${API_URL}/users/${userId}/complete-onboarding`,
      profileData,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Onboarding completed successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to complete onboarding:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Verify profile data after onboarding
async function verifyProfile() {
  console.log('\n👤 Verifying user profile after onboarding...');
  
  if (!userToken || !userId) {
    console.log('❌ No user token or ID available. Cannot verify profile.');
    return false;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/users/profile?userId=${userId}`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Profile verification successful');
    console.log('Profile data:', response.data);
    
    // Also check the onboarding status
    const onboardingResponse = await axios.get(
      `${API_URL}/users/${userId}/onboarding-status`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    // Check that hasCompletedOnboarding is true
    if (onboardingResponse.data.hasCompletedOnboarding === true) {
      console.log('✅ Onboarding status correctly marked as completed');
    } else {
      console.log('❌ Onboarding status not correctly updated');
    }
    
    return true;
  } catch (error) {
    console.error('❌ Profile verification failed:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Check user submissions
async function checkUserSubmissions() {
  console.log('\n📋 Checking user challenge submissions...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot check submissions.');
    return false;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/submissions/my`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ User submissions retrieved successfully');
    console.log('Submissions:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Failed to get user submissions:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Main test function
async function runTests() {
  console.log('🧪 Starting Onboarding Process Tests');
  console.log('===================================');
  
  // Step 1: Authenticate as admin
  const adminAuth = await authenticateAsAdmin();
  if (!adminAuth) {
    console.log('❌ Cannot proceed with tests without admin authentication');
    return;
  }
  
  // Step 2: Create an invite
  const inviteCreated = await createInvite();
  if (!inviteCreated) {
    console.log('❌ Cannot proceed without creating an invite');
    return;
  }
  
  // Step 3: Register user with invite
  const userRegistered = await registerUser();
  if (!userRegistered) {
    console.log('❌ Cannot proceed without registering user');
    return;
  }
  
  // Step 4: Check initial onboarding status
  const initialStatus = await checkOnboardingStatus();
  if (!initialStatus) {
    console.log('❌ Failed to check initial onboarding status');
  }
  
  // Step 5: Complete onboarding
  const onboardingCompleted = await completeOnboarding();
  if (!onboardingCompleted) {
    console.log('❌ Failed to complete onboarding process');
  }
  
  // Step 6: Verify profile after onboarding
  await verifyProfile();
  
  // Step 7: Check user submissions
  await checkUserSubmissions();
  
  console.log('\n===================================');
  console.log('🏁 Onboarding Process Tests Completed');
}

// Run the tests
runTests().catch(console.error); 
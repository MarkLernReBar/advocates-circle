const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3001';

// Test user credentials
const USER_CREDENTIALS = {
  email: `test+dashboard${Date.now()}@example.com`,
  password: 'testpassword123',
  username: `TestUser${Date.now()}`
};

let adminToken = null;
let userToken = null;
let userId = null;
let inviteToken = null;

// Authenticate as admin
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
        email: USER_CREDENTIALS.email,
        role: 'advocate',
        accessLevel: 'regular',
        message: 'Welcome to the dashboard test!'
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
        username: USER_CREDENTIALS.username,
        email: USER_CREDENTIALS.email,
        password: USER_CREDENTIALS.password,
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

// Complete onboarding
async function completeOnboarding() {
  console.log('\n📝 Completing onboarding process...');
  
  if (!userToken || !userId) {
    console.log('❌ No user token or ID available. Cannot complete onboarding.');
    return false;
  }
  
  try {
    const profileData = {
      name: `${USER_CREDENTIALS.username} Full Name`,
      email: USER_CREDENTIALS.email,
      bio: 'This is a test bio for dashboard testing',
      interests: ['Dashboard', 'Testing', 'Technology'],
      skills: ['JavaScript', 'Testing', 'QA']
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

// Submit a challenge to test dashboard statistics
async function submitChallenge() {
  console.log('\n📤 Submitting a challenge for dashboard testing...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot submit challenge.');
    return false;
  }
  
  try {
    // First, get all challenges
    const challengesResponse = await axios.get(
      `${API_URL}/challenges`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    if (!challengesResponse.data || challengesResponse.data.length === 0) {
      console.log('❌ No challenges available to submit');
      return false;
    }
    
    // Pick the first challenge
    const challengeToSubmit = challengesResponse.data[0];
    
    // Submit the challenge
    const submissionData = {
      challengeId: challengeToSubmit.challengeId,
      evidence: 'Test evidence for dashboard testing',
      notes: 'This is a test submission for dashboard testing'
    };
    
    const response = await axios.post(
      `${API_URL}/submissions`,
      submissionData,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Challenge submitted successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to submit challenge:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Test loading user profile data
async function testUserProfile() {
  console.log('\n👤 Testing user profile data loading...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot test profile loading.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/users/profile`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ User profile loaded successfully');
    console.log('👤 Profile data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to load user profile:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test dashboard statistics
async function testDashboardStatistics() {
  console.log('\n📊 Testing dashboard statistics...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot test dashboard statistics.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/users/stats`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Dashboard statistics retrieved successfully');
    console.log('📊 Statistics:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve dashboard statistics:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test in-progress challenges display
async function testInProgressChallenges() {
  console.log('\n🏗️ Testing in-progress challenges display...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot test in-progress challenges.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/challenges/in-progress`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ In-progress challenges retrieved successfully');
    console.log('🏗️ In-progress challenges:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve in-progress challenges:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test progress tracking functionality
async function testProgressTracking() {
  console.log('\n📈 Testing progress tracking functionality...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot test progress tracking.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/users/progress`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Progress tracking data retrieved successfully');
    console.log('📈 Progress data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve progress tracking data:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test tier system
async function testTierSystem() {
  console.log('\n🏆 Testing tier system functionality...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot test tier system.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/users/tier`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Tier system data retrieved successfully');
    console.log('🏆 Tier data:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve tier system data:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Main test function
async function runTests() {
  console.log('🧪 Starting User Dashboard Tests');
  console.log('===============================');
  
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
  
  // Step 4: Complete onboarding
  const onboardingCompleted = await completeOnboarding();
  if (!onboardingCompleted) {
    console.log('❌ Cannot proceed without completing onboarding');
    return;
  }
  
  // Step 5: Submit a challenge to have data for dashboard
  await submitChallenge();
  
  // Step 6: Test loading and display of user profile data
  await testUserProfile();
  
  // Step 7: Test dashboard statistics
  await testDashboardStatistics();
  
  // Step 8: Test in-progress challenges display
  await testInProgressChallenges();
  
  // Step 9: Test progress tracking functionality
  await testProgressTracking();
  
  // Step 10: Test tier system
  await testTierSystem();
  
  console.log('\n===============================');
  console.log('🏁 User Dashboard Tests Completed');
}

// Run the tests
runTests().catch(console.error); 
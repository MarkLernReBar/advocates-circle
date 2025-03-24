const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3001';

// Test user credentials
const USER_CREDENTIALS = {
  email: `test+challenges${Date.now()}@example.com`,
  password: 'testpassword123',
  username: `TestUser${Date.now()}`
};

let adminToken = null;
let userToken = null;
let userId = null;
let inviteToken = null;
let challengeToSubmit = null;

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
        message: 'Welcome to the challenges test!'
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

// Complete onboarding to access challenges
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
      bio: 'This is a test bio for challenge testing',
      interests: ['Testing', 'Challenges', 'Technology'],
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

// Test retrieving all challenges
async function getAllChallenges() {
  console.log('\n🔍 Testing retrieval of all challenges...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot retrieve challenges.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/challenges`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ All challenges retrieved successfully');
    console.log(`📊 Total challenges: ${response.data.length}`);
    
    if (response.data.length > 0) {
      // Store a challenge for later submission
      challengeToSubmit = response.data[0];
      console.log(`📌 Challenge saved for submission: ${challengeToSubmit.title}`);
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve challenges:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test featured challenges
async function getFeaturedChallenges() {
  console.log('\n🌟 Testing featured challenges...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot retrieve featured challenges.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/challenges/featured`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Featured challenges retrieved successfully');
    console.log(`📊 Total featured challenges: ${response.data.length}`);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve featured challenges:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test challenge filtering
async function testChallengeFiltering() {
  console.log('\n🔍 Testing challenge filtering...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot test challenge filtering.');
    return false;
  }
  
  try {
    // Test filtering by category
    const categoryResponse = await axios.get(
      `${API_URL}/challenges?category=social`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Challenges filtered by category successfully');
    console.log(`📊 Total challenges with category 'social': ${categoryResponse.data.length}`);
    
    // Test filtering by type
    const typeResponse = await axios.get(
      `${API_URL}/challenges?type=awareness`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Challenges filtered by type successfully');
    console.log(`📊 Total challenges with type 'awareness': ${typeResponse.data.length}`);
    
    return true;
  } catch (error) {
    console.error('❌ Failed to test challenge filtering:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Test challenge detail view
async function getChallengDetail() {
  console.log('\n🔍 Testing challenge detail view...');
  
  if (!userToken || !challengeToSubmit) {
    console.log('❌ No user token or challenge available. Cannot test challenge detail.');
    return null;
  }
  
  try {
    const response = await axios.get(
      `${API_URL}/challenges/${challengeToSubmit.challengeId}`,
      {
        headers: {
          'Authorization': `Bearer ${userToken}`
        }
      }
    );
    
    console.log('✅ Challenge detail retrieved successfully');
    console.log('📝 Challenge detail:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve challenge detail:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Test challenge submission
async function submitChallenge() {
  console.log('\n📤 Testing challenge submission...');
  
  if (!userToken || !challengeToSubmit) {
    console.log('❌ No user token or challenge available. Cannot submit challenge.');
    return false;
  }
  
  try {
    const submissionData = {
      challengeId: challengeToSubmit.challengeId,
      evidence: 'Test evidence for challenge submission',
      notes: 'This is a test submission as part of challenge testing'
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
    console.log('📝 Submission details:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Failed to submit challenge:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return false;
  }
}

// Test user's submitted challenges
async function getUserSubmissions() {
  console.log('\n📋 Testing user submissions retrieval...');
  
  if (!userToken) {
    console.log('❌ No user token available. Cannot retrieve user submissions.');
    return null;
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
    console.log(`📊 Total submissions: ${response.data.length}`);
    console.log('📝 User submissions:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Failed to retrieve user submissions:', error.message);
    if (error.response) {
      console.error('Response:', error.response.data);
    }
    return null;
  }
}

// Main test function
async function runTests() {
  console.log('🧪 Starting Challenge Management Tests');
  console.log('=====================================');
  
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
  
  // Step 4: Complete onboarding (required to access challenges)
  const onboardingCompleted = await completeOnboarding();
  if (!onboardingCompleted) {
    console.log('❌ Cannot proceed without completing onboarding');
    return;
  }
  
  // Step 5: Test retrieving all challenges
  const challenges = await getAllChallenges();
  if (!challenges || challenges.length === 0) {
    console.log('❌ Could not retrieve challenges, or no challenges available');
    return;
  }
  
  // Step 6: Test featured challenges
  await getFeaturedChallenges();
  
  // Step 7: Test challenge filtering
  await testChallengeFiltering();
  
  // Step 8: Test challenge detail view
  await getChallengDetail();
  
  // Step 9: Test challenge submission
  const submissionCreated = await submitChallenge();
  if (!submissionCreated) {
    console.log('❌ Failed to submit challenge');
  }
  
  // Step 10: Test user submissions retrieval
  await getUserSubmissions();
  
  console.log('\n=====================================');
  console.log('🏁 Challenge Management Tests Completed');
}

// Run the tests
runTests().catch(console.error); 
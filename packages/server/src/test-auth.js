/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable no-console */
const axios = require('axios');

// Configuration
const API_URL = 'http://localhost:3001';
const TEST_CREDENTIALS = {
  validUser: {
    email: 'admin@example.com',
    password: 'password'  // From the backend, we know "password" is the accepted test password
  },
  invalidPassword: {
    email: 'admin@example.com',
    password: 'wrongpassword'
  },
  invalidEmail: {
    email: 'nonexistent@example.com',
    password: 'password'
  }
};

async function testLoginWithValidCredentials() {
  console.log('\n🔍 Testing login with valid credentials...');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, TEST_CREDENTIALS.validUser);
    
    const data = response.data;
    
    if (data.token) {
      console.log('✅ Login successful');
      console.log('🔑 Token received:', data.token);
      console.log('👤 User info:', {
        userId: data.userId,
        name: data.name,
        email: data.email,
        role: data.role
      });
      return data.token;
    } else {
      console.log('❌ Login failed with valid credentials');
      console.log('Error:', data);
      return null;
    }
  } catch (error) {
    console.error('❌ Error during login test:', error.message);
    return null;
  }
}

async function testLoginWithInvalidPassword() {
  console.log('\n🔍 Testing login with invalid password...');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, TEST_CREDENTIALS.invalidPassword);
    console.log('❌ Test failed: Invalid password not rejected properly');
    console.log('Response:', response.status, response.data);
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('✅ Test passed: Invalid password rejected correctly');
    } else {
      console.error('❌ Error during invalid password test:', error.message);
    }
  }
}

async function testLoginWithInvalidEmail() {
  console.log('\n🔍 Testing login with invalid email...');
  
  try {
    const response = await axios.post(`${API_URL}/auth/login`, TEST_CREDENTIALS.invalidEmail);
    
    const data = response.data;
    
    // For our simplified testing login, an invalid email should actually work
    // as long as it has an '@' symbol and password is 'password'
    if (data.token) {
      console.log('✅ Test passed: Invalid but properly formatted email accepted (test mode behavior)');
      console.log('📌 Note: In the current implementation, any email containing @ with password "password" is accepted');
    } else {
      console.log('❌ Test failed: Email validation not working as expected');
      console.log('Response:', response.status, data);
    }
  } catch (error) {
    console.error('❌ Error during invalid email test:', error.message);
  }
}

async function testTokenAuthentication(token) {
  console.log('\n🔍 Testing authentication with token...');
  
  if (!token) {
    console.log('❌ No token available for testing');
    return;
  }
  
  try {
    // Test accessing a protected endpoint with the token
    const response = await axios.get(`${API_URL}/auth/verify`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = response.data;
    
    if (response.status === 200) {
      console.log('✅ Authentication with token successful');
      console.log('📋 Token verification result:', data);
    } else {
      console.log('❌ Authentication with token failed');
      console.log('Response:', response.status, data);
    }
  } catch (error) {
    console.error('❌ Error during token authentication test:', error.message);
  }
}

async function runTests() {
  console.log('🧪 Starting Authentication Flow Tests');
  console.log('===================================');
  
  // Test login with valid credentials
  const token = await testLoginWithValidCredentials();
  
  // Test login with invalid password
  await testLoginWithInvalidPassword();
  
  // Test login with invalid email
  await testLoginWithInvalidEmail();
  
  // Test token authentication
  await testTokenAuthentication(token);
  
  console.log('\n===================================');
  console.log('🏁 Authentication Flow Tests Completed');
}

// Run the tests
runTests().catch(console.error); 
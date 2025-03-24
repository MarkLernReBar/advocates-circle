import api from './api';

export interface User {
  userId: string;
  name: string;
  email: string;
  role: string;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  token?: string;
}

export interface InviteVerification {
  valid: boolean;
  invite?: {
    email: string;
    role: string;
    inviteDate: string;
    accessLevel: string;
    message: string;
  };
  error?: string;
}

export const login = async (credentials: LoginCredentials): Promise<User> => {
  try {
    const response = await api.post('/auth/login', credentials);
    const userData = response.data;
    
    // Store token and user role
    localStorage.setItem('token', userData.token);
    localStorage.setItem('userRole', userData.role);
    
    return userData;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

export const register = async (data: RegisterData): Promise<{ token: string; user: User }> => {
  try {
    // Use the invite-based registration endpoint if token is provided
    const endpoint = data.token ? '/auth/register-with-invite' : '/auth/register';
    const response = await api.post(endpoint, data);
    const { token, user } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('userRole', user.role);
    localStorage.setItem('user', JSON.stringify(user));
    return response.data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

export const logout = (): void => {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  
  // Redirect to login page
  window.location.href = '/login';
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    // For development/testing: return mock user if available
    const mockUserJSON = localStorage.getItem('mockUser');
    if (mockUserJSON) {
      return JSON.parse(mockUserJSON);
    }
    
    // In production, call the API
    const response = await api.get('/users/profile');
    return response.data;
  } catch (error) {
    console.error('Error fetching current user:', error);
    return null;
  }
};

export const updateProfile = async (userData: Partial<User>): Promise<User> => {
  const response = await api.put('/users/profile', userData);
  const updatedUser = response.data;
  
  // Update local storage with new user data
  const currentUser = await getCurrentUser();
  if (currentUser) {
    localStorage.setItem('user', JSON.stringify({ ...currentUser, ...updatedUser }));
  }
  
  return updatedUser;
};

export const isAuthenticated = (): boolean => {
  return localStorage.getItem('token') !== null;
};

export const isAdmin = (): boolean => {
  const role = localStorage.getItem('userRole');
  console.log('Checking admin role:', role);
  return role === 'admin';
};

export const getCurrentUserId = (): string => {
  // For development/testing: return mock user id if available
  const mockUserJSON = localStorage.getItem('mockUser');
  if (mockUserJSON) {
    const mockUser = JSON.parse(mockUserJSON);
    return mockUser.userId;
  }
  
  // Try to get userId from localStorage
  const userId = localStorage.getItem('userId');
  if (userId) {
    return userId;
  }
  
  // For development, create and store a test userId if none exists
  const testUserId = 'test-user-' + Date.now();
  localStorage.setItem('userId', testUserId);
  
  // Return a hardcoded user ID for demonstration until proper auth is in place
  return testUserId;
};

// For testing purposes - creates a test login
export const createTestLogin = (role: 'admin' | 'user' = 'user'): void => {
  const testToken = 'test-token-' + Date.now();
  const testUserId = 'test-user-123';  // Use a consistent test user ID for easier testing
  
  localStorage.setItem('token', testToken);
  localStorage.setItem('userRole', role);
  localStorage.setItem('userId', testUserId);
  
  // Create a mock user object in localStorage for getCurrentUser to use
  const mockUser = {
    userId: testUserId,
    name: role === 'admin' ? 'Admin User' : 'Advocate User',
    email: role === 'admin' ? 'admin@example.com' : 'advocate@example.com',
    role: role,
    points: role === 'admin' ? 0 : 250,
    completedChallenges: role === 'admin' ? 0 : 5,
    token: testToken
  };
  
  console.log('Creating test login with user ID:', testUserId);
  localStorage.setItem('mockUser', JSON.stringify(mockUser));
};

// Verify an invite token
export const verifyInvite = async (token: string): Promise<InviteVerification> => {
  try {
    const response = await api.get(`/invites/verify/${token}`);
    return response.data;
  } catch (error: any) {
    console.error('Error verifying invite:', error);
    return {
      valid: false,
      error: error.response?.data?.error || 'Failed to verify invite'
    };
  }
}; 
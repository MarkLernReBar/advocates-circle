import api from './api';

export interface User {
  userId: string;
  name: string;
  email: string;
  role: 'admin' | 'advocate';
  profileImage?: string;
  jobTitle?: string;
  company?: string;
  industry?: string;
  companySize?: string;
  interests?: string[];
  hasCompletedOnboarding: boolean;
  createdAt: string;
  lastLoginAt: string;
  accessLevel?: 'regular' | 'premium' | 'vip';
  isActive?: boolean;
  onboardingCompleted?: boolean;
  onboardingCompletedAt?: string;
  social?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
  stats?: {
    totalSubmissions: number;
    approvedSubmissions: number;
    pendingSubmissions: number;
    totalPoints: number;
  }
}

export interface AdvocateProfile {
  userId: string;
  name: string;
  email: string;
  advocacyLevel: string;
  totalPoints: number;
  unlockedRewards: number;
  profileImage?: string;
}

export const getUsers = async (): Promise<User[]> => {
  try {
    const response = await api.get('/users');
    return response.data;
  } catch (err) {
    console.error('Error fetching users from API, using mock data instead:', err);
    
    // Use mock data as fallback when the endpoint is not available
    return [
      {
        userId: 'mock-1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin',
        hasCompletedOnboarding: true,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      },
      {
        userId: 'mock-2',
        name: 'John Smith',
        email: 'john@example.com',
        role: 'advocate',
        hasCompletedOnboarding: true,
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        lastLoginAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        userId: 'mock-3',
        name: 'Emily Johnson',
        email: 'emily@example.com',
        role: 'advocate',
        hasCompletedOnboarding: true,
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        lastLoginAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];
  }
};

export const getUser = async (userId: string): Promise<User> => {
  const response = await api.get(`/users/${userId}`);
  return response.data;
};

export const updateUserProfile = async (userId: string, profileData: Partial<User>): Promise<User> => {
  const response = await api.put(`/users/${userId}/profile`, profileData);
  return response.data;
};

export const checkOnboardingStatus = async (userId: string): Promise<{hasCompletedOnboarding: boolean}> => {
  const response = await api.get(`/users/${userId}/onboarding-status`);
  return response.data;
};

export const getUserStats = async (): Promise<{
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
}> => {
  try {
    const response = await api.get('/users/stats');
    return response.data;
  } catch (err) {
    console.error('Error fetching user stats from API, using mock data instead:', err);
    
    // Use mock data as fallback when the endpoint is not available
    // This will be replaced when the backend endpoint is implemented
    return {
      totalUsers: 12,
      activeUsers: 8,
      newUsers: 3
    };
  }
};

export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}`);
};

export const getLeaderboard = async (limit = 10): Promise<User[]> => {
  const response = await api.get(`/users/leaderboard?limit=${limit}`);
  return response.data;
};

export const getAdvocateProfile = async (userId: string): Promise<AdvocateProfile> => {
  const response = await api.get(`/users/${userId}/advocate-profile`);
  return response.data;
};

// Invite management interfaces
export interface Invite {
  inviteId: string;
  inviteToken?: string;
  email: string;
  invitedBy: string;
  inviteDate: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired' | 'completed';
  accessLevel: string;
  role: string;
  message?: string;
  expiryDate?: string;
}

export interface InviteCreationResponse {
  invite: Invite;
  inviteLink: string;
}

export interface InviteStats {
  total: number;
  pending: number;
  accepted: number;
  completed: number;
  declined: number;
  expired: number;
}

// Create a new invite
export const createInvite = async (data: {
  email: string;
  role?: string;
  message?: string;
  accessLevel?: string;
}): Promise<InviteCreationResponse> => {
  try {
    const response = await api.post('/invites', data);
    return response.data;
  } catch (error) {
    console.error('Error creating invite:', error);
    throw error;
  }
};

// Get all invites (for admin)
export const getInvites = async (): Promise<Invite[]> => {
  try {
    const response = await api.get('/invites');
    return response.data;
  } catch (error) {
    console.error('Error fetching invites:', error);
    throw error;
  }
};

// Get invite statistics
export const getInviteStats = async (): Promise<InviteStats> => {
  try {
    const response = await api.get('/invites/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching invite statistics:', error);
    throw error;
  }
};

export const getUserById = async (userId: string): Promise<User> => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (err) {
    console.error('Error fetching user details from API, using mock data instead:', err);
    
    // Use mock data as fallback
    return {
      userId: userId,
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      role: 'advocate',
      hasCompletedOnboarding: true,
      onboardingCompleted: true,
      onboardingCompletedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      lastLoginAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      profileImage: 'https://i.pravatar.cc/300',
      jobTitle: 'Developer Advocate',
      company: 'Tech Innovations Inc.',
      industry: 'Software Development',
      companySize: '51-200',
      interests: ['Cloud Computing', 'Mobile Development', 'Web Development'],
      accessLevel: 'premium',
      isActive: true,
      social: {
        github: 'sarahjohnson',
        twitter: 'sarahdev',
        linkedin: 'https://linkedin.com/in/sarahjohnson',
        website: 'https://sarahjohnson.dev'
      },
      stats: {
        totalSubmissions: 24,
        approvedSubmissions: 19,
        pendingSubmissions: 5,
        totalPoints: 3650
      }
    };
  }
}; 
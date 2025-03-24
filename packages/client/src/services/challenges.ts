import api from './api';
import { getCurrentUserId } from './auth';

export interface Challenge {
  challengeId: string;
  title: string;
  description: string;
  category?: string;
  pointsValue: number;
  isFeature: boolean;
  startDate: string;
  endDate: string;
  maxParticipants?: number | null;
  requiredTier: number;
  completionType: 'text' | 'document' | 'link' | 'form' | 'verification' | 'video' | 'calendar' | 'g2review' | 'custom';
  imageUrl?: string;
  extraParams?: {
    targetAudience?: string;
    targetRegion?: string;
    targetSkillLevel?: string;
    archived?: boolean;
    videoQuestions?: string[];
    calendarSlots?: {
      id: string;
      date: string;
      startTime: string;
      endTime: string;
      available: boolean;
    }[];
    g2ReviewLink?: string;
    g2ProductId?: string;
    customSubmissionConfig?: {
      type: string;
      fields: Array<{
        id: string;
        label: string;
        type: 'text' | 'textarea' | 'select' | 'checkbox' | 'file';
        required: boolean;
        options?: string[];
      }>;
    };
  };
  completionsCount?: number;
}

export interface ChallengeSubmission {
  completionId: string;
  userId: string;
  challengeId: string;
  submissionDate: string;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  verificationDate?: string;
  verifiedBy?: string;
  proofLink: string;
  pointsAwarded?: number;
  adminNotes?: string;
  userFeedback?: string;
  challenge?: Challenge;
  user?: {
    name: string;
    email: string;
  };
}

export const getChallenges = async (): Promise<Challenge[]> => {
  const response = await api.get('/challenges');
  return response.data;
};

export const getFeaturedChallenges = async (): Promise<Challenge[]> => {
  const response = await api.get('/challenges/featured');
  return response.data;
};

export const getChallenge = async (id: string): Promise<Challenge> => {
  const response = await api.get(`/challenges/${id}`);
  return response.data;
};

export const submitChallenge = async (
  challengeId: string,
  submission: { proofLink: string; userFeedback: string }
): Promise<ChallengeSubmission> => {
  const userId = getCurrentUserId();
  const response = await api.post(`/challenges/${challengeId}/submit`, {
    ...submission,
    userId
  });
  return response.data;
};

export const getUserSubmissions = async (): Promise<ChallengeSubmission[]> => {
  const userId = getCurrentUserId();
  console.log('Fetching submissions for user ID:', userId);
  
  try {
    const response = await api.get(`/submissions/my?userId=${userId}`);
    console.log('Submissions API response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching user submissions:', error);
    throw error;
  }
};

export const getPendingSubmissions = async (): Promise<ChallengeSubmission[]> => {
  const response = await api.get('/submissions/pending');
  return response.data;
};

export const reviewSubmission = async (
  submissionId: string,
  review: { status: 'approved' | 'rejected'; adminNotes?: string; pointsAwarded?: number }
): Promise<ChallengeSubmission> => {
  const response = await api.put(`/submissions/${submissionId}/review`, review);
  return response.data;
};

export const createChallenge = async (challenge: Omit<Challenge, 'challengeId'>): Promise<Challenge> => {
  try {
    // Clone the challenge object to avoid mutations
    const createData = { ...challenge };
    
    // Ensure extraParams is properly formatted
    if (createData.extraParams) {
      // Make sure it's a proper object
      createData.extraParams = {
        ...(typeof createData.extraParams === 'object' ? createData.extraParams : {})
      };
    }
    
    // Log what we're about to send (development only)
    if (process.env.NODE_ENV === 'development') {
      console.log('Creating challenge:');
      console.log('Create data:', JSON.stringify(createData, null, 2));
    }
    
    const response = await api.post('/challenges', createData);
    return response.data;
  } catch (error: any) {
    // Enhanced error handling
    console.error('Error creating challenge:', error);
    
    // Rethrow with more context if possible
    if (error.response?.data?.error) {
      error.message = `API Error: ${error.response.data.error}`;
      if (error.response.data.details) {
        error.message += ` - ${error.response.data.details}`;
      }
    }
    
    throw error;
  }
};

export const updateChallenge = async (id: string, challenge: Partial<Challenge>): Promise<Challenge> => {
  try {
    // Clone the challenge object to avoid mutations
    const updateData = { ...challenge };
    
    // Ensure extraParams is properly formatted
    if (updateData.extraParams) {
      // Make sure it's a proper object
      updateData.extraParams = {
        ...(typeof updateData.extraParams === 'object' ? updateData.extraParams : {})
      };
    }
    
    // Log what we're about to send (development only)
    if (process.env.NODE_ENV === 'development') {
      console.log('Updating challenge:', id);
      console.log('Update data:', JSON.stringify(updateData, null, 2));
    }
    
    const response = await api.put(`/challenges/${id}`, updateData);
    return response.data;
  } catch (error: any) {
    // Enhanced error handling
    console.error('Error updating challenge:', error);
    
    // Rethrow with more context if possible
    if (error.response?.data?.error) {
      error.message = `API Error: ${error.response.data.error}`;
      if (error.response.data.details) {
        error.message += ` - ${error.response.data.details}`;
      }
    }
    
    throw error;
  }
};

export const deleteChallenge = async (id: string): Promise<void> => {
  await api.delete(`/challenges/${id}`);
};

export const getFilteredChallenges = async (filters: {
  category?: string;
  targetAudience?: string;
  targetRegion?: string;
  targetSkillLevel?: string;
  requiredTier?: number;
}): Promise<Challenge[]> => {
  // Build query parameters
  const params = new URLSearchParams();
  
  if (filters.category) {
    params.append('category', filters.category);
  }
  
  if (filters.targetAudience) {
    params.append('targetAudience', filters.targetAudience);
  }
  
  if (filters.targetRegion) {
    params.append('targetRegion', filters.targetRegion);
  }
  
  if (filters.targetSkillLevel) {
    params.append('targetSkillLevel', filters.targetSkillLevel);
  }
  
  if (filters.requiredTier) {
    params.append('requiredTier', filters.requiredTier.toString());
  }
  
  const queryString = params.toString();
  const endpoint = queryString ? `/challenges/filter?${queryString}` : '/challenges';
  
  try {
    const response = await api.get(endpoint);
    return response.data;
  } catch (error) {
    console.error('Error fetching filtered challenges:', error);
    throw error;
  }
}; 
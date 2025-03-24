/**
 * User entity representing an advocate or admin
 */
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
}

/**
 * Advocate profile with public-facing information
 */
export interface AdvocateProfile {
  userId: string;
  name: string;
  email: string;
  advocacyLevel: string;
  totalPoints: number;
  unlockedRewards: number;
  profileImage?: string;
}

/**
 * User statistics
 */
export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
}

/**
 * Onboarding status response
 */
export interface OnboardingStatusResponse {
  hasCompletedOnboarding: boolean;
} 
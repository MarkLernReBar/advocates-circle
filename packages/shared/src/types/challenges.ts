/**
 * Challenge entity representing an advocate challenge
 */
export interface Challenge {
  challengeId: string;
  title: string;
  description: string;
  category: string;
  pointsValue: number;
  isFeature: boolean;
  startDate: string;
  endDate: string;
  maxParticipants: number | null;
  requiredTier: number;
  completionType: string;
  imageUrl: string | null;
  extraParams: Record<string, unknown>;
  completionsCount?: number;
}

/**
 * Challenge submission record
 */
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

/**
 * Challenge submission request payload
 */
export interface SubmitChallengeRequest {
  proofLink: string;
  userFeedback: string;
}

/**
 * Challenge review request payload
 */
export interface ReviewSubmissionRequest {
  status: 'approved' | 'rejected';
  adminNotes?: string;
  pointsAwarded?: number;
}

/**
 * Challenge filter options
 */
export interface ChallengeFilters {
  category?: string;
  targetAudience?: string;
  targetRegion?: string;
  targetSkillLevel?: string;
  requiredTier?: number;
} 
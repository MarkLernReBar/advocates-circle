// Export all services for easier imports
export { default as api } from './api';
export { 
  isAuthenticated, 
  isAdmin, 
  login, 
  logout 
} from './auth';
export { 
  getUser as getUserProfile, 
  updateUserProfile,
  getUsers, 
  getAdvocateProfile,
  getUserStats,
  checkOnboardingStatus,
  getLeaderboard
} from './users';
export { 
  getChallenges, 
  getChallenge as getChallengeById, 
  submitChallenge as submitChallengeResponse,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getFeaturedChallenges,
  getUserSubmissions,
  getPendingSubmissions,
  reviewSubmission,
  getFilteredChallenges
} from './challenges';
export { 
  uploadImage 
} from './uploads'; 
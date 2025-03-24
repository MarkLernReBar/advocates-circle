import React, { useEffect, useState } from 'react';
import { getFeaturedChallenges, getUserSubmissions, Challenge } from '../../services/challenges';
import { getCurrentUserId } from '../../services/auth';
import { checkOnboardingStatus, getAdvocateProfile, AdvocateProfile } from '../../services/users';
import { OnboardingModal, AdvocateHeader } from '../../components/features/advocate';
import { ChallengeCard } from '../../components/features/challenges';
import { Typography, Button } from '../../components/base';
import { LoadingContainer } from '../../components/shared';

interface ChallengeSubmission {
  challengeId: string;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  challenge?: Challenge;
  submissionDate?: string;
  completionId?: string;
}

interface RecommendedChallenge extends Challenge {
  recommendationReason: string;
}

type ChallengeTab = 'latest' | 'in-progress' | 'completed';

const AdvocateDashboard: React.FC = () => {
  const [featuredChallenges, setFeaturedChallenges] = useState<Challenge[]>([]);
  const [recommendedChallenge, setRecommendedChallenge] = useState<RecommendedChallenge | null>(null);
  const [inProgressChallenges, setInProgressChallenges] = useState<Challenge[]>([]);
  const [completedChallenges, setCompletedChallenges] = useState<Challenge[]>([]);
  const [latestChallenges, setLatestChallenges] = useState<Challenge[]>([]);
  const [activeTab, setActiveTab] = useState<ChallengeTab>('latest');
  const [submissions, setSubmissions] = useState<ChallengeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profile, setProfile] = useState<AdvocateProfile | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    completedChallenges: 0,
    pendingChallenges: 0,
    nextLevelPoints: 0,
    progressToNextLevel: 0,
    pointsToNextLevel: 0
  });

  useEffect(() => {
    const currentUserId = getCurrentUserId();
    if (currentUserId) {
      setUserId(currentUserId);
      
      // Check if user has completed onboarding
      const checkUserOnboarding = async () => {
        try {
          const { hasCompletedOnboarding } = await checkOnboardingStatus(currentUserId);
          setShowOnboarding(!hasCompletedOnboarding);
        } catch (err) {
          console.error('Error checking onboarding status:', err);
          // Default to showing onboarding if there's an error
          setShowOnboarding(true);
        }
      };
      
      // Load advocate profile
      const loadAdvocateProfile = async () => {
        try {
          const profileData = await getAdvocateProfile(currentUserId);
          setProfile(profileData);
          setProfileLoading(false);
          
          // Calculate next level stats
          // This is a placeholder calculation - adjust logic according to your level system
          const levelPointThresholds = [0, 100, 250, 500, 1000, 2000, 5000, 10000];
          const currentLevel = profileData.advocacyLevel.split(' ')[1] ? 
                               parseInt(profileData.advocacyLevel.split(' ')[1]) : 1;
          const nextLevelPoints = levelPointThresholds[currentLevel] || (profileData.totalPoints + 500);
          const progressToNextLevel = Math.min(100, Math.round((profileData.totalPoints / nextLevelPoints) * 100));
          const pointsToNextLevel = nextLevelPoints - profileData.totalPoints;
          
          setStats(prevStats => ({
            ...prevStats,
            nextLevelPoints,
            progressToNextLevel,
            pointsToNextLevel
          }));
          
          setStatsLoading(false);
        } catch (err) {
          console.error('Error loading advocate profile:', err);
          setProfileLoading(false);
          setStatsLoading(false);
        }
      };
      
      checkUserOnboarding();
      loadAdvocateProfile();
      
      // Load featured challenges
      const loadFeaturedChallenges = async () => {
        try {
          const challenges = await getFeaturedChallenges();
          setFeaturedChallenges(challenges);
          
          // Select a recommended challenge based on user's profile and activity
          if (challenges.length > 0) {
            // Logic to select the best challenge for the user
            // For now, just take the first one and add a recommendation reason
            const recommended = {
              ...challenges[0],
              recommendationReason: "Quick win to help you level up faster"
            };
            setRecommendedChallenge(recommended);
          }
          
          // Get the 3 most recently added challenges for the Latest tab
          // For now, we'll just take the first 3 from featured challenges
          setLatestChallenges(challenges.slice(0, 3));
          
          setLoading(false);
        } catch (err) {
          console.error('Error loading featured challenges:', err);
          setError('Failed to load featured challenges. Please try again later.');
          setLoading(false);
        }
      };
      
      // Load user submissions
      const loadUserSubmissions = async () => {
        try {
          const userSubmissions = await getUserSubmissions();
          setSubmissions(userSubmissions);
          
          // Count completed and pending challenges
          const completed = userSubmissions.filter(s => s.verificationStatus === 'approved').length;
          const pending = userSubmissions.filter(s => s.verificationStatus === 'pending').length;
          
          setStats(prevStats => ({
            ...prevStats,
            completedChallenges: completed,
            pendingChallenges: pending,
          }));
          
          // Extract in-progress challenges (submitted but not approved/rejected)
          const pendingChallenges = userSubmissions
            .filter(s => s.verificationStatus === 'pending' && s.challenge)
            .map(s => s.challenge as Challenge);
          
          setInProgressChallenges(pendingChallenges);
          
          // Extract completed challenges
          const approvedChallenges = userSubmissions
            .filter(s => s.verificationStatus === 'approved' && s.challenge)
            .map(s => s.challenge as Challenge);
          
          setCompletedChallenges(approvedChallenges);
        } catch (err) {
          console.error('Error loading user submissions:', err);
        }
      };

      loadFeaturedChallenges();
      loadUserSubmissions();
    }
  }, []);
  
  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
  };
  
  const handleSkipOnboarding = () => {
    // This would ideally create an incomplete challenge for the onboarding
    // For now, we'll just hide the modal
    setShowOnboarding(false);
  };

  const renderErrorElement = () => {
    if (!error) return null;
    return (
      <div className="bg-red-50 p-4 rounded-md">
        <p className="text-red-700">{error}</p>
      </div>
    );
  };

  const renderEmptyElement = () => {
    return (
      <div className="bg-gray-50 p-6 rounded-md text-center">
        <p className="text-gray-600">No challenges available right now.</p>
      </div>
    );
  };

  const renderNextBestActionCard = () => {
    if (!profile) return null;
    
    let message = "";
    let buttonText = "Find a Challenge";
    let actionLink = "/advocate/challenges";
    
    // Determine best next action based on user state
    if (profile.totalPoints === 0) {
      message = "Complete your first challenge to start earning points!";
      buttonText = "Start First Challenge";
    } else if (stats.pendingChallenges > 0) {
      message = `You have ${stats.pendingChallenges} pending approvals. Check their status!`;
      buttonText = "Check Status";
      actionLink = "/advocate/submissions";
    } else if (stats.pointsToNextLevel <= 100) {
      message = `You're only ${stats.pointsToNextLevel} points away from the next level!`;
      buttonText = "Find Quick Wins";
    }
    
    return (
      <div className="bg-gradient-to-r from-teal-500 to-blue-500 rounded-lg shadow-lg p-6 mb-8 text-white">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <Typography variant="h3" className="mb-2 text-white">
              Your Next Best Action
            </Typography>
            <Typography variant="body1" className="text-white opacity-90">
              {message}
            </Typography>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="secondary"
              className="whitespace-nowrap font-medium"
              onClick={() => window.location.href = actionLink}
            >
              {buttonText}
            </Button>
            <Button 
              variant="secondary"
              className="whitespace-nowrap font-medium bg-white text-blue-600 hover:bg-gray-100"
              onClick={() => window.location.href = '/advocate/challenges'}
            >
              Browse All Challenges
            </Button>
          </div>
        </div>
      </div>
    );
  };
  
  const renderProgressBar = () => {
    const levelProgressMessage = stats.progressToNextLevel > 70 
      ? "You're almost there!" 
      : "Keep going, you're making progress!";
      
    return (
      <div className="mt-6 mb-8">
        <div className="flex flex-col md:flex-row justify-between mb-2 items-baseline">
          <div className="flex flex-col md:flex-row md:items-center">
            <Typography variant="subtitle1" className="mr-2">Progress to next level</Typography>
            <Typography variant="body2" className="text-teal-600">{levelProgressMessage}</Typography>
          </div>
          <Typography variant="subtitle1" className="font-bold">{stats.progressToNextLevel}%</Typography>
        </div>
        <div className="w-full bg-navy-100 rounded-full h-4">
          <div 
            className="bg-teal-500 h-4 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${stats.progressToNextLevel}%` }}
          ></div>
        </div>
        <div className="flex justify-between mt-2">
          <Typography variant="body2" color="#4B5563">Current: {profile?.totalPoints || 0} pts</Typography>
          <Typography variant="body2" color="#4B5563">
            <span className="font-medium text-teal-600">{stats.pointsToNextLevel} points</span> needed for next level
          </Typography>
        </div>
      </div>
    );
  };
  
  const renderStats = () => {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-center hover:shadow-md transition-shadow">
          <Typography variant="h3" className="text-teal-500">{stats.completedChallenges}</Typography>
          <Typography variant="body2">Completed Challenges</Typography>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-center hover:shadow-md transition-shadow">
          <Typography variant="h3" className="text-amber-500">{stats.pendingChallenges}</Typography>
          <Typography variant="body2">Pending Approvals</Typography>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-center hover:shadow-md transition-shadow">
          <Typography variant="h3" className="text-navy-500">{profile?.totalPoints || 0}</Typography>
          <Typography variant="body2">Total Points</Typography>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm text-center hover:shadow-md transition-shadow">
          <Typography variant="h3" className="text-purple-500">{profile?.unlockedRewards || 0}</Typography>
          <Typography variant="body2">Rewards</Typography>
        </div>
      </div>
    );
  };
  
  const renderTabButtons = () => {
    return (
      <div className="flex mb-6 border-b border-gray-200">
        <button
          className={`py-2 px-4 text-sm font-medium -mb-px ${
            activeTab === 'latest'
              ? 'text-teal-600 border-b-2 border-teal-500'
              : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setActiveTab('latest')}
        >
          Latest Challenges
          <span className="ml-2 bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs">
            {latestChallenges.length}
          </span>
        </button>
        <button
          className={`py-2 px-4 text-sm font-medium -mb-px ${
            activeTab === 'in-progress'
              ? 'text-teal-600 border-b-2 border-teal-500'
              : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setActiveTab('in-progress')}
        >
          In Progress
          <span className="ml-2 bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-xs">
            {inProgressChallenges.length}
          </span>
        </button>
        <button
          className={`py-2 px-4 text-sm font-medium -mb-px ${
            activeTab === 'completed'
              ? 'text-teal-600 border-b-2 border-teal-500'
              : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
          onClick={() => setActiveTab('completed')}
        >
          Completed
          <span className="ml-2 bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
            {completedChallenges.length}
          </span>
        </button>
      </div>
    );
  };

  const renderChallengesByTab = () => {
    if (loading) {
      return (
        <div className="text-center py-12">
          <LoadingContainer isLoading={true} overlay={false}>
            <span></span>
          </LoadingContainer>
        </div>
      );
    }

    if (error) {
      return renderErrorElement();
    }

    let challengesToRender: Challenge[] = [];
    let emptyStateMessage = "";

    switch (activeTab) {
      case 'latest':
        challengesToRender = latestChallenges;
        emptyStateMessage = "No new challenges available right now.";
        break;
      case 'in-progress':
        challengesToRender = inProgressChallenges;
        emptyStateMessage = "You don't have any challenges in progress.";
        break;
      case 'completed':
        challengesToRender = completedChallenges;
        emptyStateMessage = "You haven't completed any challenges yet.";
        break;
      default:
        challengesToRender = latestChallenges;
    }

    if (challengesToRender.length === 0) {
      return (
        <div className="bg-gray-50 p-6 rounded-md text-center">
          <p className="text-gray-600">{emptyStateMessage}</p>
          <Button 
            variant="primary" 
            className="mt-4"
            onClick={() => window.location.href = '/advocate/challenges'}
          >
            Browse Challenges
          </Button>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {challengesToRender.map((challenge) => (
          <div key={challenge.challengeId} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
            <ChallengeCard
              title={challenge.title}
              description={challenge.description}
              imageUrl={challenge.imageUrl || undefined}
              category={challenge.category || 'Community'}
              points={challenge.pointsValue}
              onClick={() => window.location.href = `/advocate/challenges/${challenge.challengeId}`}
              difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard' || 'medium'}
              estimatedTime={challenge.estimatedTime || challenge.pointsValue < 100 ? '< 30 min' : challenge.pointsValue < 300 ? '1-2 hours' : '3+ hours'}
              isRecommended={challenge.challengeId === recommendedChallenge?.challengeId}
            />
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
              <Button 
                variant="primary"
                className="w-full"
                onClick={() => window.location.href = `/advocate/challenges/${challenge.challengeId}`}
              >
                {activeTab === 'in-progress' ? 'View Progress' : 
                activeTab === 'completed' ? 'View Details' : 'Start Challenge'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  const renderRecommendedChallenge = () => {
    if (!recommendedChallenge) return null;
    
    return (
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <Typography variant="h2">
            Recommended for You
          </Typography>
        </div>
        
        <div className="bg-gradient-to-r from-navy-50 to-teal-50 p-1 rounded-lg shadow-sm">
          <div className="bg-white rounded-lg p-4">
            <div className="flex flex-col md:flex-row gap-4">
              {recommendedChallenge.imageUrl && (
                <div className="md:w-1/4">
                  <div 
                    className="h-48 md:h-full w-full bg-cover bg-center rounded-lg" 
                    style={{ backgroundImage: `url(${recommendedChallenge.imageUrl})` }}
                  />
                </div>
              )}
              
              <div className="flex-1">
                <div className="flex flex-col h-full">
                  <div className="mb-2">
                    <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-teal-100 text-teal-800 mb-2">
                      {recommendedChallenge.category || 'Community'}
                    </span>
                    <span className="inline-block ml-2 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                      {recommendedChallenge.pointsValue} points
                    </span>
                  </div>
                  
                  <Typography variant="h3" className="mb-2">
                    {recommendedChallenge.title}
                  </Typography>
                  
                  <Typography variant="body1" color="#4B5563" className="mb-4">
                    {recommendedChallenge.description}
                  </Typography>
                  
                  <div className="mt-auto">
                    <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-md mb-4">
                      <Typography variant="subtitle2" className="text-yellow-800">
                        <span className="font-bold">Why we recommend this: </span>
                        {recommendedChallenge.recommendationReason}
                      </Typography>
                    </div>
                    
                    <Button 
                      variant="primary"
                      onClick={() => window.location.href = `/advocate/challenges/${recommendedChallenge.challengeId}`}
                      className="w-full md:w-auto"
                    >
                      Start This Challenge
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <AdvocateHeader 
        profile={profile || {
          userId: userId,
          name: 'Advocate',
          email: '',
          advocacyLevel: 'Loading...',
          totalPoints: 0,
          unlockedRewards: 0
        }} 
        isLoading={profileLoading} 
      />
      
      <div className="container mx-auto py-8 px-4">
        {!statsLoading && renderNextBestActionCard()}
        
        {!statsLoading && renderProgressBar()}
        
        {recommendedChallenge && renderRecommendedChallenge()}
        
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <Typography variant="h2">
              My Challenges
            </Typography>
            <div className="flex space-x-2">
              <Button variant="text" onClick={() => window.location.href = '/advocate/submissions'}>
                View All Submissions
              </Button>
            </div>
          </div>
          
          {renderTabButtons()}
          
          {renderChallengesByTab()}
        </div>
        
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <Typography variant="h2">
              Featured Challenges
            </Typography>
            <Button variant="text" onClick={() => window.location.href = '/advocate/challenges'}>
              View All Challenges
            </Button>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <LoadingContainer isLoading={true} overlay={false}>
                <span></span>
              </LoadingContainer>
            </div>
          ) : error ? (
            renderErrorElement()
          ) : featuredChallenges.length === 0 ? (
            renderEmptyElement()
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredChallenges.map((challenge) => (
                <div key={challenge.challengeId} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  <ChallengeCard
                    key={challenge.challengeId}
                    title={challenge.title}
                    description={challenge.description}
                    imageUrl={challenge.imageUrl || undefined}
                    category={challenge.category || 'Community'}
                    points={challenge.pointsValue}
                    onClick={() => window.location.href = `/advocate/challenges/${challenge.challengeId}`}
                    difficulty={challenge.difficulty as 'easy' | 'medium' | 'hard' || 'medium'}
                    estimatedTime={challenge.estimatedTime || challenge.pointsValue < 100 ? '< 30 min' : challenge.pointsValue < 300 ? '1-2 hours' : '3+ hours'}
                    isRecommended={challenge.challengeId === recommendedChallenge?.challengeId}
                  />
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-100">
                    <Button 
                      variant="primary"
                      className="w-full"
                      onClick={() => window.location.href = `/advocate/challenges/${challenge.challengeId}`}
                    >
                      Start Challenge
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="mb-8">
          <div className="p-6 bg-navy-50 rounded-lg border border-navy-100">
            <div className="flex flex-col md:flex-row items-center justify-between">
              <div className="mb-4 md:mb-0">
                <Typography variant="h3" className="mb-2">Earn more points, unlock rewards</Typography>
                <Typography variant="body1">Browse all challenges to find more ways to earn points and advance your advocacy level.</Typography>
              </div>
              <Button 
                variant="primary"
                onClick={() => window.location.href = '/advocate/challenges'}
              >
                Browse All Challenges
              </Button>
            </div>
          </div>
        </div>
        
        {/* Onboarding Modal */}
        {showOnboarding && userId && (
          <OnboardingModal 
            isOpen={showOnboarding}
            onClose={handleSkipOnboarding}
            userId={userId}
            onComplete={handleOnboardingComplete}
          />
        )}
      </div>
    </div>
  );
};

export default AdvocateDashboard; 
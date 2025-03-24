import React, { useEffect, useState } from 'react';
import { getUserSubmissions, ChallengeSubmission } from '../../services/challenges';
import { Typography, Button } from '../../components/base';
import { LoadingContainer } from '../../components/shared';
import { AdvocateHeader } from '../../components/features/advocate';
import { getAdvocateProfile, AdvocateProfile } from '../../services/users';
import { getCurrentUserId } from '../../services/auth';

const SubmissionsPage: React.FC = () => {
  const [submissions, setSubmissions] = useState<ChallengeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<AdvocateProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const userId = getCurrentUserId();
        console.log('Submissions page - current user ID:', userId);
        
        // Load profile data
        try {
          const profileData = await getAdvocateProfile(userId);
          console.log('Advocate profile loaded:', profileData);
          setProfile(profileData);
        } catch (err) {
          console.error('Error loading advocate profile:', err);
        } finally {
          setProfileLoading(false);
        }
        
        // Load submissions data
        console.log('About to fetch user submissions');
        const userSubmissions = await getUserSubmissions();
        console.log('Submissions received:', userSubmissions);
        setSubmissions(userSubmissions);
        setLoading(false);
      } catch (err) {
        console.error('Error loading user submissions:', err);
        setError('Failed to load your submissions. Please try again later.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case 'rejected':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case 'pending':
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-600" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const getActionButton = (submission: ChallengeSubmission) => {
    if (submission.verificationStatus === 'pending') {
      return (
        <Button
          variant="text"
          className="text-navy-600 hover:text-navy-800"
          onClick={() => window.location.href = '/advocate/challenges'}
        >
          Check Later
        </Button>
      );
    } else if (submission.verificationStatus === 'rejected') {
      return (
        <Button
          variant="primary"
          onClick={() => window.location.href = `/advocate/challenges/${submission.challengeId}`}
          className="bg-red-600 hover:bg-red-700"
        >
          Try Again
        </Button>
      );
    } else {
      return (
        <Button
          variant="primary"
          onClick={() => window.location.href = `/advocate/challenges`}
        >
          Find More Challenges
        </Button>
      );
    }
  };

  const getNextStepText = (submission: ChallengeSubmission) => {
    if (submission.verificationStatus === 'pending') {
      return "Your submission is being reviewed. We'll update you soon!";
    } else if (submission.verificationStatus === 'rejected') {
      return "Your submission was not approved. See admin feedback below and try again.";
    } else {
      return `Congratulations! You earned ${submission.pointsAwarded} points for this challenge.`;
    }
  };

  const filteredSubmissions = () => {
    if (filter === 'all') {
      return submissions;
    }
    return submissions.filter(sub => sub.verificationStatus === filter);
  };

  const pendingCount = submissions.filter(s => s.verificationStatus === 'pending').length;
  const approvedCount = submissions.filter(s => s.verificationStatus === 'approved').length;
  const rejectedCount = submissions.filter(s => s.verificationStatus === 'rejected').length;

  const renderFilterButtons = () => {
    return (
      <div className="flex flex-wrap gap-2 mb-6">
        <Button 
          variant={filter === 'all' ? 'primary' : 'secondary'}
          className={filter === 'all' ? '' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}
          onClick={() => setFilter('all')}
        >
          All ({submissions.length})
        </Button>
        <Button 
          variant={filter === 'pending' ? 'primary' : 'secondary'}
          className={filter === 'pending' ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'}
          onClick={() => setFilter('pending')}
        >
          Pending ({pendingCount})
        </Button>
        <Button 
          variant={filter === 'approved' ? 'primary' : 'secondary'}
          className={filter === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-green-100 text-green-800 hover:bg-green-200'}
          onClick={() => setFilter('approved')}
        >
          Approved ({approvedCount})
        </Button>
        <Button 
          variant={filter === 'rejected' ? 'primary' : 'secondary'}
          className={filter === 'rejected' ? 'bg-red-600 hover:bg-red-700' : 'bg-red-100 text-red-800 hover:bg-red-200'}
          onClick={() => setFilter('rejected')}
        >
          Rejected ({rejectedCount})
        </Button>
      </div>
    );
  };

  const renderContent = () => {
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
      return (
        <div className="bg-red-50 p-4 rounded-md">
          <p className="text-red-700">{error}</p>
        </div>
      );
    }

    if (submissions.length === 0) {
      return (
        <div className="bg-gray-50 p-8 rounded-lg shadow-sm text-center">
          <div className="w-16 h-16 bg-navy-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-navy-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <Typography variant="h4" className="mb-2">
            Start Your Advocacy Journey
          </Typography>
          <Typography variant="body1" className="text-gray-600 mb-6 max-w-md mx-auto">
            You haven't submitted any challenges yet. Complete challenges to earn points and unlock rewards.
          </Typography>
          <Button 
            variant="primary" 
            onClick={() => window.location.href = '/advocate/challenges'}
            className="px-6 py-3"
          >
            Browse Available Challenges
          </Button>
        </div>
      );
    }

    const filtered = filteredSubmissions();
    
    if (filtered.length === 0) {
      return (
        <div className="bg-gray-50 p-6 rounded-md text-center">
          <Typography variant="body1" className="text-gray-600 mb-4">
            No {filter} submissions found.
          </Typography>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {filtered.map((submission) => (
          <div key={submission.completionId} className="bg-white shadow-sm rounded-lg overflow-hidden border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center border-b border-gray-100 bg-gray-50 px-6 py-3">
              <div className="flex items-center">
                {getStatusIcon(submission.verificationStatus)}
                <span 
                  className={`ml-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(submission.verificationStatus)}`}
                >
                  {submission.verificationStatus.charAt(0).toUpperCase() + submission.verificationStatus.slice(1)}
                </span>
              </div>
              <div className="ml-auto text-sm text-gray-500">
                Submitted {formatDate(submission.submissionDate)}
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex flex-col md:flex-row justify-between mb-4">
                <div>
                  <Typography variant="h4" className="mb-1">
                    {submission.challenge?.title || 'Untitled Challenge'}
                  </Typography>
                  <Typography variant="body2" color="#6B7280">
                    {submission.challenge?.category || 'Miscellaneous'} Challenge
                  </Typography>
                </div>
              </div>
              
              <div className="p-4 rounded-lg border border-gray-100 mb-4 bg-gray-50">
                <Typography variant="subtitle2" className="text-navy-600 mb-2">
                  Next Steps:
                </Typography>
                <Typography variant="body1">
                  {getNextStepText(submission)}
                </Typography>
              </div>
              
              <div className="border-t border-gray-200 pt-4 mb-4">
                <Typography variant="subtitle2" color="#6B7280" className="mb-1">
                  Your Submission:
                </Typography>
                <a 
                  href={submission.proofLink} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 break-words"
                >
                  {submission.proofLink}
                </a>
              </div>
              
              {submission.userFeedback && (
                <div className="mb-4">
                  <Typography variant="subtitle2" color="#6B7280" className="mb-1">
                    Your Comments:
                  </Typography>
                  <Typography variant="body2">
                    {submission.userFeedback}
                  </Typography>
                </div>
              )}
              
              {submission.adminNotes && submission.verificationStatus !== 'pending' && (
                <div className="bg-gray-50 p-4 rounded-md mb-4 border border-gray-200">
                  <Typography variant="subtitle2" color="#6B7280" className="mb-1">
                    Admin Feedback:
                  </Typography>
                  <Typography variant="body2">
                    {submission.adminNotes}
                  </Typography>
                </div>
              )}
              
              {submission.verificationStatus === 'approved' && (
                <div className="flex items-center mt-4 mb-4 text-green-600 font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>
                    {submission.pointsAwarded} points awarded
                  </span>
                </div>
              )}
              
              <div className="flex justify-end mt-4">
                {getActionButton(submission)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <AdvocateHeader 
        profile={profile || {
          userId: '',
          name: 'Advocate',
          email: '',
          advocacyLevel: 'Loading...',
          totalPoints: 0,
          unlockedRewards: 0
        }} 
        isLoading={profileLoading} 
      />
      
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <Typography variant="h2">
              My Submissions
            </Typography>
            <Button 
              variant="primary" 
              onClick={() => window.location.href = '/advocate/challenges'}
            >
              Find New Challenges
            </Button>
          </div>
          
          {!loading && submissions.length > 0 && renderFilterButtons()}
          
          {renderContent()}
          
          {!loading && submissions.length > 0 && (
            <div className="mt-8 p-6 bg-navy-50 rounded-lg border border-navy-100">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <div className="mb-4 md:mb-0">
                  <Typography variant="h4" className="mb-2">Ready for your next challenge?</Typography>
                  <Typography variant="body1">Continue your advocacy journey by finding new challenges to complete.</Typography>
                </div>
                <Button 
                  variant="primary"
                  onClick={() => window.location.href = '/advocate/challenges'}
                >
                  Browse Challenges
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubmissionsPage; 
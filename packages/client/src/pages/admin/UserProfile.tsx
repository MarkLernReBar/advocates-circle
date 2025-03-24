import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Typography from '../../components/base/Typography';
import Card from '../../components/shared/Card';
import { Button, Tabs, Tab } from '../../components/base';
import { LoadingContainer } from '../../components/shared';
import { getUserById, User } from '../../services/users';

const UserProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchUser = async () => {
      if (!userId) return;
      
      setLoading(true);
      try {
        const userData = await getUserById(userId);
        setUser(userData);
      } catch (err) {
        console.error('Error loading user:', err);
        setError('Failed to load user details. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchUser();
  }, [userId]);

  if (loading) {
    return (
      <LoadingContainer isLoading={true} overlay={false}>
        <div className="h-64"></div>
      </LoadingContainer>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="p-6 bg-red-50 text-red-700 rounded-md">
          <Typography variant="body1">{error}</Typography>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => navigate('/admin/users')}
          >
            Back to Users
          </Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="p-6 bg-gray-50 text-gray-700 rounded-md">
          <Typography variant="body1">User not found</Typography>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => navigate('/admin/users')}
          >
            Back to Users
          </Button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <button 
            onClick={() => navigate('/admin/users')}
            className="mr-3 p-1 rounded hover:bg-gray-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <Typography variant="h2">User Profile</Typography>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="secondary"
            onClick={() => {
              // Functionality to impersonate user
              alert('Impersonate user feature not implemented yet');
            }}
          >
            Impersonate
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              // Edit user functionality
              alert('Edit user feature not implemented yet');
            }}
          >
            Edit Profile
          </Button>
        </div>
      </div>

      {/* User Header Card */}
      <Card elevation="medium" className="mb-6">
        <Card.Content>
          <div className="flex items-center">
            <div className="mr-6">
              <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100">
                <img
                  src={user.profileImage || `https://ui-avatars.com/api/?name=${user.name.replace(/ /g, '+')}&size=96`}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div>
              <Typography variant="h3">{user.name}</Typography>
              <Typography variant="body1" color="textSecondary" className="mt-1">
                {user.email}
              </Typography>
              <div className="mt-2 flex items-center">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  user.role === 'admin' 
                    ? 'bg-purple-100 text-purple-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {user.role === 'admin' ? 'Admin' : 'Advocate'}
                </span>
                
                {user.isActive ? (
                  <span className="inline-flex ml-2 items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                ) : (
                  <span className="inline-flex ml-2 items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                    Inactive
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card.Content>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview" label="Overview" />
        <Tab value="submissions" label="Submissions" />
        <Tab value="rewards" label="Rewards" />
        <Tab value="activity" label="Activity" />
      </Tabs>

      <div className="mt-6">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <Card elevation="medium">
              <Card.Content>
                <Typography variant="h4" className="mb-4">Basic Information</Typography>
                
                <div className="space-y-4">
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Full Name</Typography>
                    <Typography variant="body1">{user.name}</Typography>
                  </div>
                  
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Email</Typography>
                    <Typography variant="body1">{user.email}</Typography>
                  </div>
                  
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Role</Typography>
                    <Typography variant="body1">{user.role === 'admin' ? 'Administrator' : 'Advocate'}</Typography>
                  </div>
                  
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Access Level</Typography>
                    <Typography variant="body1">{user.accessLevel || 'Regular'}</Typography>
                  </div>
                </div>
              </Card.Content>
            </Card>
            
            {/* Activity Info */}
            <Card elevation="medium">
              <Card.Content>
                <Typography variant="h4" className="mb-4">Activity & Dates</Typography>
                
                <div className="space-y-4">
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Account Created</Typography>
                    <Typography variant="body1">{formatDate(user.createdAt)}</Typography>
                  </div>
                  
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Last Login</Typography>
                    <Typography variant="body1">{formatDate(user.lastLoginAt)}</Typography>
                  </div>
                  
                  <div>
                    <Typography variant="subtitle2" color="textSecondary">Onboarding Completed</Typography>
                    <Typography variant="body1">
                      {user.onboardingCompleted ? 
                        formatDate(user.onboardingCompletedAt) : 
                        <span className="text-yellow-600">Not Completed</span>
                      }
                    </Typography>
                  </div>
                </div>
              </Card.Content>
            </Card>

            {/* Statistics */}
            <Card elevation="medium">
              <Card.Content>
                <Typography variant="h4" className="mb-4">Statistics</Typography>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-md">
                    <Typography variant="subtitle2" color="textSecondary">Total Submissions</Typography>
                    <Typography variant="h3" className="text-blue-700">
                      {user.stats?.totalSubmissions || 0}
                    </Typography>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-md">
                    <Typography variant="subtitle2" color="textSecondary">Approved</Typography>
                    <Typography variant="h3" className="text-green-700">
                      {user.stats?.approvedSubmissions || 0}
                    </Typography>
                  </div>
                  
                  <div className="bg-yellow-50 p-4 rounded-md">
                    <Typography variant="subtitle2" color="textSecondary">Pending</Typography>
                    <Typography variant="h3" className="text-yellow-700">
                      {user.stats?.pendingSubmissions || 0}
                    </Typography>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-md">
                    <Typography variant="subtitle2" color="textSecondary">Total Points</Typography>
                    <Typography variant="h3" className="text-purple-700">
                      {user.stats?.totalPoints || 0}
                    </Typography>
                  </div>
                </div>
              </Card.Content>
            </Card>
            
            {/* Social Info */}
            <Card elevation="medium">
              <Card.Content>
                <Typography variant="h4" className="mb-4">Social & External Links</Typography>
                
                {!user.social || Object.keys(user.social || {}).length === 0 ? (
                  <Typography variant="body2" color="textSecondary">
                    No social links provided
                  </Typography>
                ) : (
                  <div className="space-y-4">
                    {user.social?.github && (
                      <div className="flex items-center">
                        <svg className="h-5 w-5 mr-2 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.165 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.699 1.028 1.592 1.028 2.683 0 3.841-2.337 4.687-4.565 4.935.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12c0-5.523-4.477-10-10-10z" clipRule="evenodd" />
                        </svg>
                        <a href={`https://github.com/${user.social.github}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          {user.social.github}
                        </a>
                      </div>
                    )}
                    
                    {user.social?.twitter && (
                      <div className="flex items-center">
                        <svg className="h-5 w-5 mr-2 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                        </svg>
                        <a href={`https://twitter.com/${user.social.twitter}`} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          @{user.social.twitter}
                        </a>
                      </div>
                    )}
                    
                    {user.social?.linkedin && (
                      <div className="flex items-center">
                        <svg className="h-5 w-5 mr-2 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                        </svg>
                        <a href={user.social.linkedin} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          LinkedIn Profile
                        </a>
                      </div>
                    )}
                    
                    {user.social?.website && (
                      <div className="flex items-center">
                        <svg className="h-5 w-5 mr-2 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <a href={user.social.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          {user.social.website}
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </Card.Content>
            </Card>
          </div>
        )}
        
        {activeTab === 'submissions' && (
          <Card elevation="medium">
            <Card.Content>
              <Typography variant="h4" className="mb-4">User Submissions</Typography>
              
              <div className="text-center py-10">
                <Typography variant="body1" color="textSecondary">
                  Submission data will be loaded here
                </Typography>
                
                <Button
                  variant="secondary"
                  className="mt-4"
                >
                  View All Submissions
                </Button>
              </div>
            </Card.Content>
          </Card>
        )}
        
        {activeTab === 'rewards' && (
          <Card elevation="medium">
            <Card.Content>
              <Typography variant="h4" className="mb-4">Rewards History</Typography>
              
              <div className="text-center py-10">
                <Typography variant="body1" color="textSecondary">
                  Rewards history will be loaded here
                </Typography>
              </div>
            </Card.Content>
          </Card>
        )}
        
        {activeTab === 'activity' && (
          <Card elevation="medium">
            <Card.Content>
              <Typography variant="h4" className="mb-4">Activity Log</Typography>
              
              <div className="text-center py-10">
                <Typography variant="body1" color="textSecondary">
                  Activity log will be loaded here
                </Typography>
              </div>
            </Card.Content>
          </Card>
        )}
      </div>
    </div>
  );
};

export default UserProfilePage; 
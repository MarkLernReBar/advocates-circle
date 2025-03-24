/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// Remove unused import
// import { logout } from '../../services/auth';
import Typography from '../../components/base/Typography';
import Card from '../../components/shared/Card';
import Button from '../../components/base/Button';
import { getPendingSubmissions, ChallengeSubmission } from '../../services/challenges';
import { getUserStats } from '../../services/users';
import { LoadingContainer } from '../../components/shared';

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'challenges' | 'users'>('challenges');
  const [pendingSubmissions, setPendingSubmissions] = useState<ChallengeSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Add user stats state
  const [userStats, setUserStats] = useState<{
    totalUsers: number;
    activeUsers: number;
    newUsers: number;
  }>({
    totalUsers: 0,
    activeUsers: 0,
    newUsers: 0
  });
  const [userStatsLoading, setUserStatsLoading] = useState(true);
  const [userStatsError, setUserStatsError] = useState<string | null>(null);
  
  useEffect(() => {
    const fetchPendingSubmissions = async () => {
      try {
        setLoading(true);
        console.log('Fetching pending submissions...');
        const submissions = await getPendingSubmissions();
        console.log('Pending submissions loaded:', submissions);
        setPendingSubmissions(submissions);
        setLoading(false);
      } catch (err) {
        console.error('Error loading pending submissions:', err);
        setError('Failed to load pending submissions');
        setLoading(false);
      }
    };

    fetchPendingSubmissions();
  }, []);
  
  // Add effect to fetch user stats when users tab is active
  useEffect(() => {
    if (activeTab === 'users') {
      const fetchUserStats = async () => {
        try {
          setUserStatsLoading(true);
          console.log('Fetching user statistics...');
          const stats = await getUserStats();
          console.log('User stats loaded:', stats);
          setUserStats(stats);
          setUserStatsLoading(false);
        } catch (err) {
          console.error('Error loading user statistics:', err);
          setUserStatsError('Failed to load user statistics');
          setUserStatsLoading(false);
        }
      };
      
      fetchUserStats();
    }
  }, [activeTab]);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };
  
  return (
    <div className="container mx-auto">
      {/* Tab Navigation */}
      <div className="border-b border-neutral-200 mb-6">
        <nav className="flex -mb-px">
          <button
            onClick={() => setActiveTab('challenges')}
            className={`py-4 px-6 inline-flex items-center ${
              activeTab === 'challenges'
                ? `border-b-2 border-primary-main text-primary-main font-medium`
                : `text-neutral-500 hover:text-neutral-700 hover:border-neutral-300`
            }`}
          >
            <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Challenge Management
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-4 px-6 inline-flex items-center ${
              activeTab === 'users'
                ? `border-b-2 border-primary-main text-primary-main font-medium`
                : `text-neutral-500 hover:text-neutral-700 hover:border-neutral-300`
            }`}
          >
            <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            User Management
          </button>
        </nav>
      </div>

      {/* Challenge Management Tab */}
      {activeTab === 'challenges' && (
        <div className="mt-6">
          <div className="flex justify-between items-center mb-6">
            <Typography variant="h2">Challenge Management</Typography>
            <Link to="/admin/challenges">
              <Button variant="primary">Create Challenge</Button>
            </Link>
          </div>
          
          <Card elevation="medium" className="overflow-hidden">
            <Card.Content>
              <Typography variant="h3" gutterBottom>
                Pending Challenge Reviews
              </Typography>
              
              <div className="overflow-x-auto">
                {loading ? (
                  <LoadingContainer isLoading={true} overlay={false}>
                    <div className="h-24"></div>
                  </LoadingContainer>
                ) : error ? (
                  <div className="p-4 text-red-700 bg-red-100 rounded">
                    {error}
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-neutral-200">
                    <thead className="bg-neutral-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                          User
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                          Challenge
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                          Submission Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-neutral-200">
                      {pendingSubmissions.length > 0 ? (
                        pendingSubmissions.map((submission) => (
                          <tr key={submission.completionId}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                              {submission.user?.name || 'Unknown User'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                              {submission.challenge?.title || 'Unknown Challenge'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                              {formatDate(submission.submissionDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                              <Link to={`/admin/approvals`} className="text-blue-600 hover:text-blue-900">
                                Review
                              </Link>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500" colSpan={4}>
                            No pending challenge reviews.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </Card.Content>
          </Card>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === 'users' && (
        <div className="mt-6">
          <div className="flex justify-between items-center mb-6">
            <Typography variant="h2">User Management</Typography>
            <Link to="/admin/users">
              <Button variant="primary">Manage Users</Button>
            </Link>
          </div>
          
          <Card elevation="medium">
            <Card.Content>
              <Typography variant="h3" gutterBottom>
                User Stats
              </Typography>
              {userStatsLoading ? (
                <LoadingContainer isLoading={true} overlay={false}>
                  <div className="h-24"></div>
                </LoadingContainer>
              ) : userStatsError ? (
                <div className="p-4 text-red-700 bg-red-100 rounded">
                  {userStatsError}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <Typography variant="subtitle2" color="primary" className="font-medium">
                      Total Users
                    </Typography>
                    <Typography variant="h2" color="primary" className="mt-2">
                      {userStats.totalUsers}
                    </Typography>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <Typography variant="subtitle2" color="primary" className="font-medium">
                      Active Users
                    </Typography>
                    <Typography variant="h2" color="primary" className="mt-2">
                      {userStats.activeUsers}
                    </Typography>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <Typography variant="subtitle2" color="secondary" className="font-medium">
                      New Users (7 days)
                    </Typography>
                    <Typography variant="h2" color="secondary" className="mt-2">
                      {userStats.newUsers}
                    </Typography>
                  </div>
                </div>
              )}
            </Card.Content>
          </Card>
          
          {/* Users list section */}
          <Card elevation="medium" className="mt-6">
            <Card.Content>
              <div className="flex justify-between items-center mb-4">
                <Typography variant="h3" gutterBottom>
                  Recent Users
                </Typography>
                <Link to="/admin/users" className="text-blue-600 hover:text-blue-900 text-sm">
                  View All Users
                </Link>
              </div>
              
              {userStatsLoading ? (
                <LoadingContainer isLoading={true} overlay={false}>
                  <div className="h-24"></div>
                </LoadingContainer>
              ) : userStatsError ? (
                <div className="p-4 text-red-700 bg-red-100 rounded">
                  {userStatsError}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Typography variant="body1" color="textSecondary">
                    Navigate to the Users page to manage all users
                  </Typography>
                </div>
              )}
            </Card.Content>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard; 
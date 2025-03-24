import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../../services/auth';
import { InviteForm, InvitesList } from '../../components/features/admin';
import { getUsers, User as UserType } from '../../services/users';
import { LoadingContainer } from '../../components/shared';
import Typography from '../../components/base/Typography';
import Card from '../../components/shared/Card';
import { Button } from '../../components/base';

const UsersPage: React.FC = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const navigate = useNavigate();
  
  // Fetch users when component mounts
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        console.log('Fetching users...');
        const userData = await getUsers();
        console.log('Users loaded:', userData);
        setUsers(userData);
        setLoading(false);
      } catch (err) {
        console.error('Error loading users:', err);
        setError('Failed to load users. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchUsers();
  }, [refreshTrigger]);
  
  // Callback for when an invite is sent to refresh the invites list
  const handleInviteSent = () => {
    setRefreshTrigger(prev => prev + 1);
    setShowInviteForm(false);
  };

  const handleLogout = () => {
    logout();
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const viewUserProfile = (userId: string) => {
    navigate(`/admin/users/${userId}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h2">User Management</Typography>
        <Button 
          variant="primary" 
          onClick={() => setShowInviteForm(true)}
          className="px-6 py-2 text-white bg-primary-main hover:bg-primary-dark shadow-md"
        >
          <span className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z" />
            </svg>
            Invite New User
          </span>
        </Button>
      </div>
      
      {/* Modal for Invite Form */}
      {showInviteForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center border-b px-6 py-4">
              <Typography variant="h3">Invite New User</Typography>
              <button 
                onClick={() => setShowInviteForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              <InviteForm onInviteSent={handleInviteSent} />
            </div>
          </div>
        </div>
      )}
      
      {/* Invites List Section */}
      <Card elevation="medium" className="mb-8">
        <Card.Content>
          <div className="flex justify-between items-center mb-4">
            <div>
              <Typography variant="h3">Recent Invitations</Typography>
              <Typography variant="body2" color="textSecondary">
                Track and manage sent invitations
              </Typography>
            </div>
          </div>
          <InvitesList refreshTrigger={refreshTrigger} />
        </Card.Content>
      </Card>
      
      {/* Users List Section */}
      <div className="mt-8">
        <Typography variant="h3" className="mb-4">Users</Typography>
        
        <Card elevation="medium" className="overflow-hidden">
          {loading ? (
            <LoadingContainer isLoading={true} overlay={false}>
              <div className="h-32"></div>
            </LoadingContainer>
          ) : error ? (
            <div className="p-6 text-red-700 bg-red-100 rounded">
              <Typography>{error}</Typography>
            </div>
          ) : users.length === 0 ? (
            <div className="p-6 text-center">
              <Typography variant="body1" color="textSecondary">
                No users found.
              </Typography>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Login
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr 
                      key={user.userId} 
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() => viewUserProfile(user.userId)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img
                              className="h-10 w-10 rounded-full"
                              src={user.profileImage || `https://ui-avatars.com/api/?name=${user.name.replace(/ /g, '+')}`}
                              alt=""
                            />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800' 
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {user.role === 'admin' ? 'Admin' : 'Advocate'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(user.lastLoginAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                        <button 
                          className="text-indigo-600 hover:text-indigo-900 mr-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            viewUserProfile(user.userId);
                          }}
                        >
                          View Profile
                        </button>
                        <button 
                          className="text-red-600 hover:text-red-900"
                          onClick={(e) => {
                            e.stopPropagation();
                            // Handle deactivation
                            alert('Deactivate feature not implemented yet');
                          }}
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default UsersPage; 
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCurrentUser, logout } from '../../services/auth';

interface User {
  userId: string;
  name: string;
  email: string;
  role: string;
  points?: number;
  bio?: string;
  completedChallenges?: number;
}

const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const userData = await getCurrentUser();
        console.log('User profile:', userData);
        setUser(userData);
        setLoading(false);
      } catch (err) {
        console.error('Error loading user profile:', err);
        setError('Failed to load your profile. Please try again later.');
        setLoading(false);
      }
    };

    loadUserProfile();
  }, []);

  const handleLogout = () => {
    logout();
  };

  // For demo purposes, use a mock user if the API call fails
  const mockUser: User = {
    userId: '123',
    name: 'Demo User',
    email: 'demo@example.com',
    role: 'advocate',
    points: 250,
    bio: 'This is a mock profile for demonstration purposes.',
    completedChallenges: 5
  };

  const displayUser = user || mockUser;

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
          <div className="flex items-center space-x-4">
            <Link to="/advocate" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
            <Link to="/advocate/challenges" className="text-gray-600 hover:text-gray-900">Challenges</Link>
            <button 
              onClick={handleLogout}
              className="text-red-600 hover:text-red-800"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="text-center py-12">
            <div className="loading-indicator mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your profile...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-md">
            <p className="text-red-700">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Profile Card */}
            <div className="md:col-span-1">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-center mb-6">
                  <div className="h-24 w-24 rounded-full bg-blue-100 mx-auto mb-4 flex items-center justify-center">
                    <span className="text-4xl text-blue-600">
                      {displayUser.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold">{displayUser.name}</h2>
                  <p className="text-gray-600">{displayUser.email}</p>
                </div>
                
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">Role:</span>
                    <span className="font-medium">{displayUser.role.charAt(0).toUpperCase() + displayUser.role.slice(1)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">Points:</span>
                    <span className="font-medium">{displayUser.points || 0}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-gray-600">Challenges Completed:</span>
                    <span className="font-medium">{displayUser.completedChallenges || 0}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Profile Details */}
            <div className="md:col-span-2">
              <div className="bg-white p-6 rounded-lg shadow mb-6">
                <h3 className="text-lg font-semibold mb-4">Profile Information</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <p className="text-gray-600 bg-gray-50 p-3 rounded-md min-h-[100px]">
                      {displayUser.bio || 'No bio available'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-6">
                  <button className="btn-primary">Edit Profile</button>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-4">Account Settings</h3>
                
                <div className="space-y-4">
                  <button className="btn-secondary w-full justify-center">Change Password</button>
                  <button className="btn-secondary w-full justify-center">Notification Settings</button>
                  <button className="btn-danger w-full justify-center">Delete Account</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProfilePage; 
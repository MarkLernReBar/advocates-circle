import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated, isAdmin, createTestLogin } from '../../services/auth';

const HomeRedirect: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState<string | null>(null);

  useEffect(() => {
    // Check if already authenticated
    if (isAuthenticated()) {
      // Redirect based on role
      setDestination(isAdmin() ? '/admin' : '/advocate');
    } else {
      // If not authenticated, redirect to login
      setDestination('/login');
    }

    // For demo purposes, uncomment to auto-login as admin
    // createTestLogin('admin');
    // setDestination('/admin');

    // For demo purposes, uncomment to auto-login as user
    // createTestLogin('user');
    // setDestination('/advocate');

    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="mb-4">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
          <p className="text-gray-600">Loading application...</p>
        </div>
      </div>
    );
  }

  return destination ? <Navigate to={destination} replace /> : null;
};

export default HomeRedirect; 
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, createTestLogin } from '../services/auth';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Email and password are required');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const user = await login({ email, password });
      console.log('Login successful', user);
      
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/advocate');
      }
    } catch (err: Error | unknown) {
      console.error('Login failed', err);
      setError(
        err instanceof Error 
          ? err.message 
          : 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestLogin = (role: 'admin' | 'user') => {
    createTestLogin(role);
    if (role === 'admin') {
      navigate('/admin');
    } else {
      navigate('/advocate');
    }
  };

  // Sample users that should be in the database
  const demoUsers = [
    { email: 'admin@example.com', password: 'admin123', role: 'Admin' },
    { email: 'advocate@example.com', password: 'advocate123', role: 'Advocate' }
  ];

  const fillCredentials = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Advocates Circle</h1>
          <p className="mt-2 text-gray-600">Sign in to your account</p>
        </div>
        
        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
            {error}
          </div>
        )}
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <div>
            <button
              type="submit"
              className="w-full px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
          
          <div className="text-center text-sm">
            <p>
              Don't have an account yet?{' '}
              <a href="/register" className="text-blue-600 hover:text-blue-800">
                Create an account
              </a>
            </p>
          </div>
        </form>
        
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Development Shortcuts</h3>
          <div className="flex space-x-2 mb-4">
            <button 
              onClick={() => handleTestLogin('admin')}
              className="px-3 py-1 text-sm text-white bg-purple-600 rounded-md hover:bg-purple-700"
            >
              Login as Admin
            </button>
            <button 
              onClick={() => handleTestLogin('user')}
              className="px-3 py-1 text-sm text-white bg-green-600 rounded-md hover:bg-green-700"
            >
              Login as Advocate
            </button>
          </div>
          
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Demo Users</h4>
            {demoUsers.map((user, index) => (
              <div key={index} className="mb-2 p-2 bg-white rounded border border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium">{user.role}</p>
                    <p className="text-xs text-gray-500">Email: {user.email}</p>
                    <p className="text-xs text-gray-500">Password: {user.password}</p>
                  </div>
                  <button
                    onClick={() => fillCredentials(user.email, user.password)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Use these credentials
                  </button>
                </div>
              </div>
            ))}
            <p className="mt-3 text-xs text-gray-500">
              Note: These credentials should match the users in your development database
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage; 
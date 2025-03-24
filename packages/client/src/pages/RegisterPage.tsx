import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { register, verifyInvite, InviteVerification } from '../services/auth';

const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteVerification, setInviteVerification] = useState<InviteVerification | null>(null);
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Extract the token from URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get('token');
    
    if (token) {
      setInviteToken(token);
      verifyInviteToken(token);
    }
  }, [location]);

  // Verify the invite token
  const verifyInviteToken = async (token: string) => {
    setLoading(true);
    setError('');
    
    try {
      const verification = await verifyInvite(token);
      setInviteVerification(verification);
      
      if (verification.valid && verification.invite) {
        // Pre-fill the email field with the invited email
        setEmail(verification.invite.email);
      } else {
        setError(verification.error || 'Invalid invitation. Please contact an administrator.');
      }
    } catch (err) {
      console.error('Failed to verify invite:', err);
      setError('Failed to verify invitation. Please try again or contact an administrator.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!username || !email || !password) {
      setError('All fields are required');
      return;
    }
    
    if (password !== passwordConfirm) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    // If using invite and email doesn't match, show error
    if (inviteVerification?.valid && inviteVerification.invite && 
        email.toLowerCase() !== inviteVerification.invite.email.toLowerCase()) {
      setError('Email does not match the invited email address.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Register user with or without invite token
      const result = await register({ 
        username, 
        email, 
        password,
        token: inviteToken || undefined 
      });
      
      console.log('Registration successful', result);
      
      // Navigate to the appropriate dashboard based on user role
      if (result.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/advocate');
      }
    } catch (err: Error | unknown) {
      console.error('Registration failed', err);
      const errMessage = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      
      // Check if the error is from API response
      if (err instanceof Error && 'response' in err && (err as any).response?.data?.error) {
        setError((err as any).response.data.error);
      } else {
        setError(errMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Advocates Circle</h1>
          {!inviteToken ? (
            <p className="mt-2 text-gray-600">Create your account</p>
          ) : inviteVerification?.valid ? (
            <div className="mt-2">
              <p className="text-green-600 font-medium">You've been invited to join!</p>
              {inviteVerification.invite?.message && (
                <p className="mt-1 text-sm text-gray-700 p-3 bg-gray-50 rounded">
                  {inviteVerification.invite.message}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-2 text-red-600">Invalid invitation</p>
          )}
        </div>
        
        {error && (
          <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">
            {error}
          </div>
        )}
        
        {(inviteToken && !inviteVerification?.valid) ? (
          <div className="text-center p-4">
            <p className="text-gray-700 mb-4">
              This invitation link is invalid or has expired. Please contact an administrator for a new invitation.
            </p>
            <a href="/login" className="text-blue-600 hover:text-blue-800">
              Go to Login
            </a>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="name"
                required
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            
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
                disabled={inviteVerification?.valid && !!inviteVerification.invite}
              />
              {inviteVerification?.valid && inviteVerification.invite && (
                <p className="text-xs text-gray-500 mt-1">
                  This email address cannot be changed as it is associated with your invitation.
                </p>
              )}
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <div>
              <label htmlFor="passwordConfirm" className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                id="passwordConfirm"
                name="passwordConfirm"
                type="password"
                autoComplete="new-password"
                required
                className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
              />
            </div>
            
            <div>
              <button
                type="submit"
                className="w-full px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading || (inviteToken && !inviteVerification?.valid)}
              >
                {loading ? 'Creating account...' : 'Sign Up'}
              </button>
            </div>
            
            <div className="text-center text-sm">
              <p>
                Already have an account?{' '}
                <a href="/login" className="text-blue-600 hover:text-blue-800">
                  Sign in
                </a>
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default RegisterPage; 
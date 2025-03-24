import React, { useState } from 'react';
import { createInvite } from '../../../services/users';

interface InviteFormProps {
  onInviteSent?: () => void;
}

export const InviteForm: React.FC<InviteFormProps> = ({ onInviteSent }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('advocate');
  const [message, setMessage] = useState('');
  const [accessLevel, setAccessLevel] = useState('regular');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [inviteLink, setInviteLink] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    setError('');
    setSuccess('');
    setInviteLink('');
    
    try {
      const response = await createInvite({
        email,
        role,
        message,
        accessLevel
      });
      
      setSuccess(`Invitation sent successfully to ${email}`);
      setInviteLink(response.inviteLink);
      
      // Reset form
      setEmail('');
      setMessage('');
      
      // Call the callback if provided
      if (onInviteSent) {
        onInviteSent();
      }
    } catch (err: any) {
      console.error('Failed to send invite:', err);
      setError(err.response?.data?.error || 'Failed to send invitation');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(inviteLink)
      .then(() => {
        setSuccess('Invitation link copied to clipboard!');
      })
      .catch(err => {
        console.error('Could not copy text: ', err);
      });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Invite New Advocate</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md">
          {error}
        </div>
      )}
      
      {success && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
          {success}
          
          {inviteLink && (
            <div className="mt-2">
              <div className="flex mt-1">
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-l-md text-sm"
                />
                <button
                  onClick={copyToClipboard}
                  className="px-3 py-2 bg-gray-200 border border-gray-300 border-l-0 rounded-r-md text-sm hover:bg-gray-300"
                >
                  Copy
                </button>
              </div>
              <p className="text-xs mt-1 text-gray-500">
                Share this link with the advocate. It will expire in 7 days.
              </p>
            </div>
          )}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            placeholder="advocate@example.com"
            required
          />
        </div>
        
        <div className="mb-4">
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="advocate">Advocate</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        
        <div className="mb-4">
          <label htmlFor="accessLevel" className="block text-sm font-medium text-gray-700 mb-1">
            Access Level
          </label>
          <select
            id="accessLevel"
            value={accessLevel}
            onChange={(e) => setAccessLevel(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="regular">Regular</option>
            <option value="premium">Premium</option>
            <option value="vip">VIP</option>
          </select>
        </div>
        
        <div className="mb-4">
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
            Personal Message (Optional)
          </label>
          <textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={3}
            placeholder="Add a personal message to the invitation email"
          />
        </div>
        
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Invitation'}
          </button>
        </div>
      </form>
    </div>
  );
}; 
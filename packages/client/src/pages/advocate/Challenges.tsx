import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getChallenges, Challenge } from '../../services/challenges';
import { logout } from '../../services/auth';
import Typography from '../../components/base/Typography';
import ChallengeCard from '../../components/features/challenges/ChallengeCard';
import LoadingContainer from '../../components/shared/LoadingContainer';

const ChallengesPage: React.FC = () => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadChallenges = async () => {
      try {
        const data = await getChallenges();
        setChallenges(data);
        setLoading(false);
      } catch (err) {
        console.error('Error loading challenges:', err);
        setError('Failed to load challenges. Please try again later.');
        setLoading(false);
      }
    };

    loadChallenges();
  }, []);

  const handleLogout = () => {
    logout();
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
        <p className="text-gray-600">No challenges available at this time.</p>
      </div>
    );
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Available Challenges</h1>
          <div className="flex items-center space-x-4">
            <Link to="/advocate" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
            <Link to="/advocate/profile" className="text-gray-600 hover:text-gray-900">Profile</Link>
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
        <Typography variant="h2" className="mb-6">
          Available Challenges
        </Typography>
        
        {loading ? (
          <div className="text-center py-12">
            <LoadingContainer isLoading={true} overlay={false}>
              <span></span>
            </LoadingContainer>
          </div>
        ) : error ? (
          renderErrorElement()
        ) : challenges.length === 0 ? (
          renderEmptyElement()
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {challenges.map((challenge) => (
              <ChallengeCard
                key={challenge.challengeId}
                title={challenge.title}
                description={challenge.description}
                imageUrl={challenge.imageUrl || undefined}
                category={challenge.category || 'Community'}
                points={challenge.pointsValue}
                onClick={() => window.location.href = `/advocate/challenges/${challenge.challengeId}`}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ChallengesPage; 
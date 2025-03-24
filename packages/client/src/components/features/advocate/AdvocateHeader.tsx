import React from 'react';
import { AdvocateProfile } from '@shared/types/users';
import { Typography, Button } from '../../base';

interface AdvocateHeaderProps {
  profile: AdvocateProfile;
  isLoading: boolean;
}

const AdvocateHeader: React.FC<AdvocateHeaderProps> = ({ profile, isLoading }) => {
  if (isLoading) {
    return (
      <div className="w-full bg-navy-900 p-8 rounded-[10px]">
        <div className="animate-pulse flex justify-between items-center">
          <div className="h-10 bg-navy-700 rounded w-1/3"></div>
          <div className="flex space-x-12">
            <div className="h-16 bg-navy-700 rounded w-32"></div>
            <div className="h-16 bg-navy-700 rounded w-32"></div>
            <div className="h-16 bg-navy-700 rounded w-32"></div>
          </div>
        </div>
      </div>
    );
  }

  // Extract first name from full name to display in the welcome message
  const firstName = profile.name.split(' ')[0];
  
  // Time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="w-full bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white rounded-[10px] shadow-lg">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-white">
            {getGreeting()}, <span className="text-teal-400">{firstName}</span>
          </h1>
          <p className="text-gray-300">
            You're making great progress on your advocacy journey!
          </p>
        </div>
        
        <div className="flex flex-wrap justify-center md:justify-end gap-4 mt-4 md:mt-0">
          <div className="bg-navy-800 p-4 rounded-lg text-center min-w-36 hover:bg-navy-700 transition-colors cursor-pointer group">
            <p className="text-sm text-gray-400 group-hover:text-gray-300">Advocacy Level</p>
            <p className="text-2xl font-bold text-teal-400">{profile.advocacyLevel}</p>
            <div className="text-xs text-gray-400 group-hover:text-teal-300 mt-1 flex items-center justify-center">
              <span className="underline">View Benefits</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          
          <div className="bg-navy-800 p-4 rounded-lg text-center min-w-36 hover:bg-navy-700 transition-colors cursor-pointer group">
            <p className="text-sm text-gray-400 group-hover:text-gray-300">Total points</p>
            <p className="text-2xl font-bold text-teal-400">{profile.totalPoints.toLocaleString()}</p>
            <div className="text-xs text-gray-400 group-hover:text-teal-300 mt-1 flex items-center justify-center">
              <span className="underline">View History</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          
          <div className="bg-navy-800 p-4 rounded-lg text-center min-w-36 hover:bg-navy-700 transition-colors cursor-pointer group">
            <p className="text-sm text-gray-400 group-hover:text-gray-300">Unlocked Rewards</p>
            <p className="text-2xl font-bold text-teal-400">{profile.unlockedRewards}</p>
            <div className="text-xs text-gray-400 group-hover:text-teal-300 mt-1 flex items-center justify-center">
              <span className="underline">Redeem</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvocateHeader; 
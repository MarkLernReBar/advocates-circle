import React from 'react';
// import { useTheme } from '../../theme/ThemeProvider';
import { Card } from '../../shared';
import { Typography, Button } from '../../base';

interface ChallengeCardProps {
  title: string;
  description: string;
  imageUrl?: string;
  category: string;
  points: number;
  onClick?: () => void;
  difficulty?: 'easy' | 'medium' | 'hard';
  estimatedTime?: string;
  isRecommended?: boolean;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({
  title,
  description,
  imageUrl,
  category,
  points,
  onClick,
  difficulty = 'medium',
  estimatedTime,
  isRecommended = false
}) => {
  // const { colors } = useTheme();
  
  const getDifficultyColor = () => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      case 'medium':
      default:
        return 'bg-amber-100 text-amber-800';
    }
  };
  
  const getDifficultyLabel = () => {
    switch (difficulty) {
      case 'easy':
        return 'Easy';
      case 'hard':
        return 'Hard';
      case 'medium':
      default:
        return 'Medium';
    }
  };
  
  const truncateDescription = (text: string, maxLength = 120) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };
  
  return (
    <Card variant="challenge" onClick={onClick} className="relative h-full flex flex-col">
      {isRecommended && (
        <div className="absolute top-0 right-0 z-10 bg-purple-600 text-white px-2 py-1 text-xs font-bold rounded-bl">
          Recommended
        </div>
      )}
      
      {imageUrl ? (
        <div 
          className="h-40 bg-cover bg-center" 
          style={{ backgroundImage: `url(${imageUrl})` }}
        />
      ) : (
        <div className="h-40 bg-gradient-to-r from-navy-500 to-teal-500 flex items-center justify-center">
          <Typography variant="h3" className="text-white">{category}</Typography>
        </div>
      )}
      
      <Card.Content className="flex-grow">
        <div className="flex flex-wrap gap-2 mb-2">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-navy-100 text-navy-800">
            {category}
          </span>
          
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor()}`}>
            {getDifficultyLabel()}
          </span>
          
          {estimatedTime && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              <svg className="h-3 w-3 mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              {estimatedTime}
            </span>
          )}
        </div>
        
        <Typography variant="h4" className="mb-2 line-clamp-2 h-14">
          {title}
        </Typography>
        
        <Typography 
          variant="body2" 
          color="#4B5563"
          className="mb-2 line-clamp-3"
        >
          {truncateDescription(description)}
        </Typography>
      </Card.Content>
      
      <Card.Footer className="border-t border-gray-100 pt-3 mt-auto">
        <div className="points-badge flex items-center gap-1 bg-teal-50 text-teal-700 px-2 py-1 rounded-md">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" 
                  fill="currentColor" />
          </svg>
          <span className="font-medium">{points} points</span>
        </div>
        
        <Button variant="text" onClick={onClick} className="text-navy-600 hover:text-navy-800">
          View Challenge
        </Button>
      </Card.Footer>
    </Card>
  );
};

export default ChallengeCard; 
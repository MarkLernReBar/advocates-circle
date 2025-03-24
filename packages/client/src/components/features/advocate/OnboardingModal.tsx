/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState, useEffect } from 'react';
import { updateUserProfile } from '@services/users';
import ImageUpload from '@components/shared/ImageUpload';

// Define the structure of an onboarding question
interface OnboardingQuestion {
  id: string;
  question: string;
  type: 'text' | 'select' | 'multiselect' | 'image';
  options?: string[];
  required: boolean;
}

// Sample onboarding questions (will be fetched from backend in production)
const defaultQuestions: OnboardingQuestion[] = [
  {
    id: 'name',
    question: 'What is your full name?',
    type: 'text',
    required: true,
  },
  {
    id: 'jobTitle',
    question: 'What is your job title?',
    type: 'text',
    required: true,
  },
  {
    id: 'company',
    question: 'Which company do you work for?',
    type: 'text',
    required: true,
  },
  {
    id: 'industry',
    question: 'What industry does your company operate in?',
    type: 'select',
    options: [
      'Technology',
      'Finance',
      'Healthcare',
      'Education',
      'Manufacturing',
      'Retail',
      'Other'
    ],
    required: true,
  },
  {
    id: 'companySize',
    question: 'What is the size of your company?',
    type: 'select',
    options: [
      '1-10 employees',
      '11-50 employees',
      '51-200 employees',
      '201-500 employees',
      '501-1000 employees',
      '1001+ employees'
    ],
    required: true,
  },
  {
    id: 'interests',
    question: 'What topics are you most interested in?',
    type: 'multiselect',
    options: [
      'Cloud Computing',
      'DevOps',
      'Security',
      'Data & Analytics',
      'AI & Machine Learning',
      'Serverless',
      'Mobile Development',
      'Web Development'
    ],
    required: false,
  },
  {
    id: 'profileImage',
    question: 'Upload a profile picture',
    type: 'image',
    required: false,
  }
];

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onComplete: () => void;
}

const OnboardingModal: React.FC<OnboardingModalProps> = ({ 
  isOpen, 
  onClose, 
  userId,
  onComplete
}) => {
  const [questions, _setQuestions] = useState<OnboardingQuestion[]>(defaultQuestions);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  // Fetch questions from backend (if needed)
  useEffect(() => {
    // This would fetch onboarding questions in a real implementation
    // const fetchQuestions = async () => {
    //   const response = await api.get('/onboarding/questions');
    //   _setQuestions(response.data);
    // };
    // 
    // fetchQuestions();
  }, []);
  
  if (!isOpen) return null;
  
  const currentQuestion = questions[currentStep];
  
  const handleNextStep = () => {
    // Validate current answer if required
    if (currentQuestion.required && !answers[currentQuestion.id]) {
      alert('This field is required');
      return;
    }
    
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };
  
  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const handleSkip = () => {
    // Mark current question as skipped
    setAnswers({
      ...answers,
      [currentQuestion.id]: null
    });
    
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };
  
  const handleInputChange = (value: any) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: value
    });
  };
  
  const handleSubmit = async () => {
    setIsLoading(true);
    
    try {
      // Convert answers to profile data format
      const profileData = {
        name: answers.name,
        jobTitle: answers.jobTitle,
        company: answers.company,
        industry: answers.industry,
        companySize: answers.companySize,
        interests: answers.interests,
        profileImage: answers.profileImage,
        hasCompletedOnboarding: true
      };
      
      // Update user profile with onboarding data
      await updateUserProfile(userId, profileData);
      onComplete();
    } catch (error) {
      console.error('Failed to save onboarding data:', error);
      alert('Failed to save your profile information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const renderInputField = () => {
    switch (currentQuestion.type) {
      case 'text':
        return (
          <input
            type="text"
            value={answers[currentQuestion.id] || ''}
            onChange={(e) => handleInputChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Your answer"
          />
        );
        
      case 'select':
        return (
          <select
            value={answers[currentQuestion.id] || ''}
            onChange={(e) => handleInputChange(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select an option</option>
            {currentQuestion.options?.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
        
      case 'multiselect':
        return (
          <div className="space-y-2">
            {currentQuestion.options?.map((option) => {
              const selectedOptions = answers[currentQuestion.id] || [];
              const isSelected = selectedOptions.includes(option);
              
              return (
                <div key={option} className="flex items-center">
                  <input
                    type="checkbox"
                    id={option}
                    checked={isSelected}
                    onChange={() => {
                      const newSelectedOptions = isSelected
                        ? selectedOptions.filter((item: string) => item !== option)
                        : [...selectedOptions, option];
                      handleInputChange(newSelectedOptions);
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor={option} className="ml-2 block text-sm text-gray-700">
                    {option}
                  </label>
                </div>
              );
            })}
          </div>
        );
        
      case 'image':
        return (
          <ImageUpload
            initialImage={answers[currentQuestion.id] || null}
            onImageUploaded={(imageUrl: string) => handleInputChange(imageUrl)}
            className="mt-2"
          />
        );
        
      default:
        return null;
    }
  };
  
  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold text-gray-900">Welcome to Advocates Circle!</h3>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-500"
              aria-label="Close"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500">
            Let's set up your profile to help you get the most out of your advocacy journey.
          </p>
          
          {/* Progress indicator */}
          <div className="mt-4">
            <div className="flex justify-between mb-1">
              <span className="text-xs text-gray-500">Step {currentStep + 1} of {questions.length}</span>
              <span className="text-xs text-gray-500">{Math.round(((currentStep + 1) / questions.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
        
        <div className="px-6 py-4 flex-grow overflow-y-auto">
          <div className="mb-4">
            <h4 className="text-lg font-medium text-gray-900 mb-2">{currentQuestion.question}</h4>
            {currentQuestion.required && (
              <span className="text-sm text-red-600">* Required</span>
            )}
          </div>
          
          {renderInputField()}
        </div>
        
        <div className="px-6 py-4 border-t bg-gray-50 flex justify-between">
          <div>
            <button
              type="button"
              onClick={handlePreviousStep}
              disabled={currentStep === 0}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md disabled:opacity-50 hover:bg-gray-300"
            >
              Back
            </button>
          </div>
          
          <div className="flex space-x-3">
            {!currentQuestion.required && (
              <button
                type="button"
                onClick={handleSkip}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Skip
              </button>
            )}
            
            <button
              type="button"
              onClick={handleNextStep}
              disabled={isLoading}
              className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              {isLoading ? 'Processing...' : currentStep === questions.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingModal; 
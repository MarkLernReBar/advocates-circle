import React, { useState, useEffect } from 'react';
import { Typography, Button } from '../../components/base';
import { Card, LoadingContainer } from '../../components/shared';
import api from '../../services/api';

interface OnboardingQuestion {
  id: string;
  question: string;
  type: 'text' | 'select' | 'multiselect' | 'image';
  options?: string[];
  required: boolean;
  order: number;
}

const OnboardingSettingsPage: React.FC = () => {
  const [questions, setQuestions] = useState<OnboardingQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Load questions from backend
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        
        // In a real implementation, this would be an API call
        // const response = await api.get('/admin/onboarding/questions');
        // setQuestions(response.data);
        
        // For now, use default questions
        const defaultQuestions: OnboardingQuestion[] = [
          {
            id: 'name',
            question: 'What is your full name?',
            type: 'text',
            required: true,
            order: 1
          },
          {
            id: 'jobTitle',
            question: 'What is your job title?',
            type: 'text',
            required: true,
            order: 2
          },
          {
            id: 'company',
            question: 'Which company do you work for?',
            type: 'text',
            required: true,
            order: 3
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
            order: 4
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
            order: 5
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
            order: 6
          },
          {
            id: 'profileImage',
            question: 'Upload a profile picture',
            type: 'image',
            required: false,
            order: 7
          }
        ];
        
        setQuestions(defaultQuestions);
        setLoading(false);
      } catch (err) {
        console.error('Error loading onboarding questions:', err);
        setError('Failed to load onboarding questions');
        setLoading(false);
      }
    };
    
    fetchQuestions();
  }, []);
  
  const handleQuestionChange = (index: number, field: string, value: any) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index] = {
      ...updatedQuestions[index],
      [field]: value
    };
    setQuestions(updatedQuestions);
  };
  
  const handleOptionChange = (questionIndex: number, optionIndex: number, value: string) => {
    const updatedQuestions = [...questions];
    if (!updatedQuestions[questionIndex].options) {
      updatedQuestions[questionIndex].options = [];
    }
    updatedQuestions[questionIndex].options![optionIndex] = value;
    setQuestions(updatedQuestions);
  };
  
  const addOption = (questionIndex: number) => {
    const updatedQuestions = [...questions];
    if (!updatedQuestions[questionIndex].options) {
      updatedQuestions[questionIndex].options = [];
    }
    updatedQuestions[questionIndex].options!.push('New Option');
    setQuestions(updatedQuestions);
  };
  
  const removeOption = (questionIndex: number, optionIndex: number) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options!.splice(optionIndex, 1);
    setQuestions(updatedQuestions);
  };
  
  const addQuestion = () => {
    const newQuestion: OnboardingQuestion = {
      id: `question_${Date.now()}`,
      question: 'New Question',
      type: 'text',
      required: false,
      order: questions.length + 1
    };
    setQuestions([...questions, newQuestion]);
  };
  
  const removeQuestion = (index: number) => {
    const updatedQuestions = [...questions];
    updatedQuestions.splice(index, 1);
    
    // Update the order of remaining questions
    updatedQuestions.forEach((q, i) => {
      q.order = i + 1;
    });
    
    setQuestions(updatedQuestions);
  };
  
  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || 
        (direction === 'down' && index === questions.length - 1)) {
      return;
    }
    
    const updatedQuestions = [...questions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap questions
    [updatedQuestions[index], updatedQuestions[targetIndex]] = 
      [updatedQuestions[targetIndex], updatedQuestions[index]];
    
    // Update order
    updatedQuestions.forEach((q, i) => {
      q.order = i + 1;
    });
    
    setQuestions(updatedQuestions);
  };
  
  const saveQuestions = async () => {
    try {
      setSaving(true);
      setError(null);
      
      // In a real implementation, this would be an API call
      // await api.post('/admin/onboarding/questions', questions);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess('Onboarding questions saved successfully');
      setSaving(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving onboarding questions:', err);
      setError('Failed to save onboarding questions');
      setSaving(false);
    }
  };
  
  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'text': return 'Text Input';
      case 'select': return 'Single Selection';
      case 'multiselect': return 'Multiple Selection';
      case 'image': return 'Image Upload';
      default: return type;
    }
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h2">Onboarding Settings</Typography>
        <Button 
          variant="primary" 
          onClick={saveQuestions}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
      
      {success && (
        <div className="bg-green-50 p-4 rounded-md mb-6">
          <p className="text-green-700">{success}</p>
        </div>
      )}
      
      {error && (
        <div className="bg-red-50 p-4 rounded-md mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}
      
      <Card variant="default" className="mb-6">
        <Card.Content>
          <Typography variant="body1" className="mb-4">
            Customize the onboarding questions that new advocates will answer when they first join the platform.
            You can add, remove, and reorder questions as needed.
          </Typography>
        </Card.Content>
      </Card>
      
      <LoadingContainer isLoading={loading}>
        <div className="space-y-6">
          {questions.map((question, index) => (
            <Card key={question.id} variant="default">
              <Card.Content>
                <div className="flex justify-between items-start mb-4">
                  <Typography variant="h4">Question {index + 1}</Typography>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={() => moveQuestion(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      title="Move Up"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveQuestion(index, 'down')}
                      disabled={index === questions.length - 1}
                      className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-50"
                      title="Move Down"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(index)}
                      className="p-1 text-red-500 hover:text-red-700"
                      title="Remove Question"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
                    <input
                      type="text"
                      value={question.question}
                      onChange={(e) => handleQuestionChange(index, 'question', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Question Type</label>
                    <select
                      value={question.type}
                      onChange={(e) => handleQuestionChange(index, 'type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="text">Text Input</option>
                      <option value="select">Single Selection</option>
                      <option value="multiselect">Multiple Selection</option>
                      <option value="image">Image Upload</option>
                    </select>
                  </div>
                </div>
                
                <div className="mb-4">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={question.required}
                      onChange={(e) => handleQuestionChange(index, 'required', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Required question</span>
                  </label>
                </div>
                
                {(question.type === 'select' || question.type === 'multiselect') && (
                  <div className="mt-4">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">Options</label>
                      <button
                        type="button"
                        onClick={() => addOption(index)}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Option
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      {question.options?.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center">
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => handleOptionChange(index, optionIndex, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => removeOption(index, optionIndex)}
                            className="ml-2 p-1 text-red-500 hover:text-red-700"
                            title="Remove Option"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                      
                      {(!question.options || question.options.length === 0) && (
                        <p className="text-sm text-gray-500 italic">No options added yet. Click "Add Option" to add some.</p>
                      )}
                    </div>
                  </div>
                )}
              </Card.Content>
            </Card>
          ))}
          
          <div className="text-center">
            <Button 
              variant="secondary" 
              onClick={addQuestion}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              }
            >
              Add New Question
            </Button>
          </div>
        </div>
      </LoadingContainer>
    </div>
  );
};

export default OnboardingSettingsPage; 
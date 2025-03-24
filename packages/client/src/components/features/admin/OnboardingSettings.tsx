import React, { useState, useEffect } from 'react';
import Typography from '../../../components/base/Typography';
import Card from '../../../components/shared/Card';
import { Button, TextField, Switch } from '../../../components/base';

// Mock data for onboarding questions
const defaultQuestions = [
  {
    id: '1',
    question: 'What is your GitHub username?',
    required: true,
    type: 'text',
    enabled: true,
    order: 1
  },
  {
    id: '2',
    question: 'What is your Twitter handle?',
    required: false,
    type: 'text',
    enabled: true,
    order: 2
  },
  {
    id: '3',
    question: 'What technologies are you most interested in?',
    required: true,
    type: 'multiselect',
    options: ['Cloud', 'AI/ML', 'Web Development', 'Mobile', 'DevOps', 'Security'],
    enabled: true,
    order: 3
  },
  {
    id: '4',
    question: 'How did you hear about our advocacy program?',
    required: false,
    type: 'select',
    options: ['Social Media', 'Website', 'Referral', 'Email', 'Event', 'Other'],
    enabled: true,
    order: 4
  }
];

interface QuestionItem {
  id: string;
  question: string;
  required: boolean;
  type: string;
  enabled: boolean;
  order: number;
  options?: string[];
}

// Load questions from localStorage or use defaults
const getSavedQuestions = (): QuestionItem[] => {
  const savedQuestions = localStorage.getItem('onboardingQuestions');
  if (savedQuestions) {
    try {
      return JSON.parse(savedQuestions);
    } catch (e) {
      console.error('Error parsing saved onboarding questions:', e);
    }
  }
  return defaultQuestions;
};

export const OnboardingSettings: React.FC = () => {
  const [questions, setQuestions] = useState<QuestionItem[]>(getSavedQuestions());
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    required: false,
    type: 'text',
    options: [] as string[],
    enabled: true
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [draggedItem, setDraggedItem] = useState<QuestionItem | null>(null);

  const handleDragStart = (e: React.DragEvent, item: QuestionItem) => {
    setDraggedItem(item);
    e.dataTransfer.effectAllowed = 'move';
    // Required for Firefox
    e.dataTransfer.setData('text/plain', item.id);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (!draggedItem) return;
    
    const dragIndex = questions.findIndex(q => q.id === draggedItem.id);
    if (dragIndex === dropIndex) return;

    const updatedQuestions = [...questions];
    const [removed] = updatedQuestions.splice(dragIndex, 1);
    updatedQuestions.splice(dropIndex, 0, removed);
    
    // Update order property
    const reorderedQuestions = updatedQuestions.map((q, i) => ({
      ...q, 
      order: i + 1
    }));
    
    setQuestions(reorderedQuestions);
    setDraggedItem(null);
  };

  const toggleQuestionEnabled = (id: string) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, enabled: !q.enabled } : q
    ));
  };

  const toggleQuestionRequired = (id: string) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, required: !q.required } : q
    ));
  };

  const handleEditQuestion = (id: string) => {
    setEditingQuestionId(id);
    const questionToEdit = questions.find(q => q.id === id);
    if (questionToEdit) {
      setNewQuestion({
        question: questionToEdit.question,
        required: questionToEdit.required,
        type: questionToEdit.type,
        options: questionToEdit.options || [],
        enabled: questionToEdit.enabled
      });
    }
  };

  const handleUpdateQuestion = () => {
    if (editingQuestionId) {
      setQuestions(questions.map(q => 
        q.id === editingQuestionId ? {
          ...q,
          question: newQuestion.question,
          required: newQuestion.required,
          type: newQuestion.type,
          options: newQuestion.options,
          enabled: newQuestion.enabled
        } : q
      ));
      setEditingQuestionId(null);
    } else if (isAddingQuestion) {
      // Add new question
      const newId = (Math.max(...questions.map(q => parseInt(q.id))) + 1).toString();
      setQuestions([
        ...questions,
        {
          id: newId,
          ...newQuestion,
          order: questions.length + 1
        }
      ]);
      setIsAddingQuestion(false);
    }
    
    // Reset new question state
    setNewQuestion({
      question: '',
      required: false,
      type: 'text',
      options: [],
      enabled: true
    });
  };

  const handleDeleteQuestion = (id: string) => {
    if (confirm('Are you sure you want to delete this question?')) {
      setQuestions(questions.filter(q => q.id !== id));
    }
  };

  const handleAddOption = () => {
    const newOption = prompt('Enter option text:');
    if (newOption) {
      setNewQuestion({
        ...newQuestion,
        options: [...(newQuestion.options || []), newOption]
      });
    }
  };

  const handleRemoveOption = (index: number) => {
    setNewQuestion({
      ...newQuestion,
      options: newQuestion.options.filter((_, i) => i !== index)
    });
  };

  const handleSaveChanges = () => {
    setIsSaving(true);
    
    try {
      // Save to localStorage
      localStorage.setItem('onboardingQuestions', JSON.stringify(questions));
      
      // Simulate API call for future backend integration
      setTimeout(() => {
        setIsSaving(false);
        setSaveSuccess(true);
        
        // Reset success message after a delay
        setTimeout(() => {
          setSaveSuccess(false);
        }, 3000);
      }, 1000);
    } catch (error) {
      console.error('Error saving onboarding questions:', error);
      setIsSaving(false);
      alert('Failed to save changes. Please try again.');
    }
  };

  return (
    <div>
      <Card elevation="medium">
        <Card.Content>
          <div className="flex justify-between items-center mb-4">
            <div>
              <Typography variant="h3">Onboarding Questions</Typography>
              <Typography variant="body2" color="textSecondary">
                Customize the questions advocates will answer when they join your program
              </Typography>
            </div>
            <Button
              variant="primary"
              onClick={handleSaveChanges}
              disabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>

          {saveSuccess && (
            <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-md">
              Changes saved successfully!
            </div>
          )}

          <div className="mb-6 p-4 bg-blue-50 rounded-md">
            <Typography variant="body2">
              <span className="font-medium">Tip:</span> Drag and drop questions to reorder them. Toggle switches to enable/disable or make questions required.
            </Typography>
          </div>

          {/* Draggable Questions List */}
          <div className="space-y-4">
            {questions.map((q, index) => (
              <div
                key={q.id}
                draggable
                onDragStart={(e) => handleDragStart(e, q)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                className={`border rounded-md p-4 ${!q.enabled ? 'opacity-70 bg-gray-50' : 'bg-white'}`}
              >
                <div className="flex items-center">
                  <div 
                    className="mr-3 cursor-move text-gray-400 hover:text-gray-600"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                    </svg>
                  </div>
                  
                  <div className="flex-grow">
                    <div className="flex justify-between">
                      <Typography variant="subtitle1" className="font-medium">
                        {q.question}
                        {q.required && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </Typography>
                      <div className="flex space-x-2">
                        <label className="inline-flex items-center cursor-pointer">
                          <span className="mr-2 text-xs text-gray-600">Required</span>
                          <Switch 
                            checked={q.required}
                            onChange={() => toggleQuestionRequired(q.id)}
                            size="small"
                          />
                        </label>
                        
                        <label className="inline-flex items-center cursor-pointer">
                          <span className="mr-2 text-xs text-gray-600">Enabled</span>
                          <Switch 
                            checked={q.enabled}
                            onChange={() => toggleQuestionEnabled(q.id)}
                            size="small"
                          />
                        </label>
                      </div>
                    </div>
                    
                    <div className="mt-1">
                      <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-full">
                        {q.type.charAt(0).toUpperCase() + q.type.slice(1)}
                      </span>
                      
                      {(q.type === 'select' || q.type === 'multiselect') && q.options && (
                        <div className="mt-2">
                          <Typography variant="body2" color="textSecondary" className="text-xs">
                            Options: {q.options.join(', ')}
                          </Typography>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-4 flex space-x-2">
                    <button 
                      onClick={() => handleEditQuestion(q.id)}
                      className="p-1 text-blue-600 hover:text-blue-800"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                      </svg>
                    </button>
                    
                    <button 
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="p-1 text-red-600 hover:text-red-800"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add new question button */}
          {!isAddingQuestion && !editingQuestionId && (
            <div className="mt-6">
              <Button
                variant="secondary"
                className="flex items-center"
                onClick={() => setIsAddingQuestion(true)}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Add Question
              </Button>
            </div>
          )}

          {/* Edit/Add question form */}
          {(isAddingQuestion || editingQuestionId) && (
            <div className="mt-6 border rounded-md p-4 bg-gray-50">
              <Typography variant="h4" className="mb-4">
                {editingQuestionId ? 'Edit Question' : 'Add New Question'}
              </Typography>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question Text
                  </label>
                  <TextField
                    value={newQuestion.question}
                    onChange={(e) => setNewQuestion({...newQuestion, question: e.target.value})}
                    placeholder="Enter your question"
                    fullWidth
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Question Type
                  </label>
                  <select
                    value={newQuestion.type}
                    onChange={(e) => setNewQuestion({...newQuestion, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="text">Text Input</option>
                    <option value="textarea">Long Text</option>
                    <option value="select">Dropdown Select</option>
                    <option value="multiselect">Multi-Select</option>
                  </select>
                </div>
                
                {(newQuestion.type === 'select' || newQuestion.type === 'multiselect') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Options
                    </label>
                    
                    {newQuestion.options.length === 0 ? (
                      <Typography variant="body2" color="textSecondary">
                        No options added yet
                      </Typography>
                    ) : (
                      <ul className="mb-2 space-y-1">
                        {newQuestion.options.map((option, index) => (
                          <li key={index} className="flex justify-between items-center p-2 bg-white rounded">
                            <span>{option}</span>
                            <button 
                              onClick={() => handleRemoveOption(index)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    
                    <Button
                      variant="text"
                      className="text-blue-600"
                      onClick={handleAddOption}
                    >
                      + Add Option
                    </Button>
                  </div>
                )}
                
                <div className="flex items-center">
                  <Switch 
                    checked={newQuestion.required}
                    onChange={() => setNewQuestion({...newQuestion, required: !newQuestion.required})}
                  />
                  <span className="ml-2 text-sm text-gray-700">Required Question</span>
                </div>
                
                <div className="flex items-center">
                  <Switch 
                    checked={newQuestion.enabled}
                    onChange={() => setNewQuestion({...newQuestion, enabled: !newQuestion.enabled})}
                  />
                  <span className="ml-2 text-sm text-gray-700">Enabled</span>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-6">
                <Button
                  variant="text"
                  onClick={() => {
                    setIsAddingQuestion(false);
                    setEditingQuestionId(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleUpdateQuestion}
                  disabled={!newQuestion.question}
                >
                  {editingQuestionId ? 'Update Question' : 'Add Question'}
                </Button>
              </div>
            </div>
          )}
        </Card.Content>
      </Card>
    </div>
  );
}; 
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  getChallenges, 
  deleteChallenge, 
  createChallenge, 
  updateChallenge, 
  Challenge 
} from '../../services/challenges';
import { logout } from '../../services/auth';
import ImageUpload from '../../components/shared/ImageUpload';

interface ChallengeFormData {
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  pointsValue: number;
  isFeature: boolean;
  startDate: string;
  endDate: string;
  maxParticipants: number | null;
  requiredTier: number;
  completionType: string;
  extraParams: Record<string, unknown>;
  targetAudience?: string;
  targetRegion?: string;
  targetSkillLevel?: string;
  videoQuestions?: string[];
}

const initialFormData: ChallengeFormData = {
  title: '',
  description: '',
  imageUrl: '',
  category: 'General',
  pointsValue: 100,
  isFeature: false,
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  maxParticipants: null,
  requiredTier: 1,
  completionType: 'text',
  extraParams: {},
  targetAudience: '',
  targetRegion: '',
  targetSkillLevel: '',
  videoQuestions: ['']
};

const AdminChallengesPage: React.FC = () => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState<Challenge | null>(null);
  const [formData, setFormData] = useState<ChallengeFormData>(initialFormData);
  const [formStep, setFormStep] = useState(1);
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null);
  const [archiveConfirmation, setArchiveConfirmation] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  
  // Load categories from localStorage or use defaults
  const defaultCategories = ['General', 'Testimonial', 'Content', 'Social', 'Feedback', 'Event'];
  const [categories, setCategories] = useState<string[]>(() => {
    const savedCategories = localStorage.getItem('challenge-categories');
    return savedCategories ? JSON.parse(savedCategories) : defaultCategories;
  });
  const [newCategory, setNewCategory] = useState('');

  // Save categories to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('challenge-categories', JSON.stringify(categories));
  }, [categories]);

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

  const handleDelete = async (id: string) => {
    // Find the challenge and check if it has completions
    const challenge = challenges.find(c => c.challengeId === id);
    if (challenge?.completionsCount && challenge.completionsCount > 0) {
      alert('Cannot delete a challenge with submissions. Please archive it instead.');
      return;
    }
    
    setDeleteConfirmation(id);
  };
  
  const confirmDelete = async () => {
    if (!deleteConfirmation) return;
    
    try {
      await deleteChallenge(deleteConfirmation);
      setChallenges(challenges.filter(challenge => challenge.challengeId !== deleteConfirmation));
      setDeleteConfirmation(null);
    } catch (err: any) {
      console.error('Error deleting challenge:', err);
      
      // Extract the specific error message from the server response if available
      let errorMessage = 'Failed to delete challenge. Please try again.';
      if (err.response && err.response.data && err.response.data.error) {
        errorMessage = err.response.data.error;
      }
      
      alert(errorMessage);
    }
  };
  
  const cancelDelete = () => {
    setDeleteConfirmation(null);
  };

  const handleLogout = () => {
    logout();
  };

  const openCreateModal = () => {
    setEditingChallenge(null);
    setFormData(initialFormData);
    setIsModalOpen(true);
  };

  const openEditModal = (challenge: Challenge) => {
    setEditingChallenge(challenge);
    setFormData({
      title: challenge.title || '',
      description: challenge.description || '',
      imageUrl: challenge.imageUrl || '',
      category: challenge.category || 'General',
      pointsValue: challenge.pointsValue || 100,
      isFeature: challenge.isFeature || false,
      startDate: challenge.startDate ? new Date(challenge.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      endDate: challenge.endDate ? new Date(challenge.endDate).toISOString().split('T')[0] : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      maxParticipants: challenge.maxParticipants || null,
      requiredTier: challenge.requiredTier || 1,
      completionType: challenge.completionType || 'text',
      extraParams: challenge.extraParams || {},
      targetAudience: challenge.extraParams?.targetAudience as string || '',
      targetRegion: challenge.extraParams?.targetRegion as string || '',
      targetSkillLevel: challenge.extraParams?.targetSkillLevel as string || '',
      videoQuestions: (challenge.extraParams?.videoQuestions as string[]) || ['']
    });
    setIsModalOpen(true);
    setFormStep(1);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormStep(1);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checkbox = e.target as HTMLInputElement;
      setFormData({
        ...formData,
        [name]: checkbox.checked
      });
    } else if (name === 'pointsValue' || name === 'requiredTier' || name === 'maxParticipants') {
      setFormData({
        ...formData,
        [name]: value === '' ? null : Number(value)
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleNextStep = () => {
    if (formStep === 1) {
      if (!formData.title.trim()) {
        alert('Please enter a title');
        return;
      }
      if (!formData.description.trim()) {
        alert('Please enter a description');
        return;
      }
      if (!formData.category.trim()) {
        alert('Please select a category');
        return;
      }
    } else if (formStep === 2) {
      if (!formData.pointsValue || formData.pointsValue <= 0) {
        alert('Please enter a valid points value');
        return;
      }
      if (!formData.startDate) {
        alert('Please select a start date');
        return;
      }
      if (!formData.endDate) {
        alert('Please select an end date');
        return;
      }
      if (new Date(formData.startDate) > new Date(formData.endDate)) {
        alert('End date must be after start date');
        return;
      }
    }
    
    setFormStep(formStep + 1);
  };

  const handlePreviousStep = () => {
    setFormStep(formStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.category.trim() ||
        !formData.pointsValue || formData.pointsValue <= 0 || !formData.startDate || !formData.endDate) {
      alert('Please fill out all required fields');
      return;
    }
    
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      alert('End date must be after start date');
      return;
    }
    
    // Ensure dates are in the correct format
    const formatDate = (dateString: string): string => {
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    };
    
    // Create a clean submission object with properly formatted data
    const submissionData = {
      ...formData,
      startDate: formatDate(formData.startDate),
      endDate: formatDate(formData.endDate),
      // Ensure extraParams is a valid object with the targeting rules
      extraParams: {
        ...(typeof formData.extraParams === 'object' ? formData.extraParams : {}),
        targetAudience: formData.targetAudience || '',
        targetRegion: formData.targetRegion || '',
        targetSkillLevel: formData.targetSkillLevel || '',
        archived: formData.extraParams?.archived || false,
        videoQuestions: formData.videoQuestions?.filter(q => q.trim() !== '') || []
      }
    };
    
    try {
      if (editingChallenge) {
        const updatedChallenge = await updateChallenge(editingChallenge.challengeId, submissionData);
        setChallenges(
          challenges.map(challenge => 
            challenge.challengeId === updatedChallenge.challengeId ? updatedChallenge : challenge
          )
        );
      } else {
        const newChallenge = await createChallenge(submissionData);
        setChallenges([...challenges, newChallenge]);
      }
      
      closeModal();
    } catch (err: any) {
      console.error('Error saving challenge:', err);
      let errorMessage = 'Failed to save challenge. Please try again.';
      
      // Extract more detailed error message if available
      if (err.response && err.response.data) {
        if (err.response.data.error) {
          errorMessage = err.response.data.error;
        }
        if (err.response.data.details) {
          errorMessage += ` Details: ${err.response.data.details}`;
        }
      }
      
      alert(errorMessage);
    }
  };

  const handleAddCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      const updatedCategories = [...categories, newCategory];
      setCategories(updatedCategories);
      setFormData({...formData, category: newCategory});
      setNewCategory('');
    }
  };

  const handleArchive = (id: string) => {
    setArchiveConfirmation(id);
  };
  
  const confirmArchive = async () => {
    if (!archiveConfirmation) return;
    
    try {
      // Find the challenge to archive
      const challenge = challenges.find(c => c.challengeId === archiveConfirmation);
      if (!challenge) return;
      
      // Update the challenge with "Archived" in the title and set it as inactive
      const archivedChallenge = {
        ...challenge,
        title: `[Archived] ${challenge.title}`,
        extraParams: {
          ...challenge.extraParams,
          archived: true
        }
      };
      
      const updatedChallenge = await updateChallenge(archiveConfirmation, archivedChallenge);
      
      // Update the challenges list
      setChallenges(
        challenges.map(challenge => 
          challenge.challengeId === updatedChallenge.challengeId ? updatedChallenge : challenge
        )
      );
      
      setArchiveConfirmation(null);
    } catch (err: any) {
      console.error('Error archiving challenge:', err);
      
      let errorMessage = 'Failed to archive challenge. Please try again.';
      if (err.response && err.response.data && err.response.data.error) {
        errorMessage = err.response.data.error;
      }
      
      alert(errorMessage);
    }
  };
  
  const cancelArchive = () => {
    setArchiveConfirmation(null);
  };

  // Filter challenges based on archive status
  const filteredChallenges = challenges.filter(challenge => {
    const isArchived = challenge.extraParams?.archived === true || 
                      (typeof challenge.title === 'string' && challenge.title.startsWith('[Archived]'));
    
    return showArchived ? true : !isArchived;
  });

  return (
    <div className="bg-gray-100 min-h-screen">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Challenge Management</h1>
          <div className="flex items-center space-x-4">
            <Link to="/admin" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
            <Link to="/admin/users" className="text-gray-600 hover:text-gray-900">Users</Link>
            <Link to="/admin/approvals" className="text-gray-600 hover:text-gray-900">Approvals</Link>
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
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">All Challenges</h2>
            <div className="mt-2">
              <label className="flex items-center text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={showArchived}
                  onChange={(e) => setShowArchived(e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mr-2"
                />
                Show archived challenges
              </label>
            </div>
          </div>
          <button 
            onClick={openCreateModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Create New Challenge
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-12">
            <div className="loading-indicator mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading challenges...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-md">
            <p className="text-red-700">{error}</p>
          </div>
        ) : filteredChallenges.length === 0 ? (
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <p className="text-gray-600 mb-4">No challenges available.</p>
            <button 
              onClick={openCreateModal}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Create Your First Challenge
            </button>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Challenge
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Points
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Featured
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submissions
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredChallenges.map((challenge) => {
                  const isArchived = challenge.extraParams?.archived === true || 
                                    (typeof challenge.title === 'string' && challenge.title.startsWith('[Archived]'));
                  
                  return (
                    <tr key={challenge.challengeId} className={isArchived ? 'bg-gray-50' : ''}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {challenge.imageUrl && (
                            <div className="flex-shrink-0 h-10 w-10 mr-3">
                              <img className="h-10 w-10 rounded-full object-cover" src={challenge.imageUrl} alt="" />
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {challenge.title}
                              {isArchived && (
                                <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                  Archived
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 truncate max-w-xs">{challenge.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{challenge.pointsValue}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {challenge.isFeature ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Yes
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                            No
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {challenge.completionsCount || 0}
                          {challenge.completionsCount ? (
                            <span className="ml-1 text-xs text-yellow-600">Cannot delete</span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          onClick={() => openEditModal(challenge)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          Edit
                        </button>
                        {isArchived ? (
                          <span className="text-gray-400">Archived</span>
                        ) : challenge.completionsCount ? (
                          <button 
                            onClick={() => handleArchive(challenge.challengeId)} 
                            className="text-yellow-600 hover:text-yellow-900"
                            title="Archive this challenge"
                          >
                            Archive
                          </button>
                        ) : (
                          <button 
                            onClick={() => handleDelete(challenge.challengeId)} 
                            className="text-red-600 hover:text-red-900"
                            title="Delete challenge"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-medium text-gray-900">
                {editingChallenge ? 'Edit Challenge' : 'Create New Challenge'}
              </h3>
              <div className="flex items-center justify-center mt-4">
                <div className="flex items-center w-full max-w-3xl mx-auto">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 flex items-center justify-center rounded-full ${formStep === 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>1</div>
                    <span className="text-xs mt-1">Basic Info</span>
                  </div>
                  <div className={`flex-1 h-1 ${formStep > 1 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 flex items-center justify-center rounded-full ${formStep === 2 ? 'bg-blue-600 text-white' : formStep > 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>2</div>
                    <span className="text-xs mt-1">Details</span>
                  </div>
                  <div className={`flex-1 h-1 ${formStep > 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 flex items-center justify-center rounded-full ${formStep === 3 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'}`}>3</div>
                    <span className="text-xs mt-1">Targeting</span>
                  </div>
                </div>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="px-6 py-4">
              {formStep === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    ></textarea>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Challenge Image</label>
                    <ImageUpload 
                      initialImage={formData.imageUrl} 
                      onImageUploaded={(imageUrl) => setFormData({...formData, imageUrl})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <div className="flex">
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex mt-2">
                      <input
                        type="text"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Add new category"
                        className="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddCategory}
                        className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {formStep === 2 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Points Value</label>
                    <input
                      type="number"
                      name="pointsValue"
                      value={formData.pointsValue}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Featured</label>
                    <div className="mt-2">
                      <input
                        type="checkbox"
                        name="isFeature"
                        checked={formData.isFeature}
                        onChange={handleInputChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2">Mark as featured challenge</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Participants</label>
                    <input
                      type="number"
                      name="maxParticipants"
                      value={formData.maxParticipants === null ? '' : formData.maxParticipants}
                      onChange={handleInputChange}
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Leave empty for unlimited</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Completion Type</label>
                    <select
                      name="completionType"
                      value={formData.completionType}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="text">Text Submission</option>
                      <option value="link">Link/URL</option>
                      <option value="document">Document Upload</option>
                      <option value="form">Form Response</option>
                      <option value="verification">Admin Verification</option>
                      <option value="video">Video Testimonial</option>
                      <option value="calendar">Calendar Slot Booking</option>
                      <option value="g2review">G2 Review</option>
                      <option value="custom">Custom Submission</option>
                    </select>
                  </div>
                </div>
              )}

              {formStep === 3 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <div className="bg-blue-50 p-4 rounded-md mb-4">
                      <p className="text-blue-700 text-sm">Targeting rules allow you to specify which advocates should see this challenge. These settings will be used in future updates.</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Required Tier</label>
                    <select
                      name="requiredTier"
                      value={formData.requiredTier}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value={1}>Tier 1</option>
                      <option value={2}>Tier 2</option>
                      <option value={3}>Tier 3</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                    <input
                      type="text"
                      name="targetAudience"
                      value={formData.targetAudience || ''}
                      onChange={handleInputChange}
                      placeholder="e.g., Developers, Marketers"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Region</label>
                    <input
                      type="text"
                      name="targetRegion"
                      value={formData.targetRegion || ''}
                      onChange={handleInputChange}
                      placeholder="e.g., North America, Europe"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Skill Level</label>
                    <input
                      type="text"
                      name="targetSkillLevel"
                      value={formData.targetSkillLevel || ''}
                      onChange={handleInputChange}
                      placeholder="e.g., Beginner, Intermediate, Expert"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              {formData.completionType === 'video' && (
                <div className="col-span-2 mt-4 border-t pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">Video Questions</label>
                    <button
                      type="button"
                      onClick={() => {
                        const updatedQuestions = [...(formData.videoQuestions || [''])];
                        updatedQuestions.push('');
                        setFormData({...formData, videoQuestions: updatedQuestions});
                      }}
                      className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add Question
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {(formData.videoQuestions || ['']).map((question, index) => (
                      <div key={index} className="flex items-center">
                        <input
                          type="text"
                          value={question}
                          onChange={(e) => {
                            const updatedQuestions = [...(formData.videoQuestions || [''])];
                            updatedQuestions[index] = e.target.value;
                            setFormData({...formData, videoQuestions: updatedQuestions});
                          }}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter question for video testimonial"
                        />
                        {(formData.videoQuestions?.length || 1) > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const updatedQuestions = [...(formData.videoQuestions || [''])];
                              updatedQuestions.splice(index, 1);
                              setFormData({...formData, videoQuestions: updatedQuestions});
                            }}
                            className="ml-2 p-1 text-red-500 hover:text-red-700"
                            title="Remove Question"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {formData.completionType === 'g2review' && (
                <div className="col-span-2 mt-4 border-t pt-4">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">G2 Product ID</label>
                    <input
                      type="text"
                      value={formData.extraParams?.g2ProductId || ''}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          extraParams: {
                            ...formData.extraParams,
                            g2ProductId: e.target.value
                          }
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter G2 Product ID"
                    />
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">G2 Review Link</label>
                    <input
                      type="text"
                      value={formData.extraParams?.g2ReviewLink || ''}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          extraParams: {
                            ...formData.extraParams,
                            g2ReviewLink: e.target.value
                          }
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter G2 Review Link"
                    />
                  </div>
                </div>
              )}
              
              <div className="mt-6 flex justify-between">
                <div>
                  {formStep > 1 && (
                    <button
                      type="button"
                      onClick={handlePreviousStep}
                      className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                      Back
                    </button>
                  )}
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Cancel
                  </button>
                  {formStep < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {editingChallenge ? 'Update Challenge' : 'Create Challenge'}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Deletion</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete this challenge? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={cancelDelete}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Archive Confirmation Modal */}
      {archiveConfirmation && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Archiving</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to archive this challenge? It will be marked as archived but will remain in the system for historical records.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={cancelArchive}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmArchive}
                className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChallengesPage; 
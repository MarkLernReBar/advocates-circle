import React, { useState, useEffect } from 'react';
import { Typography, Button } from '../../components/base';
import { Card, LoadingContainer, ImageUpload } from '../../components/shared';
import api from '../../services/api';

interface Reward {
  rewardId: string;
  name: string;
  description: string;
  pointsCost: number;
  category: string;
  imageUrl: string;
  quantity: number | null;
  startDate: string;
  endDate: string | null;
  requiredTier: number;
  isActive: boolean;
  redemptionInstructions: string;
}

const RewardSettingsPage: React.FC = () => {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [categories, setCategories] = useState<string[]>([
    'Merchandise', 'Experience', 'Recognition', 'Development', 'Other'
  ]);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Load rewards from backend
  useEffect(() => {
    const fetchRewards = async () => {
      try {
        setLoading(true);
        
        // In a real implementation, this would be an API call
        // const response = await api.get('/admin/rewards');
        // setRewards(response.data);
        
        // For now, use dummy data
        const dummyRewards: Reward[] = [
          {
            rewardId: '1',
            name: 'Branded T-Shirt',
            description: 'High-quality cotton t-shirt with our logo.',
            pointsCost: 500,
            category: 'Merchandise',
            imageUrl: 'https://source.unsplash.com/random/300x200/?tshirt',
            quantity: 100,
            startDate: new Date().toISOString(),
            endDate: null,
            requiredTier: 1,
            isActive: true,
            redemptionInstructions: 'Select your size and shipping address when redeeming.'
          },
          {
            rewardId: '2',
            name: 'Private Coaching Session',
            description: '30-minute coaching session with a product expert.',
            pointsCost: 1500,
            category: 'Experience',
            imageUrl: 'https://source.unsplash.com/random/300x200/?coaching',
            quantity: null,
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
            requiredTier: 2,
            isActive: true,
            redemptionInstructions: 'You will receive a calendar link to book your session.'
          },
          {
            rewardId: '3',
            name: 'Conference Ticket',
            description: 'Full access pass to our annual conference.',
            pointsCost: 5000,
            category: 'Experience',
            imageUrl: 'https://source.unsplash.com/random/300x200/?conference',
            quantity: 10,
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
            requiredTier: 3,
            isActive: true,
            redemptionInstructions: 'You will receive a registration code by email.'
          }
        ];
        
        setRewards(dummyRewards);
        setLoading(false);
      } catch (err) {
        console.error('Error loading rewards:', err);
        setError('Failed to load rewards');
        setLoading(false);
      }
    };
    
    fetchRewards();
  }, []);
  
  const handleAddCategory = () => {
    if (!newCategory.trim()) return;
    if (categories.includes(newCategory.trim())) {
      setError('This category already exists');
      return;
    }
    
    setCategories([...categories, newCategory.trim()]);
    setNewCategory('');
  };
  
  const handleEditReward = (reward: Reward) => {
    setEditingReward(reward);
    setShowAddForm(false);
  };
  
  const handleCreateReward = () => {
    const newReward: Reward = {
      rewardId: `new-${Date.now()}`,
      name: '',
      description: '',
      pointsCost: 100,
      category: categories[0],
      imageUrl: '',
      quantity: null,
      startDate: new Date().toISOString().split('T')[0],
      endDate: null,
      requiredTier: 1,
      isActive: true,
      redemptionInstructions: ''
    };
    
    setEditingReward(newReward);
    setShowAddForm(true);
  };
  
  const handleCancelEdit = () => {
    setEditingReward(null);
    setShowAddForm(false);
  };
  
  const handleSaveReward = async () => {
    if (!editingReward) return;
    
    try {
      setSaving(true);
      
      // Validate required fields
      if (!editingReward.name.trim() || !editingReward.description.trim() || editingReward.pointsCost < 1) {
        setError('Please fill out all required fields with valid values');
        setSaving(false);
        return;
      }
      
      // In a real implementation, this would be an API call
      // const response = await api.post('/admin/rewards', editingReward);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update the rewards list
      if (showAddForm) {
        // Adding a new reward
        setRewards([...rewards, {...editingReward, rewardId: `real-${Date.now()}`}]);
      } else {
        // Updating an existing reward
        setRewards(rewards.map(r => r.rewardId === editingReward.rewardId ? editingReward : r));
      }
      
      setSuccess('Reward saved successfully');
      setSaving(false);
      setEditingReward(null);
      setShowAddForm(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving reward:', err);
      setError('Failed to save reward');
      setSaving(false);
    }
  };
  
  const handleDeleteReward = async (rewardId: string) => {
    if (!window.confirm('Are you sure you want to delete this reward?')) return;
    
    try {
      // In a real implementation, this would be an API call
      // await api.delete(`/admin/rewards/${rewardId}`);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Update the rewards list
      setRewards(rewards.filter(r => r.rewardId !== rewardId));
      setSuccess('Reward deleted successfully');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error deleting reward:', err);
      setError('Failed to delete reward');
    }
  };
  
  const handleInputChange = (field: keyof Reward, value: any) => {
    if (!editingReward) return;
    
    setEditingReward({
      ...editingReward,
      [field]: value
    });
  };
  
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No end date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  const renderRewardEditForm = () => {
    if (!editingReward) return null;
    
    return (
      <Card variant="default" className="mb-6">
        <Card.Content>
          <div className="flex justify-between items-start mb-6">
            <Typography variant="h4">{showAddForm ? 'Create New Reward' : 'Edit Reward'}</Typography>
            <Button 
              variant="text" 
              size="small" 
              onClick={handleCancelEdit}
            >
              Cancel
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reward Name*</label>
                <input
                  type="text"
                  value={editingReward.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Branded T-Shirt"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description*</label>
                <textarea
                  value={editingReward.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Describe the reward"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={editingReward.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Points Cost*</label>
                <input
                  type="number"
                  value={editingReward.pointsCost}
                  onChange={(e) => handleInputChange('pointsCost', parseInt(e.target.value) || 0)}
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (leave empty for unlimited)</label>
                <input
                  type="number"
                  value={editingReward.quantity === null ? '' : editingReward.quantity}
                  onChange={(e) => handleInputChange('quantity', e.target.value === '' ? null : parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Required Tier</label>
                <select
                  value={editingReward.requiredTier}
                  onChange={(e) => handleInputChange('requiredTier', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={1}>Tier 1</option>
                  <option value={2}>Tier 2</option>
                  <option value={3}>Tier 3</option>
                </select>
              </div>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reward Image</label>
                <ImageUpload
                  initialImage={editingReward.imageUrl}
                  onImageUploaded={(imageUrl) => handleInputChange('imageUrl', imageUrl)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={editingReward.startDate.split('T')[0]}
                  onChange={(e) => handleInputChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date (leave empty for no end date)</label>
                <input
                  type="date"
                  value={editingReward.endDate ? editingReward.endDate.split('T')[0] : ''}
                  onChange={(e) => handleInputChange('endDate', e.target.value || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Redemption Instructions</label>
                <textarea
                  value={editingReward.redemptionInstructions}
                  onChange={(e) => handleInputChange('redemptionInstructions', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Instructions for redeeming this reward"
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editingReward.isActive}
                  onChange={(e) => handleInputChange('isActive', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                  Active (available for redemption)
                </label>
              </div>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <Button 
              variant="primary" 
              onClick={handleSaveReward}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Reward'}
            </Button>
          </div>
        </Card.Content>
      </Card>
    );
  };
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h2">Reward Settings</Typography>
        <Button 
          variant="primary" 
          onClick={handleCreateReward}
          disabled={!!editingReward}
        >
          Create New Reward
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
      
      {/* Reward categories */}
      <Card variant="default" className="mb-6">
        <Card.Content>
          <Typography variant="h4" className="mb-4">Reward Categories</Typography>
          <div className="flex flex-wrap gap-2 mb-4">
            {categories.map((category) => (
              <span 
                key={category} 
                className="px-3 py-1 bg-gray-100 rounded-full text-sm"
              >
                {category}
              </span>
            ))}
          </div>
          
          <div className="flex">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="New category name"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={handleAddCategory}
              disabled={!newCategory.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        </Card.Content>
      </Card>
      
      {/* Reward edit form */}
      {renderRewardEditForm()}
      
      {/* Rewards list */}
      <Typography variant="h3" className="mb-4">Available Rewards</Typography>
      
      <LoadingContainer isLoading={loading}>
        <div className="space-y-6">
          {rewards.length === 0 ? (
            <div className="bg-gray-50 p-6 rounded-md text-center">
              <Typography variant="body1" className="text-gray-600">
                No rewards have been created yet.
              </Typography>
            </div>
          ) : (
            rewards.map((reward) => (
              <Card key={reward.rewardId} variant="default">
                <div className="flex flex-col md:flex-row">
                  {reward.imageUrl && (
                    <div className="md:w-1/4 h-48 md:h-auto">
                      <img 
                        src={reward.imageUrl} 
                        alt={reward.name} 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                  )}
                  <div className="p-6 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <Typography variant="h4">{reward.name}</Typography>
                        <div className="flex items-center mt-1 mb-2">
                          <span className="mr-3 text-amber-600 font-semibold">{reward.pointsCost} points</span>
                          <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                            {reward.category}
                          </span>
                          {!reward.isActive && (
                            <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                              Inactive
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          variant="text" 
                          size="small" 
                          onClick={() => handleEditReward(reward)}
                        >
                          Edit
                        </Button>
                        <Button 
                          variant="danger" 
                          size="small" 
                          onClick={() => handleDeleteReward(reward.rewardId)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                    
                    <Typography variant="body1" className="mb-4">
                      {reward.description}
                    </Typography>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600 block">Tier Required:</span>
                        <span>Tier {reward.requiredTier}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 block">Available:</span>
                        <span>{reward.quantity === null ? 'Unlimited' : `${reward.quantity} remaining`}</span>
                      </div>
                      <div>
                        <span className="text-gray-600 block">Validity:</span>
                        <span>{formatDate(reward.startDate)} - {formatDate(reward.endDate)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </LoadingContainer>
    </div>
  );
};

export default RewardSettingsPage; 
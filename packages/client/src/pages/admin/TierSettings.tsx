import React, { useState, useEffect } from 'react';
import { Typography, Button } from '../../components/base';
import { Card, LoadingContainer, ImageUpload } from '../../components/shared';
import api from '../../services/api';

interface Tier {
  tierId: number;
  name: string;
  minPoints: number;
  benefits: string[];
  badgeImageUrl: string;
  color: string;
}

const TierSettingsPage: React.FC = () => {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Load tiers from backend
  useEffect(() => {
    const fetchTiers = async () => {
      try {
        setLoading(true);
        
        // In a real implementation, this would be an API call
        // const response = await api.get('/admin/tiers');
        // setTiers(response.data);
        
        // For now, use dummy data
        const dummyTiers: Tier[] = [
          {
            tierId: 1,
            name: 'Bronze Advocate',
            minPoints: 0,
            benefits: [
              'Access to exclusive content',
              'Digital badge for social profiles',
              'Access to community forums'
            ],
            badgeImageUrl: 'https://source.unsplash.com/random/100x100/?bronze',
            color: '#CD7F32'
          },
          {
            tierId: 2,
            name: 'Silver Advocate',
            minPoints: 1000,
            benefits: [
              'All Bronze benefits',
              'Monthly newsletter featuring your contributions',
              'Early access to product releases',
              'Invitations to special events'
            ],
            badgeImageUrl: 'https://source.unsplash.com/random/100x100/?silver',
            color: '#C0C0C0'
          },
          {
            tierId: 3,
            name: 'Gold Advocate',
            minPoints: 5000,
            benefits: [
              'All Silver benefits',
              'Quarterly calls with the product team',
              'Custom profile badge',
              'Exclusive merchandise',
              'Featured in annual advocate spotlight'
            ],
            badgeImageUrl: 'https://source.unsplash.com/random/100x100/?gold',
            color: '#FFD700'
          }
        ];
        
        setTiers(dummyTiers);
        setLoading(false);
      } catch (err) {
        console.error('Error loading tiers:', err);
        setError('Failed to load advocacy tiers');
        setLoading(false);
      }
    };
    
    fetchTiers();
  }, []);
  
  const handleTierChange = (index: number, field: string, value: any) => {
    const updatedTiers = [...tiers];
    updatedTiers[index] = {
      ...updatedTiers[index],
      [field]: value
    };
    setTiers(updatedTiers);
  };
  
  const handleBenefitChange = (tierIndex: number, benefitIndex: number, value: string) => {
    const updatedTiers = [...tiers];
    updatedTiers[tierIndex].benefits[benefitIndex] = value;
    setTiers(updatedTiers);
  };
  
  const addBenefit = (tierIndex: number) => {
    const updatedTiers = [...tiers];
    updatedTiers[tierIndex].benefits.push('New benefit');
    setTiers(updatedTiers);
  };
  
  const removeBenefit = (tierIndex: number, benefitIndex: number) => {
    const updatedTiers = [...tiers];
    updatedTiers[tierIndex].benefits.splice(benefitIndex, 1);
    setTiers(updatedTiers);
  };
  
  const addTier = () => {
    // Find the highest tier ID and add 1
    const nextTierId = Math.max(...tiers.map(tier => tier.tierId)) + 1;
    
    // Find the highest minPoints and add 1000
    const highestPoints = Math.max(...tiers.map(tier => tier.minPoints));
    
    const newTier: Tier = {
      tierId: nextTierId,
      name: `New Tier ${nextTierId}`,
      minPoints: highestPoints + 1000,
      benefits: ['New tier benefit'],
      badgeImageUrl: '',
      color: '#000000'
    };
    
    setTiers([...tiers, newTier]);
  };
  
  const removeTier = (index: number) => {
    if (tiers.length <= 1) {
      setError("You can't remove the last tier. There must be at least one tier in the system.");
      return;
    }
    
    const updatedTiers = [...tiers];
    updatedTiers.splice(index, 1);
    setTiers(updatedTiers);
  };
  
  const saveTiers = async () => {
    try {
      setSaving(true);
      setError(null);
      
      // Validate tiers
      if (tiers.length === 0) {
        setError('You must have at least one advocacy tier');
        setSaving(false);
        return;
      }
      
      // Check if the first tier has minPoints = 0
      const lowestTier = tiers.reduce((lowest, tier) => 
        tier.minPoints < lowest.minPoints ? tier : lowest, tiers[0]);
      
      if (lowestTier.minPoints !== 0) {
        setError('The lowest tier must have 0 minimum points');
        setSaving(false);
        return;
      }
      
      // Check for unique tier names
      const tierNames = tiers.map(tier => tier.name);
      if (new Set(tierNames).size !== tierNames.length) {
        setError('All tier names must be unique');
        setSaving(false);
        return;
      }
      
      // In a real implementation, this would be an API call
      // await api.post('/admin/tiers', tiers);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess('Advocacy tiers saved successfully');
      setSaving(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error saving tiers:', err);
      setError('Failed to save advocacy tiers');
      setSaving(false);
    }
  };
  
  // Ensure tiers are sorted by minimum points
  const sortedTiers = [...tiers].sort((a, b) => a.minPoints - b.minPoints);
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <Typography variant="h2">Advocacy Tier Settings</Typography>
        <Button 
          variant="primary" 
          onClick={saveTiers}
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
            Configure advocacy tiers to recognize and reward your advocates as they earn points.
            Each tier should have a unique name, minimum point requirement, and benefits.
          </Typography>
          <Typography variant="body2" className="text-gray-600">
            Note: The lowest tier must have 0 minimum points to ensure all new advocates start at a tier.
          </Typography>
        </Card.Content>
      </Card>
      
      <LoadingContainer isLoading={loading}>
        <div className="space-y-6">
          {sortedTiers.map((tier, index) => (
            <Card key={tier.tierId} variant="default">
              <div className="border-l-4" style={{ borderColor: tier.color }}>
                <Card.Content>
                  <div className="flex justify-between items-start mb-4">
                    <Typography variant="h4">Tier {index + 1}</Typography>
                    <Button 
                      variant="danger" 
                      size="small" 
                      onClick={() => removeTier(index)}
                      disabled={tiers.length <= 1}
                    >
                      Remove Tier
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tier Name</label>
                        <input
                          type="text"
                          value={tier.name}
                          onChange={(e) => handleTierChange(index, 'name', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Bronze Advocate"
                        />
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Minimum Points Required</label>
                        <input
                          type="number"
                          value={tier.minPoints}
                          onChange={(e) => handleTierChange(index, 'minPoints', parseInt(e.target.value, 10) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          min="0"
                          step="100"
                        />
                        {index === 0 && tier.minPoints !== 0 && (
                          <p className="mt-1 text-xs text-red-600">The lowest tier should have 0 minimum points.</p>
                        )}
                      </div>
                      
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tier Color</label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="color"
                            value={tier.color}
                            onChange={(e) => handleTierChange(index, 'color', e.target.value)}
                            className="w-10 h-10 rounded cursor-pointer"
                          />
                          <input
                            type="text"
                            value={tier.color}
                            onChange={(e) => handleTierChange(index, 'color', e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="#000000"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Badge Image</label>
                        <ImageUpload
                          initialImage={tier.badgeImageUrl}
                          onImageUploaded={(imageUrl) => handleTierChange(index, 'badgeImageUrl', imageUrl)}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-sm font-medium text-gray-700">Benefits</label>
                      <button
                        type="button"
                        onClick={() => addBenefit(index)}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
                      >
                        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Benefit
                      </button>
                    </div>
                    
                    <div className="space-y-2">
                      {tier.benefits.map((benefit, benefitIndex) => (
                        <div key={benefitIndex} className="flex items-center">
                          <input
                            type="text"
                            value={benefit}
                            onChange={(e) => handleBenefitChange(index, benefitIndex, e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Describe the benefit"
                          />
                          <button
                            type="button"
                            onClick={() => removeBenefit(index, benefitIndex)}
                            className="ml-2 p-1 text-red-500 hover:text-red-700"
                            title="Remove Benefit"
                          >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                      
                      {tier.benefits.length === 0 && (
                        <p className="text-sm text-gray-500 italic">No benefits added yet. Click "Add Benefit" to add some.</p>
                      )}
                    </div>
                  </div>
                </Card.Content>
              </div>
            </Card>
          ))}
          
          <div className="text-center">
            <Button 
              variant="secondary" 
              onClick={addTier}
              icon={
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              }
            >
              Add New Tier
            </Button>
          </div>
        </div>
      </LoadingContainer>
    </div>
  );
};

export default TierSettingsPage; 
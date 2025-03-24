import React, { useState } from 'react';
import Typography from '../../../components/base/Typography';
import Card from '../../../components/shared/Card';
import { Button, TextField, Switch } from '../../../components/base';

// Mock data for submission types
const defaultSubmissionTypes = [
  {
    id: '1',
    name: 'Blog Post',
    description: 'Submit a technical blog post published on your personal blog or a third-party site',
    enabled: true,
    fields: [
      {
        id: 'url',
        name: 'Post URL',
        required: true,
        type: 'url',
        description: 'The URL where your blog post is published'
      },
      {
        id: 'title',
        name: 'Post Title',
        required: true,
        type: 'text',
        description: 'The title of your blog post'
      },
      {
        id: 'published_date',
        name: 'Published Date',
        required: true,
        type: 'date',
        description: 'When was this blog post published'
      },
      {
        id: 'description',
        name: 'Description',
        required: true,
        type: 'textarea',
        description: 'A brief summary of your blog post'
      }
    ]
  },
  {
    id: '2',
    name: 'Conference Talk',
    description: 'Submit a talk you gave at a conference, meetup, or webinar',
    enabled: true,
    fields: [
      {
        id: 'event_name',
        name: 'Event Name',
        required: true,
        type: 'text',
        description: 'The name of the event where you presented'
      },
      {
        id: 'talk_title',
        name: 'Talk Title',
        required: true,
        type: 'text',
        description: 'The title of your talk'
      },
      {
        id: 'date',
        name: 'Date',
        required: true,
        type: 'date',
        description: 'When did you give this talk'
      },
      {
        id: 'slides_url',
        name: 'Slides URL',
        required: false,
        type: 'url',
        description: 'Link to your slides (if available)'
      },
      {
        id: 'video_url',
        name: 'Recording URL',
        required: false,
        type: 'url',
        description: 'Link to the recording (if available)'
      }
    ]
  },
  {
    id: '3',
    name: 'Open Source Contribution',
    description: 'Submit a meaningful contribution you made to an open source project',
    enabled: true,
    fields: [
      {
        id: 'repo_url',
        name: 'Repository URL',
        required: true,
        type: 'url',
        description: 'URL of the repository you contributed to'
      },
      {
        id: 'pr_url',
        name: 'Pull Request URL',
        required: true,
        type: 'url',
        description: 'Link to your pull request or issue'
      },
      {
        id: 'description',
        name: 'Description',
        required: true,
        type: 'textarea',
        description: 'Describe your contribution and its impact'
      }
    ]
  }
];

// Load submission types from localStorage or use defaults
const getSavedSubmissionTypes = () => {
  const savedTypes = localStorage.getItem('submissionTypes');
  if (savedTypes) {
    try {
      const parsedTypes = JSON.parse(savedTypes);
      // Verify that the parsed data has the expected structure and fields
      if (Array.isArray(parsedTypes) && parsedTypes.length > 0) {
        // Check if each type has the fields property and it's an array
        const areFieldsValid = parsedTypes.every(type => 
          type && typeof type === 'object' && Array.isArray(type.fields)
        );
        
        if (areFieldsValid) {
          return parsedTypes;
        } else {
          console.warn('Saved submission types have invalid format, using defaults');
          // Reset localStorage with defaults since it's corrupted
          localStorage.setItem('submissionTypes', JSON.stringify(defaultSubmissionTypes));
          return defaultSubmissionTypes;
        }
      }
      return parsedTypes;
    } catch (e) {
      console.error('Error parsing saved submission types:', e);
      // Reset localStorage with defaults since it's corrupted
      localStorage.setItem('submissionTypes', JSON.stringify(defaultSubmissionTypes));
    }
  }
  return defaultSubmissionTypes;
};

export const SubmissionSettings: React.FC = () => {
  const [submissionTypes, setSubmissionTypes] = useState(getSavedSubmissionTypes());
  const [editingType, setEditingType] = useState<any | null>(null);
  const [isAddingType, setIsAddingType] = useState(false);
  const [editingField, setEditingField] = useState<any | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const toggleSubmissionTypeEnabled = (id: string) => {
    setSubmissionTypes(submissionTypes.map(type => 
      type.id === id ? { ...type, enabled: !type.enabled } : type
    ));
  };

  const handleEditSubmissionType = (type: any) => {
    setEditingType({...type});
    setIsAddingType(false);
  };

  const handleAddNewType = () => {
    setEditingType({
      id: '',
      name: '',
      description: '',
      enabled: true,
      fields: []
    });
    setIsAddingType(true);
  };

  const handleSaveType = () => {
    if (isAddingType) {
      // Add new type
      const newId = (Math.max(...submissionTypes.map(t => parseInt(t.id))) + 1).toString();
      setSubmissionTypes([
        ...submissionTypes,
        {
          ...editingType,
          id: newId
        }
      ]);
    } else {
      // Update existing type
      setSubmissionTypes(submissionTypes.map(type => 
        type.id === editingType.id ? editingType : type
      ));
    }
    
    setEditingType(null);
  };

  const handleDeleteType = (id: string) => {
    if (confirm('Are you sure you want to delete this submission type? This will affect existing submissions.')) {
      setSubmissionTypes(submissionTypes.filter(type => type.id !== id));
    }
  };

  const handleAddField = () => {
    if (!editingType) return;
    
    const newField = {
      id: `field_${Date.now()}`,
      name: '',
      required: true,
      type: 'text',
      description: ''
    };
    
    setEditingType({
      ...editingType,
      fields: [...editingType.fields, newField]
    });
    
    setEditingField(newField);
  };

  const handleEditField = (field: any) => {
    setEditingField({...field});
  };

  const handleUpdateField = (updatedField: any) => {
    if (!editingType) return;
    
    setEditingType({
      ...editingType,
      fields: editingType.fields.map((f: any) => 
        f.id === updatedField.id ? updatedField : f
      )
    });
    
    setEditingField(null);
  };

  const handleDeleteField = (fieldId: string) => {
    if (!editingType) return;
    
    setEditingType({
      ...editingType,
      fields: editingType.fields.filter((f: any) => f.id !== fieldId)
    });
  };

  const handleSaveChanges = () => {
    setIsSaving(true);
    
    try {
      // Save to localStorage
      localStorage.setItem('submissionTypes', JSON.stringify(submissionTypes));
      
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
      console.error('Error saving submission types:', error);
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
              <Typography variant="h3">Submission Types</Typography>
              <Typography variant="body2" color="textSecondary">
                Configure what types of contributions advocates can submit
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
              <span className="font-medium">Tip:</span> Configure different submission types for your advocates. Each type can have its own set of required fields.
            </Typography>
          </div>

          {/* No editing mode */}
          {!editingType && (
            <div className="space-y-4">
              {submissionTypes.map((type) => (
                <div 
                  key={type.id}
                  className={`border rounded-md overflow-hidden ${!type.enabled ? 'opacity-70' : ''}`}
                >
                  <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
                    <div>
                      <Typography variant="h4">{type.name}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {type.description}
                      </Typography>
                    </div>
                    <div className="flex items-center space-x-2">
                      <label className="inline-flex items-center">
                        <span className="mr-2 text-sm text-gray-700">Enabled</span>
                        <Switch 
                          checked={type.enabled}
                          onChange={() => toggleSubmissionTypeEnabled(type.id)}
                          size="small"
                        />
                      </label>
                      <button
                        onClick={() => handleEditSubmissionType(type)}
                        className="p-1 text-blue-600 hover:text-blue-800"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteType(type.id)}
                        className="p-1 text-red-600 hover:text-red-800"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="p-4">
                    <Typography variant="subtitle2" className="mb-2">
                      Required Fields ({type.fields.filter((f: any) => f.required).length} of {type.fields.length})
                    </Typography>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {type.fields.map((field: any) => (
                        <div key={field.id} className="border rounded p-3 bg-gray-50">
                          <div className="flex justify-between items-start">
                            <div>
                              <Typography variant="subtitle2">
                                {field.name}
                                {field.required && <span className="text-red-500 ml-1">*</span>}
                              </Typography>
                              <Typography variant="caption" color="textSecondary" className="text-xs">
                                Type: {field.type}
                              </Typography>
                            </div>
                          </div>
                          {field.description && (
                            <Typography variant="body2" className="mt-1 text-xs text-gray-600">
                              {field.description}
                            </Typography>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="mt-6">
                <Button
                  variant="secondary"
                  onClick={handleAddNewType}
                  className="flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                  </svg>
                  Add Submission Type
                </Button>
              </div>
            </div>
          )}

          {/* Editing Type */}
          {editingType && !editingField && (
            <div className="border rounded-md p-4 bg-gray-50">
              <div className="flex justify-between items-center mb-4">
                <Typography variant="h4">
                  {isAddingType ? 'Add New Submission Type' : 'Edit Submission Type'}
                </Typography>
              </div>
              
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <TextField
                    value={editingType.name}
                    onChange={(e) => setEditingType({...editingType, name: e.target.value})}
                    placeholder="E.g., Blog Post, Conference Talk"
                    fullWidth
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <TextField
                    value={editingType.description}
                    onChange={(e) => setEditingType({...editingType, description: e.target.value})}
                    placeholder="Describe this submission type"
                    fullWidth
                    multiline
                    rows={2}
                  />
                </div>
                
                <div className="flex items-center">
                  <Switch 
                    checked={editingType.enabled}
                    onChange={() => setEditingType({...editingType, enabled: !editingType.enabled})}
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Enabled
                  </span>
                </div>
              </div>
              
              <div className="mb-4 border-t border-b border-gray-200 py-4">
                <div className="flex justify-between items-center mb-2">
                  <Typography variant="h5">Fields</Typography>
                  <Button
                    variant="text"
                    onClick={handleAddField}
                    className="text-blue-600"
                  >
                    + Add Field
                  </Button>
                </div>
                
                {editingType.fields.length === 0 ? (
                  <div className="p-4 bg-gray-100 rounded text-center">
                    <Typography variant="body2" color="textSecondary">
                      No fields added yet. Click "Add Field" to create your first form field.
                    </Typography>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {editingType.fields.map((field: any, index: number) => (
                      <div key={field.id} className="flex justify-between items-center p-3 bg-white rounded border">
                        <div>
                          <Typography variant="subtitle2">
                            {field.name || 'Unnamed Field'} 
                            {field.required && <span className="text-red-500 ml-1">*</span>}
                          </Typography>
                          <Typography variant="caption" color="textSecondary" className="text-xs">
                            Type: {field.type}
                          </Typography>
                        </div>
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEditField(field)}
                            className="p-1 text-blue-600 hover:text-blue-800"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteField(field.id)}
                            className="p-1 text-red-600 hover:text-red-800"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-2">
                <Button
                  variant="text"
                  onClick={() => setEditingType(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleSaveType}
                  disabled={!editingType.name}
                >
                  {isAddingType ? 'Add Submission Type' : 'Update Submission Type'}
                </Button>
              </div>
            </div>
          )}

          {/* Editing Field */}
          {editingField && (
            <div className="border rounded-md p-4 bg-gray-50">
              <Typography variant="h4" className="mb-4">
                {editingField.id.startsWith('field_') ? 'Add Field' : 'Edit Field'}
              </Typography>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Field Name
                  </label>
                  <TextField
                    value={editingField.name}
                    onChange={(e) => setEditingField({...editingField, name: e.target.value})}
                    placeholder="E.g., Title, URL, Description"
                    fullWidth
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Field Type
                  </label>
                  <select
                    value={editingField.type}
                    onChange={(e) => setEditingField({...editingField, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="text">Text Input</option>
                    <option value="textarea">Long Text</option>
                    <option value="url">URL</option>
                    <option value="email">Email</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                    <option value="select">Dropdown Select</option>
                    <option value="checkbox">Checkbox</option>
                    <option value="file">File Upload</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <TextField
                    value={editingField.description}
                    onChange={(e) => setEditingField({...editingField, description: e.target.value})}
                    placeholder="Help text for this field"
                    fullWidth
                    multiline
                    rows={2}
                  />
                </div>
                
                <div className="flex items-center">
                  <Switch 
                    checked={editingField.required}
                    onChange={() => setEditingField({...editingField, required: !editingField.required})}
                  />
                  <span className="ml-2 text-sm text-gray-700">
                    Required Field
                  </span>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-6">
                <Button
                  variant="text"
                  onClick={() => setEditingField(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={() => handleUpdateField(editingField)}
                  disabled={!editingField.name}
                >
                  {editingField.id.startsWith('field_') ? 'Add Field' : 'Update Field'}
                </Button>
              </div>
            </div>
          )}
        </Card.Content>
      </Card>
    </div>
  );
}; 
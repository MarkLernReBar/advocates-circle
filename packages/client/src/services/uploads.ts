import api from './api';

/**
 * Uploads an image file to the server
 * @param file The file to upload
 * @returns The URL of the uploaded image
 */
export const uploadImage = async (file: File): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await api.post('/uploads/images', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data.imageUrl;
  } catch (error: any) {
    console.error('Error uploading image:', error);
    
    // Rethrow with more context if possible
    if (error.response?.data?.error) {
      error.message = `API Error: ${error.response.data.error}`;
      if (error.response.data.details) {
        error.message += ` - ${error.response.data.details}`;
      }
    }
    
    throw error;
  }
}; 
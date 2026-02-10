import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://booking-backend-staging.up.railway.app';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signUp: async (name, email, password) => {
    try {
      const response = await apiClient.post('/api/auth/register', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        role: 'GUEST', // Default role for new users (allowed: GUEST, HOST, or ADMIN)
      });
      return response.data;
    } catch (error) {
      // Extract error message from response
      const errorData = error.response?.data || error;
      if (typeof errorData === 'string') {
        throw errorData;
      }
      // Return the error object with message
      throw {
        message: errorData?.message || errorData?.error || errorData?.msg || 'Registration failed. Please try again.',
        error: errorData?.error || errorData?.message,
        ...errorData
      };
    }
  },

  signIn: async (email, password) => {
    try {
      const response = await apiClient.post('/api/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      });
      return response.data;
    } catch (error) {
      // Extract error message from response
      const errorData = error.response?.data || error;
      if (typeof errorData === 'string') {
        throw errorData;
      }
      // Return the error object with message
      throw {
        message: errorData?.message || errorData?.error || errorData?.msg || 'Sign in failed. Please try again.',
        error: errorData?.error || errorData?.message,
        ...errorData
      };
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await apiClient.get('/api/auth/me');
      return response.data;
    } catch (error) {
      // Return null on 401 to indicate unauthorized
      if (error?.response?.status === 401) {
        return null;
      }
      throw error.response?.data || error.message;
    }
  },

  updateProfile: async (profileData) => {
    try {
      const formData = new FormData();
      
      // Append all profile fields
      Object.keys(profileData).forEach((key) => {
        if (key === 'profilePicture' && profileData[key]) {
          // Handle image upload
          const imageUri = profileData[key];
          const filename = imageUri.split('/').pop() || 'profile.jpg';
          const match = /\.(\w+)$/.exec(filename);
          const type = match ? `image/${match[1]}` : 'image/jpeg';
          
          formData.append('profilePicture', {
            uri: imageUri,
            type: type,
            name: filename,
          });
        } else if (profileData[key] !== null && profileData[key] !== undefined) {
          formData.append(key, String(profileData[key]));
        }
      });

      const response = await apiClient.put('/api/auth/profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      // If endpoint doesn't exist, return the profileData as-is
      console.warn('Profile update endpoint not available:', error);
      return profileData;
    }
  },

  logout: async () => {
    // Only remove auth token, keep user data and preferences
    await AsyncStorage.removeItem('authToken');
    // Don't remove user data - it will be restored when they sign back in
  },
};

// Tutorials/Courses API
export const tutorialsAPI = {
  getAll: async () => {
    try {
      const response = await apiClient.get('/api/tutorials');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getById: async (id) => {
    try {
      const response = await apiClient.get(`/api/tutorials/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  create: async (tutorialData) => {
    try {
      const formData = new FormData();
      
      // Append all fields
      Object.keys(tutorialData).forEach((key) => {
        if (key === 'video' && tutorialData[key]) {
          // Single video (legacy support)
          formData.append('video', {
            uri: tutorialData[key].uri,
            type: tutorialData[key].type || 'video/mp4',
            name: tutorialData[key].name || 'video.mp4',
          });
        } else if (key === 'videos' && Array.isArray(tutorialData[key])) {
          // Multiple videos - append each video
          tutorialData[key].forEach((video, index) => {
            formData.append(`videos`, {
              uri: video.uri,
              type: video.type || 'video/mp4',
              name: video.name || `video_${index + 1}.mp4`,
            });
          });
        } else if (key === 'thumbnail' && tutorialData[key]) {
          // Handle thumbnail image
          const imageUri = tutorialData[key];
          // Extract filename from URI (handle both file:// and content:// URIs)
          let filename = 'thumbnail.jpg';
          try {
            const uriParts = imageUri.split('/');
            filename = uriParts[uriParts.length - 1] || 'thumbnail.jpg';
            // Remove query parameters if any
            filename = filename.split('?')[0];
            // Ensure it has an extension
            if (!filename.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
              filename = 'thumbnail.jpg';
            }
          } catch (e) {
            filename = 'thumbnail.jpg';
          }
          
          const match = /\.(\w+)$/i.exec(filename);
          const type = match ? `image/${match[1].toLowerCase()}` : 'image/jpeg';
          
          formData.append('thumbnail', {
            uri: imageUri,
            type: type,
            name: filename,
          });
        } else if (key === 'whatYouWillLearn' && Array.isArray(tutorialData[key])) {
          // Handle array fields as JSON string
          formData.append(key, JSON.stringify(tutorialData[key]));
        } else if (key === 'requirements' && Array.isArray(tutorialData[key])) {
          formData.append(key, JSON.stringify(tutorialData[key]));
        } else if (key === 'targetAudience' && Array.isArray(tutorialData[key])) {
          formData.append(key, JSON.stringify(tutorialData[key]));
        } else if (tutorialData[key] !== null && tutorialData[key] !== undefined) {
          formData.append(key, String(tutorialData[key]));
        }
      });

      const response = await apiClient.post('/api/tutorials', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        transformRequest: () => formData, // Override axios default transform
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  update: async (id, tutorialData) => {
    try {
      const response = await apiClient.put(`/api/tutorials/${id}`, tutorialData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  delete: async (id) => {
    try {
      const response = await apiClient.delete(`/api/tutorials/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

// Purchase API
export const purchaseAPI = {
  purchaseCourse: async (tutorialId) => {
    try {
      const response = await apiClient.post('/api/purchases', {
        tutorialId,
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getPurchases: async () => {
    try {
      const response = await apiClient.get('/api/purchases');
      return response.data;
    } catch (error) {
      // Handle case where endpoint doesn't exist (500 error with "No endpoint" message)
      if (error?.response?.status === 500 && error?.response?.data?.details?.includes('No endpoint')) {
        // Return empty array instead of throwing error
        return [];
      }
      throw error.response?.data || error.message;
    }
  },

  checkPurchase: async (tutorialId) => {
    try {
      const response = await apiClient.get(`/api/purchases/check/${tutorialId}`);
      return response.data;
    } catch (error) {
      // Handle case where endpoint doesn't exist
      if (error?.response?.status === 500 && error?.response?.data?.details?.includes('No endpoint')) {
        // Return false (not purchased) instead of throwing error
        return { purchased: false };
      }
      throw error.response?.data || error.message;
    }
  },
};

// Categories API
export const categoriesAPI = {
  getAll: async () => {
    try {
      const response = await apiClient.get('/api/categories');
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },
};

// Users API
export const usersAPI = {
  searchUsers: async (query) => {
    try {
      const response = await apiClient.get('/api/users/search', {
        params: { q: query },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getUserById: async (userId) => {
    try {
      const response = await apiClient.get(`/api/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getTutorialsByUser: async (userId) => {
    try {
      // Try different possible endpoints
      const response = await apiClient.get('/api/tutorials', {
        params: { author: userId },
      });
      return response.data;
    } catch (error) {
      // Fallback to alternative endpoint
      try {
        const response = await apiClient.get(`/api/users/${userId}/tutorials`);
        return response.data;
      } catch (fallbackError) {
        throw error.response?.data || error.message;
      }
    }
  },
};

export default apiClient;


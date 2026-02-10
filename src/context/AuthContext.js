import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        setAuthToken(token);
        try {
          const userData = await authAPI.getCurrentUser();
          if (userData) {
            // Merge with saved profile data to preserve local updates
            const savedUserData = await AsyncStorage.getItem('user');
            let finalUserData = userData;
            
            if (savedUserData) {
              try {
                const savedData = JSON.parse(savedUserData);
                finalUserData = {
                  ...userData,
                  // Preserve local profile updates
                  profilePicture: savedData.profilePicture || userData.profilePicture,
                  avatar: savedData.avatar || savedData.profilePicture || userData.avatar,
                  bio: savedData.bio || userData.bio,
                  username: savedData.username || userData.username,
                  name: savedData.name || userData.name,
                };
              } catch (e) {
                console.warn('Could not parse saved user data');
              }
            }
            
            await AsyncStorage.setItem('user', JSON.stringify(finalUserData));
            setUser(finalUserData);
          } else {
            // If getCurrentUser returns null (401), clear token
            await AsyncStorage.removeItem('authToken');
            setAuthToken(null);
            // But keep user data for display purposes
            const storedUser = await AsyncStorage.getItem('user');
            if (storedUser) {
              try {
                setUser(JSON.parse(storedUser));
              } catch (e) {
                console.warn('Could not parse stored user data');
              }
            }
          }
        } catch (error) {
          // Only clear token if it's a 401 error
          if (error?.response?.status === 401 || error?.status === 401) {
            await AsyncStorage.removeItem('authToken');
            setAuthToken(null);
          }
          // Try to use stored user data as fallback
          const storedUser = await AsyncStorage.getItem('user');
          if (storedUser) {
            try {
              setUser(JSON.parse(storedUser));
            } catch (e) {
              console.warn('Could not parse stored user data');
            }
          }
        }
      } else {
        // No token, try to load stored user data
        const storedUser = await AsyncStorage.getItem('user');
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch (e) {
            console.warn('Could not parse stored user data');
          }
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email, password) => {
    try {
      const response = await authAPI.signIn(email, password);
      
      // Handle different response formats
      const token = response?.token || response?.accessToken || response?.access_token;
      const user = response?.user || response?.data?.user || response?.data;
      
      if (token) {
        await AsyncStorage.setItem('authToken', token);
        
        // Try to load saved profile data (including profile picture and other updates)
        let savedProfileData = null;
        try {
          const savedUserData = await AsyncStorage.getItem('user');
          if (savedUserData) {
            savedProfileData = JSON.parse(savedUserData);
          }
        } catch (e) {
          console.warn('Could not parse saved user data');
        }
        
        // Merge API user data with saved profile data to preserve local updates
        let finalUserData;
        if (user) {
          finalUserData = {
            ...user,
            // Preserve local profile updates (profile picture, bio, etc.)
            ...(savedProfileData && {
              profilePicture: savedProfileData.profilePicture || user.profilePicture,
              avatar: savedProfileData.avatar || savedProfileData.profilePicture || user.avatar,
              bio: savedProfileData.bio || user.bio,
              username: savedProfileData.username || user.username,
              name: savedProfileData.name || user.name,
            }),
          };
        } else {
          // If no user object, create one from available data
          finalUserData = {
            email: email.toLowerCase(),
            ...(response?.data && typeof response.data === 'object' ? response.data : {}),
            ...(savedProfileData || {}),
          };
        }
        
        await AsyncStorage.setItem('user', JSON.stringify(finalUserData));
        setUser(finalUserData);
        setAuthToken(token);
        return { success: true };
      } else {
        // Handle different response formats - maybe user data is in different structure
        const errorMessage = response?.message || response?.error || response?.msg || 'Sign in failed. Please try again.';
        console.log('Sign in response:', response);
        return { success: false, error: errorMessage };
      }
    } catch (error) {
      // Extract error message from various formats
      let errorMessage = 'Sign in failed. Please try again.';
      
      console.log('Sign in error:', error);
      
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.response?.data) {
        const errorData = error.response.data;
        errorMessage = errorData.message || errorData.error || errorData.msg || errorMessage;
        // Handle detailed error messages
        if (errorData.details) {
          errorMessage = errorData.details;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      } else if (error?.error) {
        errorMessage = error.error;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  const signUp = async (name, email, password) => {
    try {
      const response = await authAPI.signUp(name.trim(), email.trim().toLowerCase(), password);
      
      if (response.token && response.user) {
        await AsyncStorage.setItem('authToken', response.token);
        await AsyncStorage.setItem('user', JSON.stringify(response.user));
        setAuthToken(response.token);
        setUser(response.user);
        return { success: true };
      } else {
        // Handle different response formats
        const errorMessage = response?.message || response?.error || 'Registration failed. Please try again.';
        return { success: false, error: errorMessage };
      }
    } catch (error) {
      // Extract error message from various formats
      let errorMessage = 'Registration failed. Please try again.';
      
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error?.response?.data) {
        const errorData = error.response.data;
        errorMessage = errorData.message || errorData.error || errorData.msg || errorMessage;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      return { success: false, error: errorMessage };
    }
  };

  const signOut = async () => {
    try {
      // Save current user data (including profile updates) before clearing auth token
      // This preserves profile picture, bio, and other local updates
      if (user) {
        await AsyncStorage.setItem('user', JSON.stringify(user));
      }
      
      // Clear auth token but keep user data for next login
      await AsyncStorage.removeItem('authToken');
      setAuthToken(null);
      
      // Note: We keep user data in AsyncStorage so it can be restored on next login
      // Only clear it if explicitly needed
      
      try {
        await authAPI.logout();
      } catch (logoutError) {
        // Continue even if logout API call fails
        console.warn('Logout API call failed:', logoutError);
      }
      
      // Don't clear user state immediately - let it persist for theme/profile display
      // setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
    AsyncStorage.setItem('user', JSON.stringify(userData));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authToken,
        signIn,
        signUp,
        signOut,
        updateUser,
        checkAuthStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}


import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const accentColors = {
  black: '#000000',
  red: '#FF0050', // TikTok red
  blue: '#0066FF',
  purple: '#8B00FF',
  green: '#00C853',
  orange: '#FF6B00',
  pink: '#FF1493',
};

export const colorSchemes = {
  light: {
    background: '#FFFFFF',
    cardBackground: '#FFFFFF',
    text: '#000000',
    textSecondary: '#666666',
    border: '#E5E5E5',
    lightGray: '#F5F5F5',
  },
  dark: {
    background: '#000000',
    cardBackground: '#1A1A1A',
    text: '#FFFFFF',
    textSecondary: '#999999',
    border: '#333333',
    lightGray: '#2A2A2A',
  },
};

export function ThemeProvider({ children }) {
  const [accentColor, setAccentColor] = useState(accentColors.black);
  const [colorScheme, setColorScheme] = useState('light'); // 'light' or 'dark'

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedColor = await AsyncStorage.getItem('accentColor');
      if (savedColor && accentColors[savedColor]) {
        setAccentColor(accentColors[savedColor]);
      }
      
      const savedScheme = await AsyncStorage.getItem('colorScheme');
      if (savedScheme && (savedScheme === 'light' || savedScheme === 'dark')) {
        setColorScheme(savedScheme);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const updateAccentColor = async (colorKey) => {
    try {
      await AsyncStorage.setItem('accentColor', colorKey);
      setAccentColor(accentColors[colorKey]);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const updateColorScheme = async (scheme) => {
    try {
      await AsyncStorage.setItem('colorScheme', scheme);
      setColorScheme(scheme);
    } catch (error) {
      console.error('Error saving color scheme:', error);
    }
  };

  const currentColors = colorSchemes[colorScheme];

  return (
    <ThemeContext.Provider value={{ 
      accentColor, 
      updateAccentColor,
      colorScheme,
      updateColorScheme,
      colors: currentColors,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}


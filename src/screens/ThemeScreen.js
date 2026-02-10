import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, accentColors, colorSchemes } from '../context/ThemeContext';

export default function ThemeScreen({ navigation }) {
  const { accentColor, updateAccentColor, colorScheme, updateColorScheme, colors } = useTheme();

  const handleColorSelect = (colorKey) => {
    updateAccentColor(colorKey);
  };

  const handleSchemeSelect = (scheme) => {
    updateColorScheme(scheme);
  };

  const colorOptions = [
    { key: 'black', name: 'Black', color: accentColors.black },
    { key: 'red', name: 'Red (TikTok)', color: accentColors.red },
    { key: 'blue', name: 'Blue', color: accentColors.blue },
    { key: 'purple', name: 'Purple', color: accentColors.purple },
    { key: 'green', name: 'Green', color: accentColors.green },
    { key: 'orange', name: 'Orange', color: accentColors.orange },
    { key: 'pink', name: 'Pink', color: accentColors.pink },
  ];

  const getThemedStyles = () => ({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.h3, color: colors.text },
    content: { flex: 1, padding: spacing.lg },
    sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.sm },
    sectionDescription: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xl, lineHeight: 22 },
    themeSection: {
      marginTop: spacing.xl,
      paddingTop: spacing.xl,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    colorOption: {
      width: '48%',
      alignItems: 'center',
      marginBottom: spacing.lg,
      padding: spacing.md,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    colorName: { ...typography.body, color: colors.text, fontWeight: '600' },
    schemeOption: {
      width: '48%',
      alignItems: 'center',
      padding: spacing.md,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    schemeName: { ...typography.body, color: colors.text, fontWeight: '500' },
  });

  return (
    <SafeAreaView style={getThemedStyles().container}>
      <View style={getThemedStyles().header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={getThemedStyles().headerTitle}>Themes</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={getThemedStyles().content} showsVerticalScrollIndicator={false}>
        <Text style={getThemedStyles().sectionTitle}>Accent Colors</Text>
        <Text style={getThemedStyles().sectionDescription}>
          Choose your accent color for buttons and highlights throughout the app.
        </Text>

        <View style={styles.colorGrid}>
          {colorOptions.map((option) => {
            const isSelected = accentColor === option.color;
            return (
              <TouchableOpacity
                key={option.key}
                style={[
                  getThemedStyles().colorOption,
                  isSelected && [styles.colorOptionSelected, { borderColor: option.color }],
                ]}
                onPress={() => handleColorSelect(option.key)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.colorCircle,
                    { backgroundColor: option.color },
                    isSelected && styles.colorCircleSelected,
                  ]}
                >
                  {isSelected && (
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                  )}
                </View>
                <Text style={[
                  getThemedStyles().colorName,
                  isSelected && { color: option.color, fontWeight: '600' }
                ]}>
                  {option.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={getThemedStyles().themeSection}>
          <Text style={getThemedStyles().sectionTitle}>Appearance</Text>
          <Text style={getThemedStyles().sectionDescription}>
            Choose between light and dark mode for the app interface.
          </Text>

          <View style={styles.schemeOptions}>
            {['light', 'dark'].map((schemeKey) => {
              const isSelected = colorScheme === schemeKey;
              const schemeColors = colorSchemes[schemeKey];
              return (
                <TouchableOpacity
                  key={schemeKey}
                  style={[
                    getThemedStyles().schemeOption,
                    isSelected && [styles.schemeOptionSelected, { borderColor: accentColor }],
                  ]}
                  onPress={() => handleSchemeSelect(schemeKey)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.schemePreview, { backgroundColor: schemeColors.background, borderColor: schemeColors.border }]}>
                    <View style={styles.schemePreviewContent}>
                      <View style={[styles.schemePreviewBox, { backgroundColor: schemeColors.lightGray }]} />
                      <View style={[styles.schemePreviewBox, { backgroundColor: schemeColors.lightGray }]} />
                    </View>
                  </View>
                  <Text style={[
                    getThemedStyles().schemeName,
                    isSelected && { color: accentColor, fontWeight: '600' }
                  ]}>
                    {schemeKey === 'light' ? 'Light' : 'Dark'}
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={20} color={accentColor} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: spacing.xs,
  },
  placeholder: {
    width: 40,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  colorOptionSelected: {
    borderWidth: 2,
  },
  colorCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorCircleSelected: {
    borderColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  schemeOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  schemeOptionSelected: {
    borderWidth: 2,
  },
  schemePreview: {
    width: '100%',
    height: 80,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: spacing.sm,
    padding: spacing.sm,
  },
  schemePreviewContent: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  schemePreviewBox: {
    flex: 1,
    height: 20,
    borderRadius: 4,
  },
  checkIcon: {
    marginTop: spacing.xs,
  },
});


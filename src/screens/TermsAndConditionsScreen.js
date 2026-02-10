import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function TermsAndConditionsScreen({ navigation }) {
  const { colors } = useTheme();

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
    headerTitle: { ...typography.h2, color: colors.text, fontWeight: '600' },
    content: {
      flex: 1,
      padding: spacing.lg,
    },
    section: {
      marginBottom: spacing.xl,
    },
    sectionTitle: {
      ...typography.h3,
      color: colors.text,
      fontWeight: '600',
      marginBottom: spacing.md,
    },
    sectionText: {
      ...typography.body,
      color: colors.textSecondary,
      lineHeight: 24,
      marginBottom: spacing.md,
    },
  });

  const themedStyles = getThemedStyles();

  return (
    <SafeAreaView style={themedStyles.container}>
      <View style={themedStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={themedStyles.headerTitle}>Terms and Conditions</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={themedStyles.content} showsVerticalScrollIndicator={false}>
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>1. Acceptance of Terms</Text>
          <Text style={themedStyles.sectionText}>
            By accessing and using this learning platform, you accept and agree to be bound by the terms and provision of this agreement.
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>2. Use License</Text>
          <Text style={themedStyles.sectionText}>
            Permission is granted to temporarily access the materials on this platform for personal, non-commercial transitory viewing only. This is the grant of a license, not a transfer of title, and under this license you may not:
          </Text>
          <Text style={themedStyles.sectionText}>
            • Modify or copy the materials{'\n'}
            • Use the materials for any commercial purpose or for any public display{'\n'}
            • Attempt to decompile or reverse engineer any software contained on the platform{'\n'}
            • Remove any copyright or other proprietary notations from the materials
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>3. Course Content</Text>
          <Text style={themedStyles.sectionText}>
            All course content, including videos, materials, and resources, are the property of the course creators. Purchased courses are for personal use only and may not be shared, redistributed, or resold.
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>4. User Accounts</Text>
          <Text style={themedStyles.sectionText}>
            You are responsible for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account.
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>5. Payment and Refunds</Text>
          <Text style={themedStyles.sectionText}>
            All course purchases are final. Refunds may be considered on a case-by-case basis within 7 days of purchase if the course content does not match the description.
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>6. Privacy Policy</Text>
          <Text style={themedStyles.sectionText}>
            Your use of this platform is also governed by our Privacy Policy. Please review our Privacy Policy to understand our practices.
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>7. Limitation of Liability</Text>
          <Text style={themedStyles.sectionText}>
            In no event shall the platform or its suppliers be liable for any damages arising out of the use or inability to use the materials on this platform.
          </Text>
        </View>

        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>8. Revisions</Text>
          <Text style={themedStyles.sectionText}>
            The platform may revise these terms of service at any time without notice. By using this platform, you are agreeing to be bound by the then current version of these terms of service.
          </Text>
        </View>

        <View style={{ marginBottom: spacing.xl * 2 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});


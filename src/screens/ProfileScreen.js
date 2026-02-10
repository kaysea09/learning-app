import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { colors, accentColor } = useTheme();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            navigation.reset({
              index: 0,
              routes: [{ name: 'SignIn' }],
            });
          },
        },
      ]
    );
  };

  const getThemedStyles = () => ({
    container: { flex: 1, backgroundColor: colors.background },
    content: { flex: 1, padding: spacing.lg },
    profileHeader: {
      alignItems: 'center',
      paddingVertical: spacing.xl,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: spacing.lg,
    },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.lightGray,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.md,
      overflow: 'hidden',
    },
    name: { ...typography.h2, color: colors.text, marginBottom: spacing.xs },
    email: { ...typography.body, color: colors.textSecondary },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    menuText: { ...typography.body, color: colors.text, marginLeft: spacing.md, flex: 1 },
    menuIcon: { color: colors.text },
    chevronIcon: { color: colors.textSecondary },
  });

  return (
    <SafeAreaView style={getThemedStyles().container}>
      <View style={getThemedStyles().content}>
        <View style={getThemedStyles().profileHeader}>
          <View style={getThemedStyles().avatar}>
            {user?.profilePicture || user?.avatar ? (
              <Image
                source={{ uri: user.profilePicture || user.avatar }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person" size={40} color={colors.textSecondary} />
            )}
          </View>
          <Text style={getThemedStyles().name}>
            {user?.name || user?.username || 'Guest'}
          </Text>
          <Text style={getThemedStyles().email}>
            {user?.email || 'No email'}
          </Text>
        </View>

        <View style={styles.menuSection}>
          <TouchableOpacity
            style={getThemedStyles().menuItem}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Ionicons name="person-outline" size={24} color={getThemedStyles().menuIcon.color} />
            <Text style={getThemedStyles().menuText}>Edit Profile</Text>
            <Ionicons name="chevron-forward" size={20} color={getThemedStyles().chevronIcon.color} />
          </TouchableOpacity>

          <TouchableOpacity
            style={getThemedStyles().menuItem}
            onPress={() => navigation.navigate('Wallet')}
          >
            <Ionicons name="wallet-outline" size={24} color={getThemedStyles().menuIcon.color} />
            <Text style={getThemedStyles().menuText}>Wallet</Text>
            <Ionicons name="chevron-forward" size={20} color={getThemedStyles().chevronIcon.color} />
          </TouchableOpacity>

          <TouchableOpacity
            style={getThemedStyles().menuItem}
            onPress={() => navigation.navigate('Theme')}
          >
            <Ionicons name="color-palette-outline" size={24} color={accentColor} />
            <Text style={[getThemedStyles().menuText, { color: accentColor }]}>Themes</Text>
            <Ionicons name="chevron-forward" size={20} color={getThemedStyles().chevronIcon.color} />
          </TouchableOpacity>

          <TouchableOpacity
            style={getThemedStyles().menuItem}
            onPress={() => navigation.navigate('TermsAndConditions')}
          >
            <Ionicons name="document-text-outline" size={24} color={getThemedStyles().menuIcon.color} />
            <Text style={getThemedStyles().menuText}>Terms and Conditions</Text>
            <Ionicons name="chevron-forward" size={20} color={getThemedStyles().chevronIcon.color} />
          </TouchableOpacity>

          <TouchableOpacity style={getThemedStyles().menuItem} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={24} color={colors.error || '#F44336'} />
            <Text style={[getThemedStyles().menuText, { color: colors.error || '#F44336' }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  menuSection: {
    marginTop: spacing.md,
  },
});

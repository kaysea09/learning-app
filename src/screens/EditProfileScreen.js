import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authAPI } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditProfileScreen({ navigation }) {
  const { user, updateUser } = useAuth();
  const { colors, accentColor } = useTheme();
  const [name, setName] = useState(user?.name || user?.username || '');
  const [username, setUsername] = useState(user?.username || user?.name?.toLowerCase().replace(/\s+/g, '') || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profilePicture, setProfilePicture] = useState(user?.profilePicture || user?.avatar || null);
  const [loading, setLoading] = useState(false);
  const [emailValid, setEmailValid] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name || user.username || '');
      setUsername(user.username || user.name?.toLowerCase().replace(/\s+/g, '') || '');
      setBio(user.bio || '');
      setEmail(user.email || '');
      setProfilePicture(user?.profilePicture || user?.avatar || null);
    }
  }, [user]);

  const requestImagePermission = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to change your profile picture!');
        return false;
      }
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestImagePermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setProfilePicture(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleAvatarPress = () => {
    pickImage();
  };

  const validateEmail = (text) => {
    setEmail(text);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    setEmailValid(emailRegex.test(text));
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (!username.trim()) {
      Alert.alert('Error', 'Please enter a username');
      return;
    }

    if (bio.length > 160) {
      Alert.alert('Error', 'Bio must be 160 characters or less');
      return;
    }

    setLoading(true);
    try {
      const updatedUser = {
        ...user,
        name: name.trim(),
        username: username.trim(),
        bio: bio.trim(),
        email: email.trim(),
        profilePicture: profilePicture,
        avatar: profilePicture,
      };

      try {
        await authAPI.updateProfile({
          name: updatedUser.name,
          username: updatedUser.username,
          bio: updatedUser.bio,
          email: updatedUser.email,
          profilePicture: updatedUser.profilePicture,
        });
      } catch (backendError) {
        console.warn('Backend update failed, saving locally:', backendError);
      }

      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      if (updateUser) {
        updateUser(updatedUser);
      }

      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getThemedStyles = () => ({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.h3, color: colors.text, fontWeight: '600', fontSize: 18 },
    content: { flex: 1 },
    avatar: {
      width: 100,
      height: 100,
      borderRadius: 50,
      backgroundColor: colors.lightGray,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: accentColor,
      overflow: 'hidden',
    },
    fieldLabel: { ...typography.caption, color: colors.textSecondary, fontSize: 13, marginBottom: spacing.sm, fontWeight: '500' },
    fieldInput: { ...typography.body, color: colors.text, fontSize: 16, paddingVertical: spacing.sm, paddingHorizontal: 0 },
    usernamePrefix: { ...typography.body, color: colors.text, fontSize: 16, marginRight: spacing.xs, fontWeight: '500' },
    usernameInput: { ...typography.body, color: colors.text, fontSize: 16, flex: 1, padding: 0 },
    bioInput: { ...typography.body, color: colors.text, fontSize: 16, paddingVertical: spacing.sm, paddingHorizontal: 0, minHeight: 80, textAlignVertical: 'top' },
    bioCounterText: { ...typography.caption, color: colors.textSecondary, fontSize: 12 },
    fieldDivider: { height: 0.5, backgroundColor: colors.border, marginTop: spacing.sm },
    errorText: { ...typography.caption, color: colors.error || '#F44336', fontSize: 12, marginTop: spacing.xs },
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
        <Text style={getThemedStyles().headerTitle}>Edit profile</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={loading}
          style={styles.saveHeaderButton}
        >
          {loading ? (
            <ActivityIndicator color={accentColor} size="small" />
          ) : (
            <Text style={[styles.saveHeaderText, { color: accentColor }]}>Save</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={getThemedStyles().content} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.8}>
              <View style={getThemedStyles().avatar}>
                {profilePicture ? (
                  <Image
                    source={{ uri: profilePicture }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons name="person" size={60} color={colors.text} />
                )}
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.cameraButton, { backgroundColor: accentColor, borderColor: colors.cardBackground }]}
              onPress={handleAvatarPress}
              activeOpacity={0.8}
            >
              <Ionicons name="camera" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.formSection}>
          <View style={styles.fieldContainer}>
            <Text style={getThemedStyles().fieldLabel}>Name</Text>
            <TextInput
              style={getThemedStyles().fieldInput}
              value={name}
              onChangeText={setName}
              placeholder="Add your name"
              placeholderTextColor={colors.textSecondary}
            />
            <View style={getThemedStyles().fieldDivider} />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={getThemedStyles().fieldLabel}>Username</Text>
            <View style={styles.usernameContainer}>
              <Text style={getThemedStyles().usernamePrefix}>@</Text>
              <TextInput
                style={getThemedStyles().usernameInput}
                value={username}
                onChangeText={setUsername}
                placeholder="username"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <View style={getThemedStyles().fieldDivider} />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={getThemedStyles().fieldLabel}>Bio</Text>
            <TextInput
              style={getThemedStyles().bioInput}
              value={bio}
              onChangeText={setBio}
              placeholder="Add a bio to tell your story"
              placeholderTextColor={colors.textSecondary}
              multiline
              maxLength={160}
            />
            <View style={styles.bioCounter}>
              <Text style={getThemedStyles().bioCounterText}>{bio.length}/160</Text>
            </View>
            <View style={getThemedStyles().fieldDivider} />
          </View>

          <View style={styles.fieldContainer}>
            <Text style={getThemedStyles().fieldLabel}>Email</Text>
            <TextInput
              style={getThemedStyles().fieldInput}
              value={email}
              onChangeText={validateEmail}
              placeholder="Add your email"
              placeholderTextColor={colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {!emailValid && email.length > 0 && (
              <Text style={getThemedStyles().errorText}>Please enter a valid email</Text>
            )}
            <View style={getThemedStyles().fieldDivider} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: spacing.xs,
    width: 40,
  },
  saveHeaderButton: {
    padding: spacing.xs,
    minWidth: 50,
    alignItems: 'flex-end',
  },
  saveHeaderText: {
    ...typography.body,
    fontWeight: '600',
    fontSize: 16,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingTop: spacing.xl + spacing.md,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
  },
  formSection: {
    paddingHorizontal: spacing.lg,
  },
  fieldContainer: {
    marginBottom: spacing.md,
  },
  usernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  bioCounter: {
    alignItems: 'flex-end',
    marginTop: spacing.xs,
  },
});

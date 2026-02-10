import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { usersAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function UserProfileScreen({ route, navigation }) {
  const { colors, accentColor } = useTheme();
  const { userId, user: userParam } = route.params || {};
  const [user, setUser] = useState(userParam);
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    try {
      setLoading(true);

      if (userId && !user) {
        try {
          const userData = await usersAPI.getUserById(userId);
          setUser(userData?.user || userData?.data || userData);
        } catch (error) {
          console.error('Error loading user:', error);
          if (userParam) {
            setUser(userParam);
          }
        }
      }

      if (userId) {
        try {
          const tutorialsData = await usersAPI.getTutorialsByUser(userId);
          const tutorialsList = Array.isArray(tutorialsData)
            ? tutorialsData
            : (tutorialsData?.tutorials || tutorialsData?.data || []);
          setTutorials(tutorialsList);
        } catch (error) {
          console.error('Error loading user tutorials:', error);
          setTutorials([]);
        }
      } else if (user?.id || user?._id) {
        try {
          const userObjId = user.id || user._id;
          const tutorialsData = await usersAPI.getTutorialsByUser(userObjId);
          const tutorialsList = Array.isArray(tutorialsData)
            ? tutorialsData
            : (tutorialsData?.tutorials || tutorialsData?.data || []);
          setTutorials(tutorialsList);
        } catch (error) {
          console.error('Error loading user tutorials:', error);
          setTutorials([]);
        }
      } else {
        setTutorials([]);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUserData();
  };

  const formatViews = (views) => {
    if (!views) return '0 views';
    if (typeof views === 'number') {
      if (views >= 1000) return `${(views / 1000).toFixed(1)}k views`;
      return `${views} views`;
    }
    return views;
  };

  const formatDuration = (duration) => {
    if (!duration) return '00:00';
    if (typeof duration === 'number') {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return duration;
  };

  const getThemedStyles = () => ({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.h3, color: colors.text },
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
    userName: { ...typography.h2, color: colors.text, marginBottom: spacing.xs },
    userEmail: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
    statNumber: { ...typography.h2, color: colors.text, fontWeight: 'bold' },
    statLabel: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
    sectionTitle: { ...typography.h3, color: colors.text, fontWeight: 'bold' },
    thumbnail: {
      width: '100%',
      height: 200,
      backgroundColor: colors.lightGray,
      justifyContent: 'center',
      alignItems: 'center',
    },
    playButton: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.text,
      justifyContent: 'center',
      alignItems: 'center',
      opacity: 0.9,
    },
    durationBadge: {
      position: 'absolute',
      bottom: spacing.sm,
      right: spacing.sm,
      backgroundColor: colors.text,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: 4,
    },
    durationText: { ...typography.small, color: colors.background, fontWeight: '600' },
    priceBadge: {
      position: 'absolute',
      top: spacing.sm,
      right: spacing.sm,
      backgroundColor: accentColor,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: 20,
    },
    priceText: { ...typography.caption, color: colors.background, fontWeight: 'bold' },
    tutorialTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.sm, fontWeight: 'bold' },
    viewsText: { ...typography.caption, color: colors.textSecondary },
    emptyText: { ...typography.h3, color: colors.text, marginTop: spacing.md, marginBottom: spacing.xs },
    emptySubtext: { ...typography.body, color: colors.textSecondary },
  });

  const renderTutorial = (tutorial) => {
    const price = tutorial.price || tutorial.cost || 0;
    const themedStyles = getThemedStyles();
    return (
      <TouchableOpacity
        key={tutorial.id || tutorial._id}
        style={styles.tutorialCard}
        onPress={() => navigation.navigate('CourseDetail', { tutorial })}
      >
        <View style={styles.thumbnailContainer}>
          <View style={themedStyles.thumbnail}>
            <View style={styles.playButtonContainer}>
              <View style={themedStyles.playButton}>
                <Ionicons name="play" size={32} color={colors.background} style={{ marginLeft: 2 }} />
              </View>
            </View>
          </View>
          <View style={themedStyles.durationBadge}>
            <Text style={themedStyles.durationText}>
              {formatDuration(tutorial.duration || tutorial.videoDuration)}
            </Text>
          </View>
          <View style={themedStyles.priceBadge}>
            <Text style={themedStyles.priceText}>₦{price.toFixed(2)}</Text>
          </View>
        </View>
        <Text style={themedStyles.tutorialTitle}>
          {tutorial.title || tutorial.name}
        </Text>
        <View style={styles.tutorialFooter}>
          <Text style={themedStyles.viewsText}>
            {formatViews(tutorial.views || tutorial.viewCount)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !user) {
    return (
      <SafeAreaView style={getThemedStyles().container}>
        <View style={getThemedStyles().header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={getThemedStyles().headerTitle}>Profile</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      </SafeAreaView>
    );
  }

  const displayUser = user || { name: 'Unknown User', email: '' };
  const userName = displayUser.name || displayUser.username || 'Unknown User';
  const userEmail = displayUser.email || '';

  return (
    <SafeAreaView style={getThemedStyles().container}>
      <View style={getThemedStyles().header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={getThemedStyles().headerTitle}>Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading && tutorials.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />
          }
        >
          <View style={getThemedStyles().profileHeader}>
            <View style={getThemedStyles().avatar}>
              {user?.profilePicture || user?.avatar ? (
                <Image
                  source={{ uri: user.profilePicture || user.avatar }}
                  style={styles.avatarImage}
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="person" size={50} color={colors.textSecondary} />
              )}
            </View>
            <Text style={getThemedStyles().userName}>{userName}</Text>
            {userEmail ? (
              <Text style={getThemedStyles().userEmail}>{userEmail}</Text>
            ) : null}
            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={getThemedStyles().statNumber}>{tutorials.length}</Text>
                <Text style={getThemedStyles().statLabel}>Tutorials</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={getThemedStyles().sectionTitle}>Tutorials</Text>
            </View>
            {tutorials.length > 0 ? (
              tutorials.map(renderTutorial)
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="videocam-off-outline" size={64} color={colors.textSecondary} />
                <Text style={getThemedStyles().emptyText}>No tutorials posted yet</Text>
                <Text style={getThemedStyles().emptySubtext}>
                  This user hasn't posted any tutorials
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  statsContainer: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  statItem: {
    alignItems: 'center',
    marginHorizontal: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  tutorialCard: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  thumbnailContainer: {
    position: 'relative',
    marginBottom: spacing.sm,
    borderRadius: 12,
    overflow: 'hidden',
  },
  playButtonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tutorialFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.xl * 2,
  },
  emptyContainer: {
    padding: spacing.xl * 2,
    alignItems: 'center',
  },
});

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { tutorialsAPI, purchaseAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function CourseDetailScreen({ route, navigation }) {
  const { tutorial: tutorialParam } = route.params || {};
  const { accentColor, colors } = useTheme();
  const [tutorial, setTutorial] = useState(tutorialParam);
  const [purchased, setPurchased] = useState(false);
  const [loading, setLoading] = useState(false);
  const [purchasing, setPurchasing] = useState(false);
  const [loadingPurchaseStatus, setLoadingPurchaseStatus] = useState(true);

  useEffect(() => {
    loadTutorialDetails();
    checkPurchaseStatus();
  }, []);

  const loadTutorialDetails = async () => {
    if (!tutorialParam?.id && !tutorialParam?._id) return;

    try {
      setLoading(true);
      const tutorialId = tutorialParam.id || tutorialParam._id;
      const tutorialData = await tutorialsAPI.getById(tutorialId);
      setTutorial(tutorialData?.tutorial || tutorialData?.data || tutorialData);
    } catch (error) {
      console.error('Error loading tutorial:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkPurchaseStatus = async () => {
    if (!tutorialParam?.id && !tutorialParam?._id) {
      setLoadingPurchaseStatus(false);
      return;
    }

    try {
      const tutorialId = tutorialParam.id || tutorialParam._id;
      const result = await purchaseAPI.checkPurchase(tutorialId);
      setPurchased(result?.purchased || result?.hasAccess || false);
    } catch (error) {
      console.error('Error checking purchase status:', error);
      setPurchased(false);
    } finally {
      setLoadingPurchaseStatus(false);
    }
  };

  const handlePurchase = async () => {
    if (!tutorial) return;

    const tutorialId = tutorial.id || tutorial._id;
    const tutorialTitle = tutorial.title || tutorial.name;
    const tutorialPrice = tutorial.price || 0;

    Alert.alert(
      'Purchase Course',
      `Purchase "${tutorialTitle}" for ₦${tutorialPrice}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Purchase',
          onPress: async () => {
            setPurchasing(true);
            try {
              await purchaseAPI.purchaseCourse(tutorialId);
              setPurchased(true);
              Alert.alert('Success', 'Course purchased successfully!');
            } catch (error) {
              const errorMessage = error?.message || error?.error || 'Failed to purchase course. Please try again.';
              Alert.alert('Error', errorMessage);
            } finally {
              setPurchasing(false);
            }
          },
        },
      ]
    );
  };

  const handleWatch = () => {
    Alert.alert('Video Player', 'Video player would open here');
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
    thumbnail: {
      width: '100%',
      height: 250,
      backgroundColor: colors.lightGray,
      justifyContent: 'center',
      alignItems: 'center',
    },
    durationBadge: {
      position: 'absolute',
      bottom: spacing.md,
      right: spacing.md,
      backgroundColor: colors.text,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
      borderRadius: 4,
    },
    durationText: { ...typography.small, color: colors.background },
    title: { ...typography.h1, color: colors.text, marginBottom: spacing.lg },
    authorSection: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: spacing.lg,
      paddingBottom: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    authorAvatar: {
      width: 50,
      height: 50,
      borderRadius: 25,
      backgroundColor: colors.text,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: spacing.md,
    },
    authorLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
    authorName: { ...typography.h3, color: colors.text },
    statText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.xs },
    priceSection: {
      backgroundColor: colors.lightGray,
      padding: spacing.lg,
      borderRadius: 12,
      marginBottom: spacing.lg,
    },
    priceLabel: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
    price: { ...typography.h1 },
    sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.md },
    description: { ...typography.body, color: colors.textSecondary, lineHeight: 24 },
    learnText: { ...typography.body, color: colors.text, marginLeft: spacing.sm },
    footer: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.cardBackground,
    },
  });

  if (loading && !tutorial) {
    return (
      <SafeAreaView style={getThemedStyles().container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      </SafeAreaView>
    );
  }

  if (!tutorial) {
    return (
      <SafeAreaView style={getThemedStyles().container}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>No tutorial data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={getThemedStyles().container}>
      <View style={getThemedStyles().header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={getThemedStyles().headerTitle}>Course Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.thumbnailContainer}>
          <View style={getThemedStyles().thumbnail}>
            <Ionicons name="play-circle" size={80} color={colors.text} />
          </View>
          <View style={getThemedStyles().durationBadge}>
            <Text style={getThemedStyles().durationText}>
              {tutorial.duration || tutorial.videoDuration || '00:00'}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          <Text style={getThemedStyles().title}>
            {tutorial.title || tutorial.name}
          </Text>

          <TouchableOpacity
            style={getThemedStyles().authorSection}
            onPress={() => {
              const authorId = tutorial.author?.id || tutorial.author?._id || tutorial.authorId ||
                               tutorial.instructor?.id || tutorial.instructor?._id || tutorial.instructorId;
              const authorName = tutorial.author?.name || tutorial.instructor?.name || tutorial.author;

              if (authorId) {
                navigation.navigate('UserProfile', {
                  userId: authorId,
                  user: tutorial.author || tutorial.instructor || { name: authorName },
                });
              }
            }}
            activeOpacity={0.7}
          >
            <View style={getThemedStyles().authorAvatar}>
              <Ionicons name="person" size={20} color={colors.background} />
            </View>
            <View style={styles.authorInfo}>
              <Text style={getThemedStyles().authorLabel}>Instructor</Text>
              <Text style={getThemedStyles().authorName}>
                {tutorial.author?.name || tutorial.instructor?.name || tutorial.author || 'Unknown'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="eye" size={20} color={colors.textSecondary} />
              <Text style={getThemedStyles().statText}>
                {tutorial.views || tutorial.viewCount || 0} views
              </Text>
            </View>
          </View>

          <View style={getThemedStyles().priceSection}>
            <Text style={getThemedStyles().priceLabel}>Price</Text>
            <Text style={[getThemedStyles().price, { color: accentColor }]}>₦{tutorial.price || 0}</Text>
          </View>

          <View style={styles.descriptionSection}>
            <Text style={getThemedStyles().sectionTitle}>Description</Text>
            <Text style={getThemedStyles().description}>
              {tutorial.description || 'No description available.'}
            </Text>
          </View>

          <View style={styles.whatYouWillLearn}>
            <Text style={getThemedStyles().sectionTitle}>What You'll Learn</Text>
            {[
              'Master the fundamentals',
              'Build real-world projects',
              'Best practices and patterns',
              'Advanced techniques',
            ].map((item, index) => (
              <View key={index} style={styles.learnItem}>
                <Ionicons name="checkmark-circle" size={20} color={accentColor} />
                <Text style={getThemedStyles().learnText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={getThemedStyles().footer}>
        {loadingPurchaseStatus ? (
          <View style={[styles.purchaseButton, { borderColor: accentColor }]}>
            <ActivityIndicator color={accentColor} />
          </View>
        ) : purchased ? (
          <TouchableOpacity
            style={[styles.watchButton, { borderColor: accentColor }]}
            onPress={handleWatch}
          >
            <Ionicons name="play" size={20} color={accentColor} />
            <Text style={[styles.watchButtonText, { color: accentColor }]}>Watch Now</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[
              styles.purchaseButton,
              { borderColor: accentColor },
              purchasing && styles.purchaseButtonDisabled
            ]}
            onPress={handlePurchase}
            disabled={purchasing}
          >
            {purchasing ? (
              <ActivityIndicator color={accentColor} />
            ) : (
              <Text style={[styles.purchaseButtonText, { color: accentColor }]}>
                Purchase for ₦{tutorial.price || 0}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  thumbnailContainer: {
    position: 'relative',
    marginBottom: spacing.lg,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  authorInfo: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.lg,
  },
  descriptionSection: {
    marginBottom: spacing.lg,
  },
  whatYouWillLearn: {
    marginBottom: spacing.xl,
  },
  learnItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  purchaseButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    paddingVertical: spacing.md,
    borderRadius: 12,
    alignItems: 'center',
  },
  purchaseButtonText: {
    ...typography.h3,
    fontWeight: '600',
  },
  watchButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    paddingVertical: spacing.md,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  watchButtonText: {
    ...typography.h3,
    marginLeft: spacing.sm,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...typography.body,
  },
  purchaseButtonDisabled: {
    opacity: 0.6,
  },
});

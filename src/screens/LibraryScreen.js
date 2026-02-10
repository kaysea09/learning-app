import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { purchaseAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function LibraryScreen({ navigation }) {
  const { colors } = useTheme();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      setLoading(true);
      const data = await purchaseAPI.getPurchases();
      const purchasesList = Array.isArray(data)
        ? data
        : (data?.purchases || data?.data || []);
      setPurchases(purchasesList);
    } catch (error) {
      console.error('Error loading purchases:', error);
      setPurchases([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadPurchases();
  };

  const renderPurchase = (purchase) => {
    const tutorial = purchase.tutorial || purchase;
    const authorId = tutorial.author?.id || tutorial.author?._id || tutorial.authorId ||
                     tutorial.instructor?.id || tutorial.instructor?._id || tutorial.instructorId;
    const authorName = tutorial.author?.name || tutorial.instructor?.name || tutorial.author;

    return (
      <TouchableOpacity
        key={purchase.id || purchase._id}
        style={[styles.courseCard, { backgroundColor: colors.cardBackground }]}
        onPress={() => navigation.navigate('CourseDetail', { tutorial })}
      >
        <View style={[styles.thumbnail, { backgroundColor: colors.lightGray }]}>
          <Ionicons name="play-circle" size={40} color={colors.textSecondary} />
        </View>
        <View style={styles.courseInfo}>
          <Text style={[styles.courseTitle, { color: colors.text }]}>
            {tutorial.title || tutorial.name}
          </Text>
          <TouchableOpacity
            onPress={() => {
              if (authorId) {
                navigation.navigate('UserProfile', {
                  userId: authorId,
                  user: tutorial.author || tutorial.instructor || { name: authorName },
                });
              }
            }}
            activeOpacity={0.7}
          >
            <Text style={[styles.courseAuthor, { color: colors.textSecondary }]}>
              {authorName || 'Unknown'}
            </Text>
          </TouchableOpacity>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Library</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Your purchased courses</Text>
      </View>

      {loading && purchases.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      ) : (
        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />
          }
        >
          {purchases.length > 0 ? (
            purchases.map(renderPurchase)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="library-outline" size={64} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.text }]}>No purchased courses yet</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Purchase courses to access them here
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.h1,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  courseInfo: {
    flex: 1,
  },
  courseTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  courseAuthor: {
    ...typography.caption,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: spacing.xl * 2,
  },
  emptyText: {
    ...typography.h3,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtext: {
    ...typography.body,
    textAlign: 'center',
  },
});

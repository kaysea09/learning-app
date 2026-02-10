import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { tutorialsAPI, categoriesAPI } from '../services/api';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_WIDTH = (width - (spacing.md * 3)) / COLUMN_COUNT; // Adjust for margins
const ITEM_HEIGHT = ITEM_WIDTH * 1.6; // 9:16 aspect ratio roughly

const defaultCategories = [
  { id: 1, name: 'All' },
  { id: 2, name: 'Coding' },
  { id: 3, name: 'Design' },
  { id: 4, name: 'Cooking' },
  { id: 5, name: 'Fitness' },
  { id: 6, name: 'Music' },
];

const placeholderExploreData = [
  {
    id: 1,
    title: 'Advanced React Patterns',
    author: { name: 'Alex Rivers', avatar: 'https://i.pravatar.cc/150?u=1' },
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=1200&fit=crop',
    views: '12k',
    category: 'Coding'
  },
  {
    id: 2,
    title: 'Mobile UI Design',
    author: { name: 'Sarah Jenkins', avatar: 'https://i.pravatar.cc/150?u=2' },
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=1200&fit=crop',
    views: '8.5k',
    category: 'Design'
  },
  {
    id: 3,
    title: 'Healthy Pasta',
    author: { name: 'Chef Marco', avatar: 'https://i.pravatar.cc/150?u=3' },
    thumbnail: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&h=1200&fit=crop',
    views: '45k',
    category: 'Cooking'
  },
  {
    id: 4,
    title: 'JS Essentials',
    author: { name: 'David Chen', avatar: 'https://i.pravatar.cc/150?u=4' },
    thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e6977beab8?w=800&h=1200&fit=crop',
    views: '22k',
    category: 'Coding'
  },
  {
    id: 5,
    title: 'HIIT Workout',
    author: { name: 'Mike Johnson', avatar: 'https://i.pravatar.cc/150?u=6' },
    thumbnail: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=1200&fit=crop',
    views: '15k',
    category: 'Fitness'
  },
  {
    id: 6,
    title: 'Guitar Basics',
    author: { name: 'Anna Lee', avatar: 'https://i.pravatar.cc/150?u=7' },
    thumbnail: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&h=1200&fit=crop',
    views: '9k',
    category: 'Music'
  },
];

export default function ExploreScreen({ navigation }) {
  const { colors, accentColor } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [categories, setCategories] = useState(defaultCategories);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tutorialsData, categoriesData] = await Promise.all([
        tutorialsAPI.getAll().catch(() => ({ tutorials: [] })),
        categoriesAPI.getAll().catch(() => ({ categories: [] })),
      ]);

      const tutorialsList = tutorialsData?.tutorials || tutorialsData?.data || tutorialsData || [];
      const categoriesList = categoriesData?.categories || categoriesData?.data || categoriesData || [];

      // If we have real data, use it, otherwise fallback to placeholders
      setTutorials(tutorialsList.length > 0 ? tutorialsList : placeholderExploreData);
      
      if (categoriesList.length > 0) {
        setCategories([{ id: 'all', name: 'All' }, ...categoriesList]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setTutorials(placeholderExploreData);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const getFilteredContent = () => {
    let content = tutorials;

    // Filter by Category
    if (selectedCategory !== 'All') {
      content = content.filter(item => 
        (item.category || item.categoryName) === selectedCategory
      );
    }

    // Filter by Search
    if (searchQuery.trim()) {
      const lowerQuery = searchQuery.toLowerCase();
      content = content.filter(item => 
        (item.title || item.name || '').toLowerCase().includes(lowerQuery) ||
        (item.author?.name || item.author || '').toLowerCase().includes(lowerQuery)
      );
    }

    return content;
  };

  const renderCategoryItem = (category) => {
    const isSelected = selectedCategory === (category.name || category);
    return (
      <TouchableOpacity
        key={category.id || category}
        style={[
          styles.categoryChip,
          {
            backgroundColor: isSelected ? accentColor : colors.cardBackground,
            borderColor: isSelected ? accentColor : colors.border,
          }
        ]}
        onPress={() => setSelectedCategory(category.name || category)}
      >
        <Text style={[
          styles.categoryText,
          { color: isSelected ? '#FFF' : colors.text }
        ]}>
          {category.name || category}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderGridItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={[styles.gridItem, { backgroundColor: colors.cardBackground }]}
        onPress={() => navigation.navigate('CourseDetail', { tutorial: item })}
        activeOpacity={0.8}
      >
        <Image
          source={{ uri: item.thumbnail || item.image || 'https://via.placeholder.com/150' }}
          style={styles.gridImage}
          resizeMode="cover"
        />
        <View style={styles.gridItemOverlay}>
          <Text style={styles.gridItemViews}>
            <Ionicons name="play" size={10} color="#FFF" /> {item.views || item.viewCount || '0'}
          </Text>
        </View>
        <View style={styles.gridItemContent}>
          <Text style={[styles.gridItemTitle, { color: colors.text }]} numberOfLines={2}>
            {item.title || item.name}
          </Text>
          <View style={styles.gridItemAuthor}>
            {item.author?.avatar ? (
              <Image source={{ uri: item.author.avatar }} style={styles.gridAuthorAvatar} />
            ) : (
              <Ionicons name="person-circle" size={16} color={colors.textSecondary} />
            )}
            <Text style={[styles.gridAuthorName, { color: colors.textSecondary }]} numberOfLines={1}>
              {item.author?.name || item.author || 'Unknown'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header & Search */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.searchContainer, { backgroundColor: colors.cardBackground }]}>
          <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search tutorials, accounts..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        
        {/* Categories */}
        <View style={styles.categoriesContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
          >
            {categories.map(renderCategoryItem)}
          </ScrollView>
        </View>
      </View>

      {/* Grid Content */}
      <FlatList
        data={getFilteredContent()}
        renderItem={renderGridItem}
        keyExtractor={(item) => (item.id || item._id || Math.random()).toString()}
        numColumns={COLUMN_COUNT}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridColumnWrapper}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={accentColor} />
        }
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No results found
              </Text>
            </View>
          )
        }
      />
      
      {loading && tutorials.length === 0 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={accentColor} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    height: '100%',
  },
  categoriesContainer: {
    marginTop: spacing.xs,
  },
  categoriesContent: {
    paddingHorizontal: spacing.md,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: spacing.sm,
  },
  categoryText: {
    ...typography.caption,
    fontWeight: '600',
  },
  gridContent: {
    padding: spacing.md,
  },
  gridColumnWrapper: {
    justifyContent: 'space-between',
  },
  gridItem: {
    width: ITEM_WIDTH,
    marginBottom: spacing.md,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  gridImage: {
    width: '100%',
    height: ITEM_HEIGHT,
    backgroundColor: '#eee',
  },
  gridItemOverlay: {
    position: 'absolute',
    top: ITEM_HEIGHT - 24,
    left: spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  gridItemViews: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  gridItemContent: {
    padding: spacing.sm,
  },
  gridItemTitle: {
    ...typography.caption,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  gridItemAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gridAuthorAvatar: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 4,
  },
  gridAuthorName: {
    fontSize: 10,
    flex: 1,
  },
  emptyContainer: {
    paddingTop: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: spacing.md,
    ...typography.body,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

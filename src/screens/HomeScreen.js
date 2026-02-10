import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  StatusBar,
  Animated,
  Platform,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video, ResizeMode } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import { tutorialsAPI, categoriesAPI } from '../services/api';

const { width, height } = Dimensions.get('window');

const defaultCategories = [
  { id: 'all', name: 'All' },
  { id: 'coding', name: 'Coding' },
  { id: 'design', name: 'Design' },
  { id: 'cooking', name: 'Cooking' },
  { id: 'fitness', name: 'Fitness' },
  { id: 'music', name: 'Music' },
];

const placeholderTutorials = [
  {
    id: 1,
    title: 'Mastering Advanced React Hooks & Context API',
    author: { name: 'Alex Rivers', id: '1', avatar: 'https://i.pravatar.cc/150?u=1' },
    likes: '12.5k',
    comments: '482',
    shares: '1.2k',
    description: 'Learn how to use React Hooks like a pro! #react #coding #webdev',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&h=600&fit=crop',
  },
  {
    id: 2,
    title: 'UI/UX Principles for Modern Mobile Apps',
    author: { name: 'Sarah Jenkins', id: '2', avatar: 'https://i.pravatar.cc/150?u=2' },
    likes: '8.1k',
    comments: '234',
    shares: '567',
    description: 'Design beautiful mobile interfaces that users love. #design #uiux #mobile',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=600&fit=crop',
  },
  {
    id: 3,
    title: 'Quick & Healthy Mediterranean Recipes',
    author: { name: 'Chef Marco', id: '3', avatar: 'https://i.pravatar.cc/150?u=3' },
    likes: '45.2k',
    comments: '1.2k',
    shares: '8.9k',
    description: 'Healthy and delicious meals in under 30 minutes. #cooking #food #healthy',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&h=600&fit=crop',
  },
  {
    id: 4,
    title: 'Complete JavaScript Mastery Course',
    author: { name: 'David Chen', id: '4', avatar: 'https://i.pravatar.cc/150?u=4' },
    likes: '22.3k',
    comments: '890',
    shares: '3.4k',
    description: 'From zero to hero in JavaScript. The only course you need. #javascript #coding',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e6977beab8?w=800&h=600&fit=crop',
  },
  {
    id: 5,
    title: '30-Minute Full Body Workout',
    author: { name: 'Mike Johnson', id: '6', avatar: 'https://i.pravatar.cc/150?u=6' },
    likes: '15.7k',
    comments: '560',
    shares: '2.1k',
    description: 'Get fit with this intense full body workout routine. #fitness #workout #gym',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop',
  },
];

const VideoItem = ({ item, isActive, bottomTabHeight, navigation }) => {
  const videoRef = useRef(null);
  const [status, setStatus] = useState({});
  const [isLiked, setIsLiked] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isActive && isFocused) {
      videoRef.current?.playAsync();
    } else {
      videoRef.current?.pauseAsync();
    }
  }, [isActive, isFocused]);

  const togglePlay = () => {
    if (status.isPlaying) {
      videoRef.current?.pauseAsync();
    } else {
      videoRef.current?.playAsync();
    }
  };

  // Calculate height to account for bottom tab bar and status bar
  // We want the video to fill the available space
  const itemHeight = height - bottomTabHeight - (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0);

  return (
    <View style={[styles.videoContainer, { height: itemHeight }]}>
      <TouchableOpacity activeOpacity={1} onPress={togglePlay} style={styles.videoWrapper}>
        <Video
          ref={videoRef}
          style={styles.video}
          source={{ uri: item.videoUrl }}
          resizeMode={ResizeMode.COVER}
          isLooping
          onPlaybackStatusUpdate={status => setStatus(status)}
          shouldPlay={isActive}
        />
        
        {!status.isPlaying && (
          <View style={styles.pauseOverlay}>
            <Ionicons name="play" size={60} color="rgba(255, 255, 255, 0.6)" />
          </View>
        )}
      </TouchableOpacity>

      {/* Right Sidebar */}
      <View style={styles.rightSidebar}>
        <View style={styles.sidebarItem}>
          <TouchableOpacity 
            style={styles.avatarContainer}
            onPress={() => navigation.navigate('UserProfile', { userId: item.author.id, user: item.author })}
          >
            <Image source={{ uri: item.author.avatar }} style={styles.avatar} />
            <View style={styles.followBadge}>
              <Ionicons name="add" size={12} color="#FFF" />
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.sidebarItem} 
          onPress={() => setIsLiked(!isLiked)}
        >
          <Ionicons 
            name="heart" 
            size={35} 
            color={isLiked ? '#FF2D55' : '#FFF'} 
          />
          <Text style={styles.sidebarText}>{item.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.sidebarItem}
          onPress={() => navigation.navigate('CourseDetail', { tutorial: item })}
        >
          <Ionicons name="chatbubble-ellipses" size={35} color="#FFF" />
          <Text style={styles.sidebarText}>{item.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.sidebarItem}>
          <Ionicons name="share-social" size={35} color="#FFF" />
          <Text style={styles.sidebarText}>{item.shares}</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Overlay */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.bottomOverlay}
      >
        <View style={styles.bottomContent}>
          <TouchableOpacity onPress={() => navigation.navigate('UserProfile', { userId: item.author.id, user: item.author })}>
            <Text style={styles.authorName}>@{item.author.name}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('CourseDetail', { tutorial: item })}>
            <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
          </TouchableOpacity>
          <View style={styles.musicRow}>
            <Ionicons name="musical-notes" size={16} color="#FFF" />
            <Text style={styles.musicText}>Original Sound - {item.author.name}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { accentColor, colors } = useTheme();
  const [activeTab, setActiveTab] = useState('For You');
  const [tutorials, setTutorials] = useState(placeholderTutorials);
  const [activeIndex, setActiveIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(defaultCategories);
  
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await categoriesAPI.getAll();
      if (response?.categories?.length > 0) {
        setCategories([{ id: 'all', name: 'All' }, ...response.categories]);
      }
    } catch (error) {
      console.log('Error loading categories:', error);
    }
  };

  const getFilteredTutorials = () => {
    let filtered = tutorials;

    // Filter by Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        (t.title || t.name || '').toLowerCase().includes(query) ||
        (t.description || '').toLowerCase().includes(query) ||
        (t.author?.name || t.author || '').toLowerCase().includes(query)
      );
    }

    // Filter by Category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(t => 
        (t.category || t.categoryName) === selectedCategory
      );
    }

    return filtered;
  };

  // Safe access to tab bar height
  let bottomTabHeight = 0;
  try {
    bottomTabHeight = useBottomTabBarHeight();
  } catch (e) {
    bottomTabHeight = 49; // Default fallback
  }

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50
  }).current;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Top Header & Search Overlay */}
      <View style={styles.topOverlay}>
        {/* Search Bar */}
        <View style={styles.searchBarContainer}>
          <Ionicons name="search" size={20} color="#FFF" style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor="rgba(255,255,255,0.7)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#FFF" />
            </TouchableOpacity>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity onPress={() => setActiveTab('Following')}>
            <Text style={[
              styles.headerText, 
              activeTab === 'Following' ? styles.headerTextActive : styles.headerTextInactive
            ]}>
              Following
            </Text>
          </TouchableOpacity>
          <View style={styles.headerDivider} />
          <TouchableOpacity onPress={() => setActiveTab('For You')}>
            <Text style={[
              styles.headerText, 
              activeTab === 'For You' ? styles.headerTextActive : styles.headerTextInactive
            ]}>
              For You
            </Text>
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
          style={styles.categoriesContainer}
        >
          {categories.map((cat) => {
            const isSelected = selectedCategory === (cat.name || cat);
            return (
              <TouchableOpacity
                key={cat.id || cat}
                style={[
                  styles.categoryChip,
                  isSelected && { backgroundColor: accentColor, borderColor: accentColor }
                ]}
                onPress={() => setSelectedCategory(cat.name || cat)}
              >
                <Text style={[
                  styles.categoryText,
                  isSelected && { fontWeight: 'bold' }
                ]}>
                  {cat.name || cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={getFilteredTutorials()}
        renderItem={({ item, index }) => (
          <VideoItem 
            item={item} 
            isActive={index === activeIndex}
            bottomTabHeight={bottomTabHeight}
            navigation={navigation}
          />
        )}
        keyExtractor={item => item.id.toString()}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={height - bottomTabHeight - (Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0)}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        initialNumToRender={1}
        maxToRenderPerBatch={2}
        windowSize={3}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No videos found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  videoContainer: {
    width: width,
    position: 'relative',
    backgroundColor: 'black',
  },
  videoWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  pauseOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerOverlay: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  headerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  headerTextActive: {
    opacity: 1,
    fontWeight: 'bold',
  },
  headerTextInactive: {
    opacity: 0.6,
  },
  headerDivider: {
    width: 1,
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 15,
  },
  rightSidebar: {
    position: 'absolute',
    right: 10,
    bottom: 100,
    alignItems: 'center',
    zIndex: 10,
  },
  sidebarItem: {
    marginBottom: 20,
    alignItems: 'center',
  },
  sidebarText: {
    color: '#FFF',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  avatarContainer: {
    marginBottom: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  followBadge: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    backgroundColor: '#FF2D55',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    justifyContent: 'flex-end',
    paddingBottom: 20,
    paddingHorizontal: 15,
    zIndex: 5,
  },
  bottomContent: {
    paddingRight: 60, // Make room for right sidebar
  },
  authorName: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  description: {
    color: '#FFF',
    fontSize: 14,
    marginBottom: 10,
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  musicRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  musicText: {
    color: '#FFF',
    fontSize: 14,
    marginLeft: 10,
  },
});

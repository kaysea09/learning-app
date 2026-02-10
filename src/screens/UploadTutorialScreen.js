import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  Image,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { spacing, typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { tutorialsAPI, categoriesAPI } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function UploadTutorialScreen({ navigation }) {
  const { accentColor, colors } = useTheme();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [videoUri, setVideoUri] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailUri, setThumbnailUri] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryDropdownVisible, setCategoryDropdownVisible] = useState(false);

  const defaultCategories = [
    'Art',
    'Business',
    'Coding',
    'Cooking',
    'Design',
    'Fitness',
    'Makeup',
    'Music',
    'Photography',
    'Social Media',
  ].sort();

  React.useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const fetchedCategories = await categoriesAPI.getAll();
      if (fetchedCategories && fetchedCategories.length > 0) {
        // Extract category names and sort alphabetically
        const categoryNames = fetchedCategories
          .map(cat => cat.name || cat)
          .filter(Boolean)
          .sort();
        setCategories(categoryNames.length > 0 ? categoryNames : defaultCategories);
      } else {
        setCategories(defaultCategories);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategories(defaultCategories);
    } finally {
      setLoadingCategories(false);
    }
  };

  const requestImagePermission = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Sorry, we need camera roll permissions to upload images!');
        return false;
      }
    }
    return true;
  };

  const pickThumbnail = async () => {
    const hasPermission = await requestImagePermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setThumbnailUri(result.assets[0].uri);
        setThumbnailFile(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const pickVideo = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const file = result.assets[0];
        if (file.size > 500 * 1024 * 1024) {
          Alert.alert('Error', 'File size must be less than 500MB');
          return;
        }
        setVideoUri(file.uri);
        setVideoFile(file);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick video');
    }
  };

  const handlePublish = async () => {
    if (!videoUri || !title || !description || !category || !price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    setLoading(true);
    try {
      const tutorialData = {
        title,
        subtitle: subtitle || undefined,
        description,
        category,
        price: priceNum,
        video: videoFile ? {
          uri: videoFile.uri,
          type: videoFile.mimeType || 'video/mp4',
          name: videoFile.name || 'video.mp4',
        } : null,
        thumbnail: thumbnailFile ? {
          uri: thumbnailFile.uri,
          type: thumbnailFile.type || 'image/jpeg',
          name: thumbnailFile.fileName || 'thumbnail.jpg',
        } : null,
      };

      await tutorialsAPI.create(tutorialData);

      Alert.alert('Success', 'Course published successfully!', [
        {
          text: 'OK',
          onPress: () => {
            setTitle('');
            setSubtitle('');
            setDescription('');
            setCategory('');
            setPrice('');
            setVideoUri(null);
            setVideoFile(null);
            setThumbnailUri(null);
            setThumbnailFile(null);
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      const errorMessage = error?.message || error?.error || 'Failed to publish course. Please try again.';
      Alert.alert('Error', errorMessage);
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
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { ...typography.h2, color: colors.text, fontWeight: '600' },
    section: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    sectionTitle: {
      ...typography.h3,
      color: colors.text,
      fontWeight: '600',
      marginBottom: spacing.md,
    },
    sectionDescription: {
      ...typography.caption,
      color: colors.textSecondary,
      marginBottom: spacing.md,
      lineHeight: 18,
    },
    label: {
      ...typography.body,
      color: colors.text,
      fontWeight: '500',
      marginBottom: spacing.sm,
    },
    required: {
      color: accentColor,
    },
    input: {
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      ...typography.body,
      color: colors.text,
      minHeight: 48,
    },
    textArea: {
      minHeight: 120,
      paddingTop: spacing.md,
      textAlignVertical: 'top',
    },
    thumbnailContainer: {
      width: '100%',
      aspectRatio: 16 / 9,
      backgroundColor: colors.lightGray,
      borderRadius: 8,
      overflow: 'hidden',
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
    },
    thumbnailImage: {
      width: '100%',
      height: '100%',
    },
    thumbnailPlaceholder: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    uploadButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.cardBackground,
    },
    uploadButtonText: {
      ...typography.body,
      color: colors.text,
      marginLeft: spacing.sm,
      fontWeight: '500',
    },
    videoInfo: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: spacing.sm,
    },
    videoInfoText: {
      ...typography.caption,
      color: colors.textSecondary,
      marginLeft: spacing.xs,
    },
    dropdownButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.cardBackground,
      borderWidth: 2,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      minHeight: 56,
      marginTop: spacing.sm,
    },
    dropdownButtonText: {
      ...typography.body,
      color: colors.text,
    },
    dropdownButtonTextPlaceholder: {
      color: colors.textSecondary,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.cardBackground,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '50%',
      paddingTop: spacing.md,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      ...typography.h3,
      color: colors.text,
      fontWeight: '600',
    },
    categoryItem: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    categoryItemText: {
      ...typography.body,
      color: colors.text,
    },
    categoryItemSelected: {
      backgroundColor: colors.lightGray,
    },
    categoryItemTextSelected: {
      color: accentColor,
      fontWeight: '600',
    },
    publishButton: {
      backgroundColor: accentColor,
      paddingVertical: spacing.md,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: spacing.lg,
      marginVertical: spacing.xl,
      flexDirection: 'row',
    },
    publishButtonText: {
      ...typography.h3,
      color: colors.background,
      fontWeight: '600',
      letterSpacing: 0.5,
    },
    publishButtonDisabled: {
      opacity: 0.6,
    },
  });

  const themedStyles = getThemedStyles();

  return (
    <SafeAreaView style={themedStyles.container}>
      <View style={themedStyles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={themedStyles.headerTitle}>Create Course</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Course Title Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>Course Title</Text>
          <Text style={themedStyles.sectionDescription}>
            Create a clear, engaging title that captures what students will learn
          </Text>
          <Text style={themedStyles.label}>
            Title <Text style={themedStyles.required}>*</Text>
          </Text>
          <TextInput
            style={themedStyles.input}
            placeholder="e.g., Complete Web Development Bootcamp"
            placeholderTextColor={colors.textSecondary}
            value={title}
            onChangeText={setTitle}
            maxLength={60}
          />
          <Text style={[themedStyles.sectionDescription, { marginTop: spacing.xs }]}>
            {title.length}/60 characters
          </Text>
        </View>

        {/* Course Subtitle Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.label}>Subtitle</Text>
          <Text style={[themedStyles.sectionDescription, { marginTop: -spacing.xs, marginBottom: spacing.md }]}>
            A concise subtitle helps students understand what your course is about
          </Text>
          <TextInput
            style={themedStyles.input}
            placeholder="e.g., Learn HTML, CSS, JavaScript, React, Node.js, and more!"
            placeholderTextColor={colors.textSecondary}
            value={subtitle}
            onChangeText={setSubtitle}
            maxLength={120}
          />
          <Text style={[themedStyles.sectionDescription, { marginTop: spacing.xs }]}>
            {subtitle.length}/120 characters
          </Text>
        </View>

        {/* Course Image Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>Course Image</Text>
          <Text style={themedStyles.sectionDescription}>
            Upload a course image that represents your course (Recommended: 16:9 ratio)
          </Text>
          {thumbnailUri ? (
            <TouchableOpacity
              style={themedStyles.thumbnailContainer}
              onPress={pickThumbnail}
              activeOpacity={0.8}
            >
              <Image source={{ uri: thumbnailUri }} style={themedStyles.thumbnailImage} />
            </TouchableOpacity>
          ) : (
            <View style={themedStyles.thumbnailContainer}>
              <View style={themedStyles.thumbnailPlaceholder}>
                <Ionicons name="image-outline" size={48} color={colors.textSecondary} />
                <Text style={[themedStyles.sectionDescription, { marginTop: spacing.sm }]}>
                  No image uploaded
                </Text>
              </View>
            </View>
          )}
          <TouchableOpacity style={themedStyles.uploadButton} onPress={pickThumbnail}>
            <Ionicons name="image-outline" size={20} color={colors.text} />
            <Text style={themedStyles.uploadButtonText}>
              {thumbnailUri ? 'Change Image' : 'Upload Course Image'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Course Description Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>Course Description</Text>
          <Text style={themedStyles.sectionDescription}>
            Provide a detailed description of what students will learn in your course
          </Text>
          <Text style={themedStyles.label}>
            Description <Text style={themedStyles.required}>*</Text>
          </Text>
          <TextInput
            style={[themedStyles.input, themedStyles.textArea]}
            placeholder="Describe what students will learn, what they'll build, and why this course is valuable..."
            placeholderTextColor={colors.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={6}
          />
        </View>

        {/* Category Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>Category</Text>
          <Text style={themedStyles.sectionDescription}>
            Choose a category that best fits your course
          </Text>
          <Text style={themedStyles.label}>
            Category <Text style={themedStyles.required}>*</Text>
          </Text>
          {loadingCategories ? (
            <ActivityIndicator size="small" color={accentColor} style={{ marginTop: spacing.md }} />
          ) : (
            <>
              <TouchableOpacity
                style={[
                  themedStyles.dropdownButton,
                  categoryDropdownVisible && { borderColor: accentColor }
                ]}
                onPress={() => setCategoryDropdownVisible(true)}
                activeOpacity={0.7}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[
                    themedStyles.dropdownButtonText,
                    !category && themedStyles.dropdownButtonTextPlaceholder
                  ]}>
                    {category || 'Select a category'}
                  </Text>
                </View>
                <View style={[
                  styles.dropdownIconContainer,
                  { backgroundColor: colors.lightGray }
                ]}>
                  <Ionicons 
                    name={categoryDropdownVisible ? "chevron-up" : "chevron-down"} 
                    size={24} 
                    color={colors.text} 
                  />
                </View>
              </TouchableOpacity>

              <Modal
                visible={categoryDropdownVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setCategoryDropdownVisible(false)}
              >
                <TouchableOpacity
                  style={themedStyles.modalOverlay}
                  activeOpacity={1}
                  onPress={() => setCategoryDropdownVisible(false)}
                >
                  <View style={themedStyles.modalContent}>
                    <View style={themedStyles.modalHeader}>
                      <Text style={themedStyles.modalTitle}>Select Category</Text>
                      <TouchableOpacity onPress={() => setCategoryDropdownVisible(false)}>
                        <Ionicons name="close" size={24} color={colors.text} />
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={categories}
                      keyExtractor={(item) => item}
                      renderItem={({ item }) => {
                        const isSelected = category === item;
                        return (
                          <TouchableOpacity
                            style={[
                              themedStyles.categoryItem,
                              isSelected && themedStyles.categoryItemSelected,
                            ]}
                            onPress={() => {
                              setCategory(item);
                              setCategoryDropdownVisible(false);
                            }}
                            activeOpacity={0.7}
                          >
                            <Text style={[
                              themedStyles.categoryItemText,
                              isSelected && themedStyles.categoryItemTextSelected,
                            ]}>
                              {item}
                            </Text>
                            {isSelected && (
                              <Ionicons 
                                name="checkmark" 
                                size={20} 
                                color={accentColor} 
                                style={{ position: 'absolute', right: spacing.lg }}
                              />
                            )}
                          </TouchableOpacity>
                        );
                      }}
                    />
                  </View>
                </TouchableOpacity>
              </Modal>
            </>
          )}
        </View>

        {/* Video Upload Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>Course Video</Text>
          <Text style={themedStyles.sectionDescription}>
            Upload your course video (MP4, MOV, or AVI format, max 500MB)
          </Text>
          <Text style={themedStyles.label}>
            Video <Text style={themedStyles.required}>*</Text>
          </Text>
          <TouchableOpacity style={themedStyles.uploadButton} onPress={pickVideo}>
            <Ionicons name="videocam-outline" size={20} color={colors.text} />
            <Text style={themedStyles.uploadButtonText}>
              {videoUri ? 'Change Video' : 'Upload Video'}
            </Text>
          </TouchableOpacity>
          {videoUri && videoFile && (
            <View style={themedStyles.videoInfo}>
              <Ionicons name="checkmark-circle" size={16} color={accentColor} />
              <Text style={themedStyles.videoInfoText}>
                {videoFile.name || 'Video selected'} ({(videoFile.size / (1024 * 1024)).toFixed(2)} MB)
              </Text>
            </View>
          )}
        </View>

        {/* Pricing Section */}
        <View style={themedStyles.section}>
          <Text style={themedStyles.sectionTitle}>Pricing</Text>
          <Text style={themedStyles.sectionDescription}>
            Set the price for your course
          </Text>
          <Text style={themedStyles.label}>
            Price (₦) <Text style={themedStyles.required}>*</Text>
          </Text>
          <TextInput
            style={themedStyles.input}
            placeholder="0.00"
            placeholderTextColor={colors.textSecondary}
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Publish Button */}
        <TouchableOpacity
          style={[
            themedStyles.publishButton,
            loading && themedStyles.publishButtonDisabled,
          ]}
          onPress={handlePublish}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={colors.background} />
          ) : (
            <>
              <Text style={themedStyles.publishButtonText}>PUBLISH COURSE</Text>
              <Ionicons name="checkmark-circle" size={20} color={colors.background} style={{ marginLeft: spacing.sm }} />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dropdownIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.sm,
  },
});

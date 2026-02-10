# Learning App - Video Tutorial Platform

A React Native mobile application where users can upload video tutorials for a cost and other users can purchase and access those courses. The app is integrated with a backend API hosted on Railway.

## Features

- **Authentication**: Sign up and sign in with backend API integration
- **Home Screen**: Browse popular categories and featured tutorials from the backend
- **Upload Tutorials**: Creators can upload video tutorials with pricing
- **Course Details**: View course information and purchase courses
- **Purchase System**: Purchase courses to access video content
- **Library**: View all purchased courses
- **User Profile**: Manage account settings and view user information

## Backend Integration

The app is integrated with the backend API at:
- **Base URL**: `https://booking-backend-staging.up.railway.app`

### API Endpoints Used:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `GET /api/auth/me` - Get current user
- `GET /api/tutorials` - Get all tutorials
- `GET /api/tutorials/:id` - Get tutorial by ID
- `POST /api/tutorials` - Create new tutorial (with video upload)
- `GET /api/categories` - Get all categories
- `POST /api/purchases` - Purchase a course
- `GET /api/purchases` - Get user's purchases
- `GET /api/purchases/check/:id` - Check if course is purchased

## Design Theme

The app features a modern design with a dark red (#8B0000) primary color theme, matching the provided design mockups.

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device (for testing)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Scan the QR code with Expo Go app (iOS) or Expo Go app (Android)

## Project Structure

```
learning-app/
├── App.js                 # Main app entry point with AuthProvider
├── src/
│   ├── constants/
│   │   └── theme.js      # Theme colors and typography
│   ├── context/
│   │   └── AuthContext.js # Authentication state management
│   ├── services/
│   │   └── api.js        # API service layer with axios
│   ├── navigation/
│   │   └── MainTabs.js   # Bottom tab navigation
│   └── screens/
│       ├── OnboardingScreen.js
│       ├── SignInScreen.js
│       ├── SignUpScreen.js
│       ├── HomeScreen.js
│       ├── UploadTutorialScreen.js
│       ├── CourseDetailScreen.js
│       ├── ExploreScreen.js
│       ├── LibraryScreen.js
│       └── ProfileScreen.js
└── package.json
```

## Screens

1. **Onboarding**: Welcome screen with sign up/sign in options
2. **Sign In/Sign Up**: Authentication screens with backend integration
3. **Home**: Browse categories and featured tutorials from backend
4. **Upload Tutorial**: Upload video tutorials with details and pricing
5. **Course Detail**: View course information and purchase
6. **Explore**: Discover new courses (placeholder)
7. **Library**: View purchased courses from backend
8. **Profile**: User profile and settings with sign out

## Technologies Used

- React Native
- Expo
- React Navigation
- Axios (HTTP client)
- AsyncStorage (Token storage)
- Expo Document Picker (for video uploads)
- Expo Vector Icons

## Authentication Flow

1. User signs up or signs in
2. Backend returns JWT token and user data
3. Token is stored in AsyncStorage
4. Token is automatically attached to all API requests
5. Token is validated on app startup

## API Integration Details

### Authentication
- Tokens are stored securely using AsyncStorage
- Automatic token attachment to requests via axios interceptors
- Automatic logout on 401 responses

### Error Handling
- All API calls include error handling
- User-friendly error messages displayed via alerts
- Graceful fallbacks when API calls fail

### Data Format
The app handles various response formats:
- Array responses: `[{...}]`
- Object with data property: `{ data: [...] }`
- Object with nested properties: `{ tutorials: [...] }`

## Notes

- The backend API endpoints may need to be adjusted based on your actual API structure
- Video upload uses FormData for multipart/form-data requests
- All API responses are handled with fallbacks for different data structures
- The app includes loading states and error handling throughout

## Future Enhancements

- Video player implementation for purchased courses
- Payment gateway integration (Stripe, PayPal, etc.)
- Push notifications for new courses
- Search functionality
- Course reviews and ratings
- Progress tracking
- Offline mode support

# Daily Save Streak - Setup Guide

## 🚀 Quick Start

This guide will help you set up and run the Daily Save Streak app on your local machine.

## 📋 Prerequisites

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - [Download](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **React Native Development Environment**:
  - For iOS: Xcode (Mac only)
  - For Android: Android Studio
  - Follow the [React Native Environment Setup](https://reactnative.dev/docs/environment-setup)
- **Firebase Account** (for push notifications) - [Firebase Console](https://console.firebase.google.com/)

---

## 🔧 Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
```bash
# Copy the example env file
cp .env.example .env
```

Edit `.env` and update the following:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/daily-save-streak
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/daily-save-streak

JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Firebase (optional for notifications)
FCM_SERVER_KEY=your_firebase_server_key
FCM_PROJECT_ID=your_firebase_project_id
```

### 4. Set up Firebase (Optional - for notifications)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing
3. Go to Project Settings > Service Accounts
4. Click "Generate New Private Key"
5. Save the downloaded JSON file as `backend/config/firebase-service-account.json`

### 5. Start MongoDB

**Local MongoDB:**
```bash
mongod
```

**MongoDB Atlas:**
- No action needed, just use the connection string in `.env`

### 6. Start the backend server
```bash
npm run dev
```

The backend should now be running on `http://localhost:5000`

Test it by visiting: `http://localhost:5000/health`

---

## 📱 Mobile App Setup

### 1. Navigate to mobile directory
```bash
cd mobile
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure API endpoint

Edit `mobile/src/services/api.js` and update the `API_BASE_URL`:

```javascript
// For iOS Simulator
const API_BASE_URL = 'http://localhost:5000/api';

// For Android Emulator
const API_BASE_URL = 'http://10.0.2.2:5000/api';

// For Physical Device (replace with your computer's IP)
const API_BASE_URL = 'http://192.168.1.100:5000/api';
```

To find your computer's IP:
- **Windows**: `ipconfig` (look for IPv4 Address)
- **Mac/Linux**: `ifconfig` or `ip addr`

### 4. iOS Setup (Mac only)

```bash
cd ios
pod install
cd ..
```

### 5. Run the app

**iOS:**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

Make sure you have:
- iOS Simulator running (Xcode)
- Android Emulator running (Android Studio)
- Or a physical device connected

---

## 🔥 Firebase Cloud Messaging Setup (Optional)

### Backend Setup

1. Download service account key from Firebase Console
2. Save as `backend/config/firebase-service-account.json`
3. Update `.env` with Firebase project ID

### Mobile Setup

1. **iOS:**
   - Add `GoogleService-Info.plist` to `mobile/ios/DailySaveStreak/`
   - Enable Push Notifications in Xcode

2. **Android:**
   - Add `google-services.json` to `mobile/android/app/`
   - Update `android/build.gradle` with Firebase dependencies

Refer to [React Native Firebase docs](https://rnfirebase.io/) for detailed setup.

---

## 🧪 Testing the App

### 1. Create an account
- Open the app
- Click "Sign Up"
- Fill in your details
- Login with your credentials

### 2. Test daily saving
- Click "Save Money Today"
- Enter an amount
- Check your streak increases

### 3. Test friend system
- Create another account (use different email/username)
- Search for the first user
- Send friend request
- Accept on the other account
- View friend's streak

### 4. Test streak logic
- Save money today (streak = 1)
- Change system date to tomorrow and save (streak = 2)
- Skip a day and save (streak = 1)

---

## 🐛 Troubleshooting

### Backend won't start
- Check if MongoDB is running
- Verify `.env` configuration
- Check port 5000 is not in use

### Mobile app can't connect to backend
- Verify API_BASE_URL is correct
- Check backend is running
- For Android emulator, use `10.0.2.2` instead of `localhost`
- For physical device, use your computer's IP address
- Ensure firewall allows connections

### React Native build errors
- Clear cache: `npm start -- --reset-cache`
- Reinstall node_modules: `rm -rf node_modules && npm install`
- For iOS: `cd ios && pod install && cd ..`
- For Android: `cd android && ./gradlew clean && cd ..`

---

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Savings
- `POST /api/savings/add` - Add daily saving (protected)
- `GET /api/savings/history` - Get saving history (protected)
- `GET /api/savings/stats` - Get saving statistics (protected)

### Friends
- `POST /api/friends/request` - Send friend request (protected)
- `POST /api/friends/accept/:id` - Accept friend request (protected)
- `DELETE /api/friends/reject/:id` - Reject friend request (protected)
- `GET /api/friends` - Get friends list (protected)
- `GET /api/friends/requests` - Get pending requests (protected)
- `GET /api/friends/search?query=username` - Search users (protected)
- `DELETE /api/friends/:id` - Remove friend (protected)

### Users
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update profile (protected)
- `PUT /api/users/fcm-token` - Update FCM token (protected)

---

## 🎯 Next Steps

1. **Customize the app**:
   - Update colors in `mobile/src/constants/theme.js`
   - Modify streak emojis and messages in `mobile/src/utils/helpers.js`

2. **Deploy backend**:
   - Use Heroku, Railway, or DigitalOcean
   - Update mobile app API_BASE_URL to production URL

3. **Build mobile app**:
   - iOS: Archive in Xcode and submit to App Store
   - Android: Generate signed APK/AAB and upload to Play Store

4. **Add features**:
   - Leaderboards
   - Savings goals
   - Charts and analytics
   - Streak freeze
   - Group challenges

---

## 💡 Tips

- Use MongoDB Compass to view database
- Use Postman to test API endpoints
- Enable React Native Debugger for mobile debugging
- Check backend logs for errors
- Use `console.log` for debugging

---

## 🆘 Need Help?

- Check the README.md for project overview
- Review the implementation_plan.md for architecture details
- Check error logs in terminal
- Ensure all dependencies are installed

---

**Happy Coding! 🚀**

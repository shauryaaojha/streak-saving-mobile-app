# 🔥 Daily Save Streak

A mobile app that helps users build a habit of saving money daily and maintain streaks. Users can add friends and see each other's streaks for motivation.

## 🎯 Overview

Daily Save Streak is a gamified savings app that encourages users to save money every day by tracking streaks and competing with friends. The app combines financial discipline with social motivation to help users build better saving habits.

## ✨ Core Features

### 1️⃣ User Account System
- Secure login and signup with JWT authentication
- Unique username for each user
- Comprehensive profile showing:
  - Name and username
  - Current streak 🔥
  - Longest streak record
  - Total amount saved

### 2️⃣ Daily Saving System
- Add money once per day
- Automatic streak tracking
- Smart streak calculation:
  - Saved today & yesterday → streak +1
  - Saved today only → streak = 1
  - Missed a day → streak resets to 0
- One save per day limit to maintain consistency

### 3️⃣ Friend System
- Add friends via username search or invite link
- Mutual connection (both users must accept)
- View friends' progress:
  - Current streak
  - Last saved date
  - Active/broken status

### 4️⃣ Notifications System
- Daily reminder: "Don't break your streak 🔥 Save today!"
- Friend activity: "Rahul just saved ₹100 💸"
- Streak alerts: "Your streak has ended 😢 Start again today!"

## 🛠️ Tech Stack

### Frontend
- **React Native** - Cross-platform mobile development
- **React Navigation** - Screen navigation
- **Async Storage** - Local data persistence

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication

### Notifications
- **Firebase Cloud Messaging (FCM)** - Push notifications

## 📁 Project Structure

```
daily-save-streak/
├── backend/                 # Node.js + Express backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── controllers/        # Business logic
│   ├── middleware/         # Auth & validation
│   ├── config/             # Configuration files
│   └── server.js           # Entry point
│
├── mobile/                 # React Native app
│   ├── src/
│   │   ├── screens/       # App screens
│   │   ├── components/    # Reusable components
│   │   ├── navigation/    # Navigation setup
│   │   ├── services/      # API calls
│   │   ├── utils/         # Helper functions
│   │   └── assets/        # Images, fonts, etc.
│   └── App.js             # Root component
│
└── README.md              # This file
```

## 🗄️ Data Models

### User Model
```javascript
{
  username: String (unique),
  name: String,
  email: String,
  password: String (hashed),
  streak: Number,
  longestStreak: Number,
  totalSaved: Number,
  lastSaved: Date,
  friends: [ObjectId],
  friendRequests: [ObjectId],
  createdAt: Date
}
```

### Saving Entry Model
```javascript
{
  userId: ObjectId,
  amount: Number,
  date: Date,
  createdAt: Date
}
```

## 🧮 Streak Calculation Logic

```javascript
IF today == lastSaved → do nothing (already saved today)
IF today == lastSaved + 1 day → streak = streak + 1
ELSE → streak = 1 (new streak starts)
```

## 📱 App Screens

1. **Home Screen** - Current streak, total saved, save button, today's status
2. **Friends Screen** - List of friends with their streaks and status
3. **Add Friend Screen** - Search by username and send requests
4. **Profile Screen** - User stats, longest streak, joined date
5. **Login/Signup** - Authentication screens

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- React Native development environment
- Firebase account for FCM

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

### Mobile App Setup

```bash
cd mobile
npm install

# For iOS
cd ios && pod install && cd ..
npx react-native run-ios

# For Android
npx react-native run-android
```

## 🔐 Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
FCM_SERVER_KEY=your_fcm_server_key
```

## 🎨 Design Principles

- **No clutter** - Clean, minimal interface
- **Simple UI** - Easy to understand and use
- **Fast saving** - One-tap save functionality
- **Gamified feel** - 🔥 emojis, progress bars, celebrations

## 🔮 Future Features (Phase 2)

- [ ] Group streaks with multiple friends
- [ ] Global leaderboards
- [ ] Monthly savings summary
- [ ] Streak freeze (1 per month)
- [ ] Charts & analytics
- [ ] Savings goals
- [ ] Achievement badges

## 📄 License

MIT License - feel free to use this project for learning and personal use.

## 👨‍💻 Development Status

This is a production-ready MVP with clean code, scalability, and excellent user experience.

---

**Built with ❤️ for building better saving habits**

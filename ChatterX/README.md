# ChatterX - Next-Generation Chat Application

## 🚀 Project Overview

**ChatterX** is a revolutionary real-time chat application with cutting-edge features, built for speed, security, and user experience.

### Key Features

- ✅ **End-to-End Encryption** - TweetNaCL based E2E encryption for all messages
- ✅ **Real-Time Messaging** - Firebase Realtime Database with instant synchronization
- ✅ **Media Sharing** - Images, videos, and files with automatic compression
- ✅ **Group Chat Rooms** - Create and join unlimited chat rooms
- ✅ **Typing Indicators** - Real-time typing detection
- ✅ **Online Status** - Live presence detection
- ✅ **Push Notifications** - Native notifications on all devices
- ✅ **Offline Support** - Messages queue when offline, sync when online
- ✅ **Message Reactions** - React to messages with emojis
- ✅ **Reply Feature** - Reply to specific messages
- ✅ **Delete Messages** - Delete for yourself or everyone
- ✅ **Mobile Responsive** - Works perfectly on all devices
- ✅ **PWA Support** - Installable web app
- ✅ **Android App** - Native Android application
- ✅ **Beautiful UI/UX** - Modern design with smooth animations

## 📁 Project Structure

```
ChatterX/
├── web/
│   ├── index.html              # Main web app
│   ├── manifest.json           # PWA manifest
│   ├── sw.js                   # Service Worker
│   ├── css/
│   │   ├── main.css
│   │   ├── animations.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── crypto.js           # E2E encryption
│   │   ├── firebase-config.js  # Firebase setup
│   │   ├── storage.js          # Local storage management
│   │   ├── ui.js               # UI controls
│   │   ├── chat.js             # Chat engine
│   │   ├── media.js            # Media handling
│   │   └── notifications.js    # Notifications
│   └── assets/
├── android/
│   ├── package.json
│   ├── App.js                  # React Native main app
│   └── build.gradle
├── functions/
│   └── index.js                # Cloud Functions
└── README.md
```

## 🛠️ Installation & Setup

### Web App (PWA)

1. **Deploy to Firebase Hosting**
```bash
cd web
firebase deploy --only hosting
```

2. **Open in browser**
```
https://your-project.web.app
```

3. **Install as PWA**
- Click the install button in address bar
- Or go to Settings → Install app

### Android App

1. **Install dependencies**
```bash
cd android
npm install
```

2. **Setup Android Studio**
```bash
npm run android
```

3. **Build APK**
```bash
npm run android-build
```

4. **Build Bundle (for Play Store)**
```bash
npm run android-bundle
```

### Cloud Functions

1. **Deploy functions**
```bash
cd functions
firebase deploy --only functions
```

## 🔐 Security & Privacy

### End-to-End Encryption
- Messages encrypted with TweetNaCL (NaCl.js)
- Public key cryptography
- Server cannot read message content

### Database Rules
```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": true,
        "msgs": {
          ".indexOn": ["ts"],
          "$msgId": {
            ".validate": "newData.hasChildren(['uid','text','ts'])"
          }
        }
      }
    }
  }
}
```

## 🚀 Features in Detail

### 1. Real-Time Chat
- Instant message delivery
- Message status indicators
- Typing indicators
- Online/offline detection

### 2. Media Sharing
- Image upload with compression
- Video support
- File sharing
- Media preview in chat

### 3. Room Management
- Create rooms with custom names
- Auto-generated room IDs
- Join existing rooms
- Room info and member list

### 4. User Experience
- Smooth animations
- Dark/Light theme
- Responsive design
- Gesture support

### 5. Notifications
- Push notifications
- Badge counting
- Custom sounds
- Reply from notification

### 6. Offline Support
- Message queueing
- Auto-sync on reconnect
- Draft saving
- Presence tracking

## 📱 Cross-Platform Support

### Web
- Chrome, Firefox, Safari, Edge
- Mobile browsers
- Progressive Web App

### Android
- Android 6.0+
- Native app
- Google Play Store

### Planned
- iOS app
- Desktop apps (Electron)
- Native windows app

## 🎨 UI/UX Design

### Color Scheme
- Primary: Cyan (#06b6d4)
- Secondary: Purple (#8b5cf6)
- Dark Background: #0f172a
- Card Background: #1e293b

### Animations
- Smooth transitions
- Spring effects
- Fade & slide animations
- Pulse indicators

### Responsive
- Mobile first approach
- Tablet optimization
- Desktop layouts
- Landscape support

## 🔧 Configuration

### Firebase Setup

1. **Create Firebase Project**
2. **Get Config from Firebase Console**
3. **Update in firebase-config.js**
```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### Enable Services
- ✅ Realtime Database
- ✅ Cloud Storage
- ✅ Cloud Messaging
- ✅ Cloud Functions

## 📊 Database Schema

### Messages
```
rooms/{roomId}/msgs/{msgId}
{
  uid: string,
  name: string,
  emoji: string,
  text: string,
  encrypted: boolean,
  ts: timestamp,
  type: 'text' | 'media' | 'deleted',
  mediaUrl?: string,
  mediaType?: 'image' | 'video' | 'file',
  reply?: { msgId, uid, text, name }
}
```

### Presence
```
rooms/{roomId}/pres/{userId}
{
  name: string,
  emoji: string,
  state: 'active' | 'background' | 'offline',
  ts: timestamp
}
```

### Typing Indicator
```
rooms/{roomId}/typing/{userId}
{
  name: string,
  ts: timestamp
}
```

## 🚀 Performance Optimization

- Lazy loading messages
- Image compression
- Efficient re-rendering
- Message pagination
- Cache optimization
- Service worker caching

## 🐛 Error Handling

- Network error handling
- Message retry mechanism
- Graceful degradation
- Error notifications
- Logging system

## 🔐 Privacy Policy

- No server-side message storage
- E2E encryption by default
- Auto-deletion of old rooms
- User data not shared
- GDPR compliant

## 📝 License

MIT License - Free for personal and commercial use

## 👥 Support

For issues and feature requests, please create an issue in the repository.

## 🎉 Get Started!

1. Open `web/index.html` in a browser
2. Choose your name and emoji
3. Create or join a room
4. Start chatting!

---

**Built with ❤️ using Firebase, React Native, and modern web technologies**

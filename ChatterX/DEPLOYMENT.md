# ChatterX Deployment Guide

## 🌐 Web App Deployment

### Option 1: Firebase Hosting (Recommended)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase
cd web
firebase init hosting

# Deploy
firebase deploy --only hosting
```

### Option 2: Vercel

```bash
npm install -g vercel

cd web
vercel
```

### Option 3: Netlify

```bash
# Via Netlify CLI
npm install -g netlify-cli
cd web
netlify deploy

# Or use GitHub integration
# Connect repository to Netlify dashboard
```

### Option 4: GitHub Pages

```bash
# Create docs folder
cd web
mkdir docs
cp -r * docs/

# Add to git
git add docs/
git commit -m "Deploy to GitHub Pages"
git push

# Enable GitHub Pages in repository settings
# Set source to /docs folder
```

## 📱 Android App Deployment

### Prerequisites
- Android Studio
- JDK 11+
- Android SDK

### Build Steps

1. **Generate Signing Key**
```bash
cd android

# Generate keystore
keytool -genkey -v -keystore release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias release

# Store the password safely
```

2. **Configure Gradle**

Edit `android/app/build.gradle`:

```gradle
android {
    signingConfigs {
        release {
            storeFile file('release-key.jks')
            storePassword 'your_keystore_password'
            keyAlias 'release'
            keyPassword 'your_key_password'
        }
    }

    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            shrinkResources true
        }
    }
}
```

3. **Build APK**
```bash
npm run android-build

# APK will be at:
# android/app/build/outputs/apk/release/app-release.apk
```

4. **Build Bundle for Play Store**
```bash
npm run android-bundle

# Bundle will be at:
# android/app/build/outputs/bundle/release/app-release.aab
```

### Play Store Upload

1. Go to **Google Play Console**
2. Create new app
3. Fill app details
4. Upload APK/Bundle to Internal Testing first
5. After testing, promote to production

### Internal Testing Links
```
https://play.google.com/apps/testing/com.chatterx.app
```

## ☁️ Cloud Functions Deployment

```bash
cd functions

# Install dependencies
npm install

# Deploy
firebase deploy --only functions
```

### Environment Variables

Create `functions/.env`:
```
VAPID_KEY=your_vapid_key
DATABASE_URL=your_database_url
```

## 🔒 Production Checklist

- [ ] Update Firebase Security Rules
- [ ] Enable CORS on storage
- [ ] Setup HTTPS certificate
- [ ] Configure domain
- [ ] Update Firebase config
- [ ] Setup error logging
- [ ] Enable rate limiting
- [ ] Setup backups
- [ ] Test E2E encryption
- [ ] Setup monitoring

## 📊 Performance Optimization

### Web
```bash
# Gzip compression
gzip -9 -k *.js *.css *.html

# Minification
npm install -g uglify-js
uglifyjs js/* -o js/bundle.min.js
```

### Android
- Enable ProGuard/R8
- Optimize resources
- Use vector drawables
- Enable app bundle

## 🚨 Monitoring & Analytics

### Firebase Console
- Monitor database usage
- Check function execution
- View error reports
- Track user metrics

### Setup Analytics
```javascript
// In your app
firebase.analytics().logEvent('message_sent', {
    room_id: roomId,
    message_type: messageData.type
});
```

## 🔧 Troubleshooting

### Web Deployment Issues

**Issue**: CORS error
**Solution**: Enable CORS in Firebase Storage settings

**Issue**: Firebase config not found
**Solution**: Copy firebase-config.js to deployment

**Issue**: Service Worker not registering
**Solution**: Use HTTPS, check manifest.json

### Android Build Issues

**Issue**: Gradle build fails
**Solution**: 
```bash
cd android
./gradlew clean
./gradlew build
```

**Issue**: APK signature invalid
**Solution**: Check keystore configuration and password

## 📈 Post-Deployment

1. **Monitor Performance**
   - Check Realtime Database metrics
   - Monitor Cloud Functions
   - Track user engagement

2. **User Feedback**
   - Collect feedback
   - Monitor crash reports
   - Iterate based on feedback

3. **Updates**
   - Plan regular updates
   - Test thoroughly
   - Deploy gradually

## 🔄 Update Process

### Web App
```bash
# Make changes
# Test locally
npm run dev

# Deploy
firebase deploy --only hosting
```

### Android App
- Increment version code
- Build new APK
- Upload to Play Store
- Users auto-update

### Cloud Functions
```bash
# Update functions
firebase deploy --only functions
```

## 📞 Support URLs

After deployment, share:
- **Web**: `https://your-app.web.app`
- **Android**: Google Play Store link
- **Direct**: Custom domain if configured

---

**Need help?** Check Firebase documentation or create an issue on GitHub.

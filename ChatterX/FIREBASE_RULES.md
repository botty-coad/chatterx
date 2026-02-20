# Firebase Rules Configuration

Update your Firebase Database Rules with the following:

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
            ".validate": "newData.hasChildren(['uid','text','ts']) && newData.child('ts').val() > 0",
            ".write": true,
            ".read": true
          }
        },

        "pres": {
          "$uid": {
            ".validate": "newData.hasChildren(['name','emoji','state','ts'])",
            ".write": true,
            ".read": true
          }
        },

        "typing": {
          "$uid": {
            ".validate": "newData.hasChildren(['name','ts'])",
            ".write": true,
            ".read": true
          }
        },

        "lastSeen": {
          "$uid": {
            ".validate": "newData.hasChildren(['msgKey','ts'])",
            ".write": true,
            ".read": true
          }
        },

        "settings": {
          ".write": true,
          ".read": true
        }
      }
    },

    "users": {
      "$uid": {
        ".write": "$uid === auth.uid",
        ".read": true,
        "fcmToken": {
          ".write": true,
          ".read": true
        }
      }
    }
  }
}
```

## Security Features

1. **Room Access**: Public read/write (no auth required for demo, add auth in production)
2. **Message Validation**: Required fields enforced
3. **Timestamp Validation**: Only positive timestamps
4. **User FCM Tokens**: For push notifications
5. **Presence Tracking**: User activity monitoring

## For Production

Enhance security with:

1. **Authentication**
```json
".write": "auth != null"
```

2. **User-owned Messages**
```json
".write": "newData.child('uid').val() === auth.uid"
```

3. **Admin Rules**
```json
".write": "root.child('admins').child(auth.uid).exists()"
```

## Storage Rules

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /rooms/{roomId}/{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

## Firebase Console Setup

1. Go to **Realtime Database**
2. Click **Rules** tab
3. Replace with rules above
4. Click **Publish**

## Testing Rules

Use Firebase Emulator for testing:

```bash
firebase emulators:start --only database
```

Then update firebase-config.js:
```javascript
db.useEmulator('localhost', 9000);
```

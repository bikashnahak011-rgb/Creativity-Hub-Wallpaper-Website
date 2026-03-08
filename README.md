# Creativity Hub - Wallpaper Website

## 🚀 Setup Instructions for Shared Wallpapers

### Option 1: Firebase (Recommended - Free & Easy)

1. **Create Firebase Project:**
   - Go to https://console.firebase.google.com
   - Click "Add Project"
   - Name it "Creativity Hub"
   - Disable Google Analytics (optional)

2. **Enable Firestore Database:**
   - In Firebase Console, go to "Firestore Database"
   - Click "Create Database"
   - Start in "Test Mode" (for development)
   - Choose your region

3. **Enable Storage:**
   - Go to "Storage" in Firebase Console
   - Click "Get Started"
   - Start in "Test Mode"

4. **Get Firebase Config:**
   - Go to Project Settings (gear icon)
   - Scroll to "Your apps"
   - Click "Web" icon (</>)
   - Copy the firebaseConfig object

5. **Update firebase-config.js:**
   - Replace the placeholder values with your Firebase config
   - Save the file

6. **Add Firebase SDK to HTML:**
   - Add these lines BEFORE `<script src="firebase-config.js">` in index.html:
   ```html
   <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js"></script>
   <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-storage-compat.js"></script>
   <script src="firebase-config.js"></script>
   ```

### Option 2: GitHub Pages (Static Only)

**Note:** GitHub Pages is static hosting. You can host the website, but wallpapers will still be stored locally per user (IndexedDB). For shared wallpapers, use Firebase.

1. **Create GitHub Repository:**
   - Go to https://github.com
   - Click "New Repository"
   - Name: "creativity-hub"
   - Make it Public
   - Don't initialize with README

2. **Upload Files:**
   - Upload all files from "Wallpaper Web" folder
   - Include: index.html, services.html, about.html, styles.css, script.js, etc.

3. **Enable GitHub Pages:**
   - Go to repository Settings
   - Scroll to "Pages"
   - Source: Deploy from branch
   - Branch: main
   - Folder: / (root)
   - Click Save

4. **Access Website:**
   - Your site will be at: https://YOUR_USERNAME.github.io/creativity-hub/

### 🎯 Current Features

- ✅ 12 Categories (Nature, Anime, Aesthetic, Car, AI, Quotes, Animal, Movies, HD, God, Game, City)
- ✅ Upload with password (9692)
- ✅ IndexedDB storage (200-500+ wallpapers per user)
- ✅ Search with history
- ✅ Like, Save, Download, Share
- ✅ Dark mode
- ✅ AI Chatbot
- ✅ PWA support (Add to Home Screen)
- ✅ Fully responsive

### 📝 Important Notes

**Without Backend (Current Setup):**
- Each user has their own wallpaper collection
- Uploads are stored locally in browser
- Data doesn't sync between devices or users

**With Firebase (Recommended):**
- All users see the same wallpapers
- Uploads are shared with everyone
- Data syncs across all devices
- Real-time updates

### 🔧 Tech Stack

- HTML5, CSS3, JavaScript
- IndexedDB (local storage)
- Firebase (optional - for shared storage)
- PWA (Progressive Web App)

### 👨‍💻 Developer

**Bikash Nahak**
- Frontend Developer
- RIT College, Berhampur 761003

### 📄 License

Free to use for personal and educational purposes.

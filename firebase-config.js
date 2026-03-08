// Firebase Configuration - Firestore Only (FREE)
// Replace with your Firebase project credentials from https://console.firebase.google.com

const firebaseConfig = {
  apiKey: "AIzaSyAjyH8GSagCkQWgG-mAxCQ4qqCLVuLRzKM",
  authDomain: "creativity-hub-41a96.firebaseapp.com",
  projectId: "creativity-hub-41a96",
  storageBucket: "creativity-hub-41a96.firebasestorage.app",
  messagingSenderId: "517224755310",
  appId: "1:517224755310:web:a4c1d7a2beb58865f3f67f",
  measurementId: "G-R6XV3J5C60"
};


// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Upload wallpaper to Firestore (FREE - No Storage needed)
async function uploadToFirebase(wallpaperData) {
    try {
        const docRef = await db.collection('wallpapers').add({
            url: wallpaperData.url,
            title: wallpaperData.title,
            description: wallpaperData.description,
            category: wallpaperData.category,
            structure: wallpaperData.structure,
            filename: wallpaperData.filename,
            width: wallpaperData.width,
            height: wallpaperData.height,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            likes: 0
        });
        return { success: true, id: docRef.id };
    } catch (error) {
        console.error('Firebase upload error:', error);
        return { success: false, error: error.message };
    }
}

// Get all wallpapers from Firestore
async function getFirebaseWallpapers() {
    try {
        if (!db) {
            console.error('Firestore not initialized');
            return [];
        }
        const snapshot = await db.collection('wallpapers').orderBy('timestamp', 'desc').limit(500).get();
        const wallpapers = [];
        snapshot.forEach(doc => {
            wallpapers.push({ id: doc.id, ...doc.data() });
        });
        console.log('Firebase: Loaded', wallpapers.length, 'wallpapers');
        return wallpapers;
    } catch (error) {
        console.error('Firebase fetch error:', error);
        return [];
    }
}

// Real-time listener for wallpaper changes
function listenToWallpapers(callback) {
    return db.collection('wallpapers').orderBy('timestamp', 'desc')
        .onSnapshot((snapshot) => {
            const wallpapers = [];
            snapshot.forEach(doc => {
                wallpapers.push({ id: doc.id, ...doc.data() });
            });
            callback(wallpapers);
        }, (error) => {
            console.error('Listener error:', error);
        });
}

// Like wallpaper
async function likeWallpaper(wallpaperId) {
    try {
        const docRef = db.collection('wallpapers').doc(wallpaperId);
        await docRef.update({
            likes: firebase.firestore.FieldValue.increment(1)
        });
        return true;
    } catch (error) {
        console.error('Like error:', error);
        return false;
    }
}

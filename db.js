const DB_NAME = 'WallpaperDB';
const DB_VERSION = 1;
let indexedDB_db;

function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            indexedDB_db = request.result;
            resolve(indexedDB_db);
        };
        
        request.onupgradeneeded = (event) => {
            indexedDB_db = event.target.result;
            if (!indexedDB_db.objectStoreNames.contains('wallpapers')) {
                indexedDB_db.createObjectStore('wallpapers', { keyPath: 'id', autoIncrement: true });
            }
            if (!indexedDB_db.objectStoreNames.contains('saved')) {
                indexedDB_db.createObjectStore('saved', { keyPath: 'id', autoIncrement: true });
            }
        };
    });
}

function addWallpaper(wallpaper) {
    return new Promise((resolve, reject) => {
        const transaction = indexedDB_db.transaction(['wallpapers'], 'readwrite');
        const store = transaction.objectStore('wallpapers');
        const request = store.add(wallpaper);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function getAllWallpapers() {
    return new Promise((resolve, reject) => {
        const transaction = indexedDB_db.transaction(['wallpapers'], 'readonly');
        const store = transaction.objectStore('wallpapers');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function deleteWallpaper(id) {
    return new Promise((resolve, reject) => {
        const transaction = indexedDB_db.transaction(['wallpapers'], 'readwrite');
        const store = transaction.objectStore('wallpapers');
        const request = store.delete(id);
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
    });
}

function addSaved(wallpaper) {
    return new Promise((resolve, reject) => {
        const transaction = indexedDB_db.transaction(['saved'], 'readwrite');
        const store = transaction.objectStore('saved');
        const request = store.add(wallpaper);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function getAllSaved() {
    return new Promise((resolve, reject) => {
        const transaction = indexedDB_db.transaction(['saved'], 'readonly');
        const store = transaction.objectStore('saved');
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

const wallpapers = {
    nature: [],
    anime: [],
    aesthetic: [],
    car: [],
    ai: [],
    quest: [],
    animal: [],
    movies: [],
    hd: [],
    god: [],
    game: [],
    city: []
};

let allWallpapersData = [];

const uploadModal = document.getElementById('uploadModal');
const imageModal = document.getElementById('imageModal');
const uploadBtn = document.getElementById('uploadBtn');
const viewSavedBtn = document.getElementById('viewSavedBtn');
const uploadForm = document.getElementById('uploadForm');
const fileInput = document.getElementById('fileInput');
const categorySelect = document.getElementById('categorySelect');
const titleInput = document.getElementById('titleInput');
const structureSelect = document.getElementById('structureSelect');
const fileCount = document.getElementById('fileCount');
const contentSection = document.querySelector('.content');
const gallerySection = document.getElementById('gallery');
const savedGallery = document.getElementById('savedGallery');
const galleryGrid = document.getElementById('galleryGrid');
const savedGalleryGrid = document.getElementById('savedGalleryGrid');
const galleryTitle = document.getElementById('galleryTitle');
const backBtn = document.getElementById('backBtn');
const savedBackBtn = document.getElementById('savedBackBtn');
const modalImage = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalDescription = document.getElementById('modalDescription');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const likeBtn = document.getElementById('likeBtn');
const saveBtn = document.getElementById('saveBtn');
const menuBtn = document.getElementById('menuBtn');
const mainNav = document.getElementById('mainNav');
const searchBar = document.getElementById('searchBar');
const darkModeBtn = document.getElementById('darkModeBtn');
const mobileDarkModeBtn = document.getElementById('mobileDarkModeBtn');

let currentImageUrl = '';
let currentImageName = '';
let currentCategory = '';
let currentImageIndex = -1;
let savedWallpapers = [];
let currentImageData = null;
let searchHistory = [];

menuBtn.onclick = () => {
    mainNav.classList.toggle('active');
};

fileInput.addEventListener('change', () => {
    const count = fileInput.files.length;
    if (count > 0) {
        fileCount.textContent = `${count} file${count > 1 ? 's' : ''} selected`;
    } else {
        fileCount.textContent = '';
    }
});

darkModeBtn.onclick = () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
    const isDark = document.body.classList.contains('dark-mode');
    darkModeBtn.textContent = isDark ? '☀️' : '🌙';
    mobileDarkModeBtn.textContent = isDark ? '☀️' : '🌙';
};

mobileDarkModeBtn.onclick = () => {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
    const isDark = document.body.classList.contains('dark-mode');
    darkModeBtn.textContent = isDark ? '☀️' : '🌙';
    mobileDarkModeBtn.textContent = isDark ? '☀️' : '🌙';
};

uploadBtn.onclick = () => {
    const password = prompt('Enter password to upload:');
    if (password === '9692') {
        uploadModal.style.display = 'block';
    } else if (password !== null) {
        alert('Incorrect password!');
    }
};

viewSavedBtn.onclick = () => {
    contentSection.style.display = 'none';
    gallerySection.style.display = 'none';
    savedGallery.style.display = 'block';
    loadSavedWallpapers();
};

document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.onclick = function() {
        this.closest('.modal').style.display = 'none';
    };
});

window.onclick = (e) => {
    if (e.target === uploadModal) uploadModal.style.display = 'none';
    if (e.target === imageModal) imageModal.style.display = 'none';
};

uploadForm.onsubmit = async (e) => {
    e.preventDefault();
    const files = fileInput.files;
    const category = categorySelect.value;
    const customTitle = titleInput.value.trim();
    const structure = structureSelect.value;
    
    if (!files || files.length === 0) {
        alert('Please select at least one file!');
        return;
    }
    
    if (!category) {
        alert('Please select a category!');
        return;
    }
    
    if (!structure) {
        alert('Please select a structure category!');
        return;
    }
    
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = loadingOverlay.querySelector('p:first-of-type');
    loadingOverlay.classList.add('active');
    
    let successCount = 0;
    let failCount = 0;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        loadingText.textContent = `Uploading ${i + 1} of ${files.length}...`;
        
        if (!file.type.startsWith('image/')) {
            failCount++;
            continue;
        }
        
        if (file.size > 50 * 1024 * 1024) {
            failCount++;
            continue;
        }
        
        try {
            await processAndUploadFile(file, category, customTitle, structure);
            successCount++;
        } catch (error) {
            console.error('Upload error:', error);
            failCount++;
        }
    }
    
    loadingOverlay.classList.remove('active');
    await loadAllWallpapersFromDB();
    uploadForm.reset();
    fileCount.textContent = '';
    uploadModal.style.display = 'none';
    
    alert(`✅ Upload complete!\n${successCount} succeeded, ${failCount} failed`);
};

function processAndUploadFile(file, category, customTitle, structure) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        reader.onerror = () => reject(new Error('File read error'));
        
        reader.onload = (e) => {
            const img = new Image();
            
            img.onerror = () => reject(new Error('Invalid image'));
            
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                let width = img.width;
                let height = img.height;
                const maxDimension = 600;
                
                if (width > maxDimension || height > maxDimension) {
                    if (width > height) {
                        height = (height / width) * maxDimension;
                        width = maxDimension;
                    } else {
                        width = (width / height) * maxDimension;
                        height = maxDimension;
                    }
                }
                
                canvas.width = width;
                canvas.height = height;
                ctx.drawImage(img, 0, 0, width, height);
                
                canvas.toBlob(async (blob) => {
                    const compressedReader = new FileReader();
                    
                    compressedReader.onload = async (event) => {
                        try {
                            const title = customTitle || file.name.replace(/\.[^/.]+$/, '');
                            const wallpaperData = {
                                url: event.target.result,
                                title: title,
                                description: '',
                                filename: file.name,
                                structure: structure,
                                category: category,
                                size: blob.size,
                                width: width,
                                height: height,
                                timestamp: Date.now()
                            };
                            
                            if (typeof uploadToFirebase === 'function') {
                                await uploadToFirebase(wallpaperData);
                            }
                            
                            await addWallpaper(wallpaperData);
                            resolve();
                        } catch (error) {
                            reject(error);
                        }
                    };
                    
                    compressedReader.readAsDataURL(blob);
                }, 'image/jpeg', 0.8);
            };
            
            img.src = e.target.result;
        };
        
        reader.readAsDataURL(file);
    });
}

document.querySelectorAll('.category-card').forEach(card => {
    card.onclick = async () => {
        const category = card.dataset.category;
        const loadingOverlay = document.getElementById('loadingOverlay');
        const loadingText = loadingOverlay.querySelector('p:first-of-type');
        
        loadingText.textContent = 'Loading wallpapers...';
        loadingOverlay.classList.add('active');
        
        // Ensure data is loaded
        if (allWallpapersData.length === 0) {
            await loadAllWallpapersFromDB();
        }
        
        setTimeout(() => {
            showGallery(category);
            loadingOverlay.classList.remove('active');
        }, 300);
    };
});

function showGallery(category, search = '') {
    currentCategory = category;
    const searchQuery = search.toLowerCase();
    contentSection.style.display = 'none';
    savedGallery.style.display = 'none';
    gallerySection.style.display = 'block';
    galleryTitle.textContent = category.charAt(0).toUpperCase() + category.slice(1);
    galleryGrid.innerHTML = '';
    
    const items = allWallpapersData.filter(item => item.category === category);
    
    const filteredItems = items.filter(item => {
        if (!searchQuery) return true;
        return item.title.toLowerCase().includes(searchQuery) ||
               category.toLowerCase().includes(searchQuery) ||
               (item.structure && item.structure.toLowerCase().includes(searchQuery));
    });
    
    if (filteredItems.length === 0) {
        galleryGrid.innerHTML = '<p style="text-align:center;grid-column:1/-1;font-size:18px;color:#fff;">No wallpapers uploaded yet in this category. Upload some!</p>';
    } else {
        filteredItems.forEach((item) => {
            const div = document.createElement('div');
            div.className = 'gallery-item';
            div.innerHTML = `
                <img src="${item.url}" alt="${item.title}" loading="lazy">
                <div class="title">${item.title}</div>
                ${item.liked ? '<div class="like-badge">❤️</div>' : ''}
            `;
            div.onclick = () => showImageModal(item.url, item.title, item.filename, item.id, item);
            galleryGrid.appendChild(div);
        });
    }
}

function showImageModal(url, title, filename, id, itemData) {
    currentImageUrl = url;
    currentImageName = filename || title + '.jpg';
    currentImageIndex = id;
    currentImageData = itemData;
    currentCategory = currentCategory || itemData.category;
    modalImage.src = url;
    modalImage.alt = title;
    modalTitle.textContent = title;
    modalDescription.textContent = itemData.description || 'No description available';
    imageModal.style.display = 'block';
}

backBtn.onclick = () => {
    gallerySection.style.display = 'none';
    savedGallery.style.display = 'none';
    contentSection.style.display = 'block';
};

savedBackBtn.onclick = () => {
    savedGallery.style.display = 'none';
    contentSection.style.display = 'block';
};

downloadBtn.onclick = () => {
    const link = document.createElement('a');
    link.href = currentImageUrl;
    link.download = currentImageName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

shareBtn.onclick = async () => {
    if (navigator.share) {
        try {
            const response = await fetch(currentImageUrl);
            const blob = await response.blob();
            const file = new File([blob], currentImageName, { type: blob.type });
            
            await navigator.share({
                title: modalTitle.textContent,
                text: modalDescription.textContent,
                files: [file]
            });
        } catch (error) {
            if (error.name !== 'AbortError') {
                fallbackShare();
            }
        }
    } else {
        fallbackShare();
    }
};

function fallbackShare() {
    const shareText = `Check out this wallpaper: ${modalTitle.textContent}`;
    const shareUrl = window.location.href;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl).then(() => {
            alert('Link copied to clipboard!');
        });
    } else {
        alert('Sharing not supported on this device');
    }
}

likeBtn.onclick = async () => {
    if (currentImageData) {
        currentImageData.liked = !currentImageData.liked;
        
        if (currentImageData.liked) {
            const likeIcon = document.createElement('div');
            likeIcon.className = 'like-popup';
            likeIcon.innerHTML = '❤️';
            document.body.appendChild(likeIcon);
            
            setTimeout(() => {
                likeIcon.remove();
            }, 1000);
            
            alert('❤️ Liked!');
        } else {
            alert('Unliked!');
        }
        
        if (gallerySection.style.display === 'block') {
            showGallery(currentCategory, searchBar.value);
        }
    }
};

saveBtn.onclick = async () => {
    if (currentImageData) {
        try {
            const savedItems = await getAllSaved();
            const exists = savedItems.some(item => item.url === currentImageData.url);
            if (!exists) {
                await addSaved({...currentImageData});
                alert('💾 Wallpaper saved!');
            } else {
                alert('Already saved!');
            }
        } catch (error) {
            alert('Save failed: ' + error.message);
        }
    }
};

function loadSavedWallpapers() {
    getAllSaved().then(items => {
        savedWallpapers = items;
        savedGalleryGrid.innerHTML = '';
        
        if (items.length === 0) {
            savedGalleryGrid.innerHTML = '<p style="text-align:center;grid-column:1/-1;font-size:18px;color:#666;">No saved wallpapers yet!</p>';
        } else {
            items.forEach((item) => {
                const div = document.createElement('div');
                div.className = 'gallery-item';
                div.innerHTML = `
                    <img src="${item.url}" alt="${item.title}" loading="lazy">
                    <div class="title">${item.title}</div>
                `;
                div.onclick = () => {
                    currentImageUrl = item.url;
                    currentImageName = item.filename || item.title + '.jpg';
                    currentImageData = item;
                    modalImage.src = item.url;
                    modalImage.alt = item.title;
                    modalTitle.textContent = item.title;
                    modalDescription.textContent = item.description || 'No description available';
                    imageModal.style.display = 'block';
                };
                savedGalleryGrid.appendChild(div);
            });
        }
    });
}

async function loadAllWallpapersFromDB() {
    try {
        // Check if Firebase is available
        if (typeof getFirebaseWallpapers === 'function') {
            allWallpapersData = await getFirebaseWallpapers();
            console.log(`Loaded ${allWallpapersData.length} wallpapers from Firebase`);
        } else {
            console.warn('Firebase not available, using local data');
            allWallpapersData = [];
        }
        
        // Organize by category
        wallpapers.nature = allWallpapersData.filter(w => w.category === 'nature');
        wallpapers.anime = allWallpapersData.filter(w => w.category === 'anime');
        wallpapers.aesthetic = allWallpapersData.filter(w => w.category === 'aesthetic');
        wallpapers.car = allWallpapersData.filter(w => w.category === 'car');
        wallpapers.ai = allWallpapersData.filter(w => w.category === 'ai');
        wallpapers.quest = allWallpapersData.filter(w => w.category === 'quest');
        wallpapers.animal = allWallpapersData.filter(w => w.category === 'animal');
        wallpapers.movies = allWallpapersData.filter(w => w.category === 'movies');
        wallpapers.hd = allWallpapersData.filter(w => w.category === 'hd');
        wallpapers.god = allWallpapersData.filter(w => w.category === 'god');
        wallpapers.game = allWallpapersData.filter(w => w.category === 'game');
        wallpapers.city = allWallpapersData.filter(w => w.category === 'city');
        
        return allWallpapersData;
    } catch (error) {
        console.error('Error loading wallpapers:', error);
        allWallpapersData = [];
        return [];
    }
}

window.onload = async () => {
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = loadingOverlay.querySelector('p:first-of-type');
    
    loadingText.textContent = 'Loading Creativity Hub...';
    loadingOverlay.classList.add('active');
    
    try {
        // Initialize database
        if (typeof initDB === 'function') {
            await initDB();
        }
        
        // Load wallpapers from Firebase
        await loadAllWallpapersFromDB();
        
        // Setup real-time listener
        if (typeof listenToWallpapers === 'function') {
            listenToWallpapers((wallpapers) => {
                console.log('Wallpapers updated from Firebase:', wallpapers.length);
                allWallpapersData = wallpapers;
                
                Object.keys(wallpapers).forEach(key => {
                    if (typeof wallpapers[key] === 'object' && wallpapers[key].category) {
                        const cat = wallpapers[key].category;
                        if (!window.wallpapers[cat]) window.wallpapers[cat] = [];
                    }
                });
                
                if (gallerySection.style.display === 'block' && currentCategory) {
                    showGallery(currentCategory, searchBar.value);
                }
            });
        }
        
        const savedSearch = localStorage.getItem('searchHistory');
        if (savedSearch) {
            searchHistory = JSON.parse(savedSearch);
        }
        
        if (localStorage.getItem('darkMode') === 'true') {
            document.body.classList.add('dark-mode');
            darkModeBtn.textContent = '☀️';
            mobileDarkModeBtn.textContent = '☀️';
        }
        
        const categoryImages = document.querySelectorAll('.category-card img');
        categoryImages.forEach(img => {
            if (img.loading) img.loading = 'eager';
        });
        
        console.log('Website loaded successfully with', allWallpapersData.length, 'wallpapers');
    } catch (error) {
        console.error('Loading error:', error);
        alert('Error loading wallpapers. Please refresh the page.');
    } finally {
        setTimeout(() => {
            loadingOverlay.classList.remove('active');
        }, 800);
    }
};

if ('connection' in navigator) {
    const connection = navigator.connection;
    if (connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g') {
        const loadingOverlay = document.getElementById('loadingOverlay');
        const loadingSubtext = loadingOverlay.querySelector('.loading-subtext');
        if (loadingSubtext) {
            loadingSubtext.textContent = 'Slow network detected. Please wait...';
        }
    }
}

searchBar.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    
    if (gallerySection.style.display === 'block' && currentCategory) {
        showGallery(currentCategory, query);
    } else if (contentSection.style.display !== 'none') {
        filterCategories(query);
    }
});

function filterCategories(query) {
    const categoryCards = document.querySelectorAll('.category-card');
    
    categoryCards.forEach(card => {
        const categoryName = card.dataset.category.toLowerCase();
        if (!query || categoryName.includes(query)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

searchBar.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && e.target.value.trim()) {
        const query = e.target.value.trim();
        if (!searchHistory.includes(query)) {
            searchHistory.push(query);
            localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
        }
    }
});

searchBar.addEventListener('focus', () => {
    if (searchHistory.length > 0) {
        showSearchSuggestions();
    }
});

function showSearchSuggestions() {
    let datalist = document.getElementById('searchSuggestions');
    if (!datalist) {
        datalist = document.createElement('datalist');
        datalist.id = 'searchSuggestions';
        searchBar.setAttribute('list', 'searchSuggestions');
        searchBar.parentNode.appendChild(datalist);
    }
    
    datalist.innerHTML = '';
    searchHistory.forEach(term => {
        const option = document.createElement('option');
        option.value = term;
        datalist.appendChild(option);
    });
}

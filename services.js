const allWallpapersGrid = document.getElementById('allWallpapers');
const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const likeBtn = document.getElementById('likeBtn');
const saveBtn = document.getElementById('saveBtn');
const searchBar = document.getElementById('searchBar');

let currentImageUrl = '';
let currentImageName = '';
let currentFilter = 'all';
let searchQuery = '';
let currentCategory = '';
let currentImageIndex = -1;
let currentImageData = null;
let savedWallpapers = [];
let searchHistory = [];
let allWallpapersData = [];

async function loadAllWallpapers(filterStructure = 'all', search = '') {
    currentFilter = filterStructure;
    searchQuery = search.toLowerCase();
    
    // ONLY load from Firebase (shared wallpapers)
    if (typeof getFirebaseWallpapers === 'function') {
        allWallpapersData = await getFirebaseWallpapers();
    } else {
        allWallpapersData = [];
    }
    
    const wallpapers = allWallpapersData;

    allWallpapersGrid.innerHTML = '';
    let totalCount = 0;

    wallpapers.forEach((item) => {
        const matchesFilter = filterStructure === 'all' || item.structure === filterStructure;
        const matchesSearch = !searchQuery || 
            item.title.toLowerCase().includes(searchQuery) ||
            item.category.toLowerCase().includes(searchQuery) ||
            (item.structure && item.structure.toLowerCase().includes(searchQuery));
        
        if (matchesFilter && matchesSearch) {
            totalCount++;
            const div = document.createElement('div');
            div.className = 'gallery-item';
            const structureLabel = item.structure ? ` - ${item.structure.charAt(0).toUpperCase() + item.structure.slice(1)}` : '';
            const sizeLabel = item.size ? ` | ${(item.size / (1024 * 1024)).toFixed(2)} MB` : '';
            const pixelLabel = (item.width && item.height) ? ` | ${item.width}x${item.height}px` : '';
            div.innerHTML = `
                <img src="${item.url}" alt="${item.title}">
                <div class="title">${item.title} - ${item.category.charAt(0).toUpperCase() + item.category.slice(1)}${structureLabel}${sizeLabel}${pixelLabel}</div>
            `;
            div.onclick = () => showImageModal(item.url, item.title, item.filename, item.category, item.id, item);
            allWallpapersGrid.appendChild(div);
        }
    });

    if (totalCount === 0) {
        allWallpapersGrid.innerHTML = '<p style="text-align:center;grid-column:1/-1;font-size:18px;color:#666;padding:40px;">No wallpapers found. Go to <a href="index.html" style="color:#00a8ff;">Home</a> to upload!</p>';
    }
}

function showImageModal(url, title, filename, category, id, itemData) {
    currentImageUrl = url;
    currentImageName = filename || title + '.jpg';
    currentCategory = category;
    currentImageIndex = id;
    currentImageData = itemData;
    modalImage.src = url;
    modalImage.alt = title;
    imageModal.style.display = 'block';
}

document.querySelector('.close').onclick = function() {
    imageModal.style.display = 'none';
};

window.onclick = (e) => {
    if (e.target === imageModal) imageModal.style.display = 'none';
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
                title: 'Creativity Hub Wallpaper',
                text: 'Check out this wallpaper!',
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
    const shareUrl = window.location.href;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl).then(() => {
            alert('Link copied to clipboard!');
        });
    } else {
        alert('Sharing not supported on this device');
    }
}

likeBtn.onclick = () => {
    alert('❤️ Liked!');
};

saveBtn.onclick = async () => {
    if (currentImageData) {
        try {
            const savedItems = await getAllSaved();
            const exists = savedItems.some(item => item.url === currentImageData.url);
            if (!exists) {
                await addSaved({...currentImageData, category: currentCategory});
                alert('💾 Wallpaper saved!');
            } else {
                alert('Already saved!');
            }
        } catch (error) {
            alert('Save failed: ' + error.message);
        }
    }
};

document.querySelectorAll('.category-card').forEach(card => {
    card.onclick = () => {
        const structure = card.dataset.structure;
        loadAllWallpapers(structure, searchBar.value);
    };
});

searchBar.addEventListener('input', (e) => {
    loadAllWallpapers(currentFilter, e.target.value);
});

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

const savedSearch = localStorage.getItem('searchHistory');
if (savedSearch) {
    searchHistory = JSON.parse(savedSearch);
}

window.onload = async () => {
    const loadingOverlay = document.getElementById('loadingOverlay');
    const loadingText = loadingOverlay ? loadingOverlay.querySelector('p:first-of-type') : null;
    
    if (loadingOverlay && loadingText) {
        loadingText.textContent = 'Loading wallpapers...';
        loadingOverlay.classList.add('active');
    }
    
    try {
        if (typeof initDB === 'function') {
            await initDB();
        }
        await loadAllWallpapers();
        
        if (typeof listenToWallpapers === 'function') {
            listenToWallpapers((wallpapers) => {
                console.log('Services: Wallpapers updated from Firebase:', wallpapers.length);
                allWallpapersData = wallpapers;
                loadAllWallpapers(currentFilter, searchBar.value);
            });
        }
    } catch (error) {
        console.error('Services loading error:', error);
    } finally {
        if (loadingOverlay) {
            setTimeout(() => {
                loadingOverlay.classList.remove('active');
            }, 800);
        }
    }
};

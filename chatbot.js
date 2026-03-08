const chatbotBtn = document.getElementById('chatbotBtn');
const chatbotModal = document.getElementById('chatbotModal');
const chatbotClose = document.getElementById('chatbotClose');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

chatbotBtn.onclick = () => {
    chatbotModal.style.display = 'flex';
    if (chatMessages.children.length === 0) {
        addMessage('bot', 'Hi! I\'m your AI assistant. Ask me about wallpapers, categories, or the owner!');
    }
};

chatbotClose.onclick = () => {
    chatbotModal.style.display = 'none';
};

chatSend.onclick = sendMessage;
chatInput.onkeypress = (e) => {
    if (e.key === 'Enter') sendMessage();
};

function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    addMessage('user', message);
    chatInput.value = '';
    
    setTimeout(() => {
        const response = getAIResponse(message);
        addMessage('bot', response);
    }, 500);
}

function addMessage(type, text) {
    const div = document.createElement('div');
    div.className = `chat-message ${type}`;
    div.textContent = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getAIResponse(message) {
    const msg = message.toLowerCase();
    
    if (typeof getAllWallpapers === 'function') {
        getAllWallpapers().then(wallpapers => {
            const total = wallpapers.length;
            const nature = wallpapers.filter(w => w.category === 'nature').length;
            const anime = wallpapers.filter(w => w.category === 'anime').length;
            const aesthetic = wallpapers.filter(w => w.category === 'aesthetic').length;
            const car = wallpapers.filter(w => w.category === 'car').length;
            const ai = wallpapers.filter(w => w.category === 'ai').length;
            const quest = wallpapers.filter(w => w.category === 'quest').length;
            const animal = wallpapers.filter(w => w.category === 'animal').length;
            const movies = wallpapers.filter(w => w.category === 'movies').length;
            const hd = wallpapers.filter(w => w.category === 'hd').length;
            const god = wallpapers.filter(w => w.category === 'god').length;
            const game = wallpapers.filter(w => w.category === 'game').length;
            const city = wallpapers.filter(w => w.category === 'city').length;
            
            localStorage.setItem('wallpaperCounts', JSON.stringify({
                total, nature, anime, aesthetic, car, ai, quest, animal, movies, hd, god, game, city
            }));
        }).catch(() => {});
    }
    
    const counts = JSON.parse(localStorage.getItem('wallpaperCounts') || '{"total":0,"nature":0,"anime":0,"aesthetic":0,"car":0,"ai":0,"quest":0,"animal":0,"movies":0,"hd":0,"god":0,"game":0,"city":0}');
    
    if (msg.includes('total') && (msg.includes('wallpaper') || msg.includes('image'))) {
        return `There are ${counts.total} wallpapers in total on the website.`;
    }
    
    if (msg.includes('nature') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.nature} wallpapers in the Nature category.`;
    }
    
    if (msg.includes('anime') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.anime} wallpapers in the Anime category.`;
    }
    
    if (msg.includes('aesthetic') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.aesthetic} wallpapers in the Aesthetic category.`;
    }
    
    if (msg.includes('car') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.car} wallpapers in the Car category.`;
    }
    
    if (msg.includes('ai') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.ai} wallpapers in the AI Generated category.`;
    }
    
    if ((msg.includes('quest') || msg.includes('quote')) && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.quest} wallpapers in the Quotes category.`;
    }
    
    if (msg.includes('animal') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.animal} wallpapers in the Animal category.`;
    }
    
    if (msg.includes('movie') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.movies} wallpapers in the Movies category.`;
    }
    
    if (msg.includes('hd') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.hd} wallpapers in the HD Wallpaper category.`;
    }
    
    if (msg.includes('god') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.god} wallpapers in the God category.`;
    }
    
    if (msg.includes('game') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.game} wallpapers in the Game Pictures category.`;
    }
    
    if (msg.includes('city') && (msg.includes('wallpaper') || msg.includes('how many') || msg.includes('count'))) {
        return `There are ${counts.city} wallpapers in the City/Town category.`;
    }
    
    if (msg.includes('categor')) {
        return `We have 12 categories: Nature, Anime, Aesthetic, Car, AI Generated, Quotes, Animal, Movies, HD Wallpaper, God, Game Pictures, and City/Town.`;
    }
    
    if (msg.includes('owner') || msg.includes('who made') || msg.includes('creator') || msg.includes('developer')) {
        return `The owner and developer of this website is Bikash Nahak, a Frontend Developer from RIT College, Berhampur 761003.`;
    }
    
    if (msg.includes('bikash') || msg.includes('nahak')) {
        return `Bikash Nahak is the owner and frontend developer of Creativity Hub. He is from RIT College, Berhampur 761003.`;
    }
    
    if (msg.includes('contact') || msg.includes('email') || msg.includes('phone')) {
        return `For contact information, please visit the About page. The owner is Bikash Nahak from RIT College, Berhampur 761003.`;
    }
    
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return `Hello! I'm your AI assistant for Creativity Hub. Ask me about wallpaper counts, categories, or the owner!`;
    }
    
    if (msg.includes('help')) {
        return `I can help you with:\n- Total wallpaper count\n- Wallpapers in specific categories\n- Information about categories\n- Owner/developer details\nJust ask me!`;
    }
    
    return `I can help you with wallpaper counts, categories, and owner information. Try asking "How many wallpapers in anime category?" or "Who is the owner?"`;
}

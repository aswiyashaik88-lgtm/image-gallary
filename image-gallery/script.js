const imagesData = [
    {
        id: 1,
        url: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'nature',
        title: 'Serene Valley'
    },
    {
        id: 2,
        url: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'technology',
        title: 'Cyber Future'
    },
    {
        id: 3,
        url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'nature',
        title: 'Forest Path'
    },
    {
        id: 4,
        url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'technology',
        title: 'Coding Setup'
    },
    {
        id: 5,
        url: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'architecture',
        title: 'Modern Building'
    },
    {
        id: 6,
        url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'travel',
        title: 'Road Trip'
    },
    {
        id: 7,
        url: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'nature',
        title: 'Morning Dew'
    },
    {
        id: 8,
        url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'technology',
        title: 'Data Network'
    },
    {
        id: 9,
        url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'nature',
        title: 'Foggy Forest'
    },
    {
        id: 10,
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'travel',
        title: 'Mountain Lake'
    },
    {
        id: 11,
        url: 'https://static.vecteezy.com/system/resources/thumbnails/008/070/570/small/abstract-lines-topographical-pattern-background-free-vector.jpg',
        category: 'architecture',
        title: 'Abstract Lines'
    },
    {
        id: 12,
        url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        category: 'travel',
        title: 'City Lights'
    }
];

// Elements
const galleryGrid = document.getElementById('galleryGrid');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const noResults = document.getElementById('noResults');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxCategory = document.getElementById('lightboxCategory');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let currentImageIndex = 0;
let filteredImages = [...imagesData];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderGallery(imagesData);
    setupEventListeners();
    setupIntersectionObserver();
});

function renderGallery(images) {
    galleryGrid.innerHTML = '';

    if (images.length === 0) {
        noResults.classList.remove('hidden');
        return;
    } else {
        noResults.classList.add('hidden');
    }

    images.forEach((image, index) => {
        const card = document.createElement('div');
        card.classList.add('gallery-item');
        card.style.animationDelay = `${index * 0.05}s`;
        card.onclick = () => openLightbox(image.id);

        card.innerHTML = `
        <div class="image-container skeleton">
            <img data-src="${image.url}" alt="${image.title}" class="gallery-image lazy-img">
            <div class="overlay">
                <h3>${image.title}</h3>
                <p>${capitalize(image.category)}</p>
            </div>
        </div>
    `;
        galleryGrid.appendChild(card);
    });

    setupIntersectionObserver();
}

function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        filterImages(searchTerm, getActiveCategory());
    });

    // Category filtering
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.dataset.filter;
            filterImages(searchInput.value.toLowerCase(), category);
        });
    });

    // Lightbox controls
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(-1);
    });
    lightboxNext.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(1);
    });

    // Close lightbox on outside click
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;

        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') navigateLightbox(-1);
        if (e.key === 'ArrowRight') navigateLightbox(1);
    });
}

function filterImages(searchTerm, category) {
    filteredImages = imagesData.filter(img => {
        const matchesSearch = img.title.toLowerCase().includes(searchTerm);
        const matchesCategory = category === 'all' || img.category === category;
        return matchesSearch && matchesCategory;
    });
    renderGallery(filteredImages);
}

function getActiveCategory() {
    return document.querySelector('.filter-btn.active').dataset.filter;
}

function openLightbox(id) {
    const index = filteredImages.findIndex(img => img.id === id);
    if (index === -1) return;

    currentImageIndex = index;
    updateLightboxContent();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = 'auto'; // Restore scrolling
}

function navigateLightbox(direction) {
    currentImageIndex += direction;

    if (currentImageIndex < 0) {
        currentImageIndex = filteredImages.length - 1;
    } else if (currentImageIndex >= filteredImages.length) {
        currentImageIndex = 0;
    }

    updateLightboxContent();
}

function updateLightboxContent() {
    const image = filteredImages[currentImageIndex];
    lightboxImg.src = image.url;
    lightboxTitle.textContent = image.title;
    lightboxCategory.textContent = capitalize(image.category);
}

function setupIntersectionObserver() {
    const options = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                const src = img.dataset.src;

                // Simulate network delay for effect if needed, but here we just load
                img.src = src;
                img.onload = () => {
                    img.classList.remove('lazy-img');
                    img.parentElement.classList.remove('skeleton');
                };

                observer.unobserve(img);
            }
        });
    }, options);

    document.querySelectorAll('.lazy-img').forEach(img => {
        observer.observe(img);
    });
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// --- Page Loader Spinner ---
// Hide spinner when page is fully loaded
window.addEventListener('load', () => {
    const loader = document.getElementById('page-loader');
    if (loader) {
        loader.classList.add('hidden');
        // Remove from DOM after animation completes
        setTimeout(() => {
            loader.style.display = 'none';
        }, 500);
    }
});

document.addEventListener('DOMContentLoaded', () => {

    // --- Scroll Reveal Animation (Index Page) ---
    const revealElements = document.querySelectorAll('.scroll-reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // --- Responsive Navigation ---
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('nav-open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // --- Gallery Logic (Gallery Page) ---
    // Handles album selection and masonry-style photo grids on gallery.html
    const albumOverview = document.getElementById('album-overview');
    const photoView = document.getElementById('photo-view');
    const backBtn = document.getElementById('back-btn');
    const masonryGrid = document.getElementById('masonry-grid');
    const currentAlbumTitle = document.getElementById('current-album-title');
    const albumCards = document.querySelectorAll('.album-card');

    // Album configuration in one place for scalability
    const albums = {
        penthouse: {
            title: 'The Penthouse',
            images: [
                'assets/penthouse1.jpg',
                'assets/penthouse2.jpg',
                'assets/album1.jpg',
                'assets/about.jpg',
                'assets/hero.jpg'
            ]
        },
        lakeside: {
            title: 'Lakeside Villa',
            images: [
                'assets/album2.jpg',
                'assets/hero.jpg',
                'assets/about.jpg',
                'assets/penthouse1.jpg'
            ]
        },
        urban: {
            title: 'Urban Loft',
            images: [
                'assets/album3.jpg',
                'assets/about.jpg',
                'assets/penthouse2.jpg',
                'assets/hero.jpg',
                'assets/album1.jpg'
            ]
        },
        manor: {
            title: 'Historic Manor',
            images: [
                'assets/album4.jpg',
                'assets/hero.jpg',
                'assets/penthouse1.jpg',
                'assets/penthouse2.jpg'
            ]
        }
    };

    if (albumOverview && photoView && backBtn && masonryGrid && currentAlbumTitle) { // Only run on gallery page
        albumCards.forEach(card => {
            card.addEventListener('click', () => {
                const albumKey = card.getAttribute('data-album');
                openAlbum(albumKey, card);
            });

            // Keyboard support is native since these are <button> elements
        });

        backBtn.addEventListener('click', () => {
            closeAlbum();
        });
    }

    function openAlbum(key, triggerEl) {
        const albumConfig = albums[key];
        if (!albumConfig) return;

        // Populate Grid
        const images = albumConfig.images;
        masonryGrid.innerHTML = ''; // Clear previous

        // Create all items first
        const items = [];
        images.forEach((src, index) => {
            const item = document.createElement('div');
            item.className = 'masonry-item';
            item.style.animationDelay = `${index * 0.1}s`; // Staggered delay

            const img = document.createElement('img');
            img.src = src;
            img.alt = `${albumConfig.title} Image ${index + 1}`;
            img.loading = 'lazy';

            item.appendChild(img);
            items.push(item);
        });

        // Switch Views & ARIA first (before appending items)
        // This ensures the container is visible when animations should trigger
        albumOverview.style.display = 'none';
        albumOverview.setAttribute('aria-hidden', 'true');
        photoView.classList.add('active');
        photoView.setAttribute('aria-hidden', 'false');

        // Append all items to the grid
        items.forEach(item => masonryGrid.appendChild(item));

        // Force browser reflow to ensure animations trigger on mobile
        // Double requestAnimationFrame ensures the browser has processed DOM changes
        // This is critical for mobile browsers that don't always recognize
        // CSS animations on dynamically created elements
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                // Force a reflow by accessing layout properties
                void masonryGrid.offsetHeight;
                
                // Reset animations by removing and immediately re-adding the class
                // This ensures mobile browsers recognize and trigger the animation
                // Done synchronously to avoid visual flash
                items.forEach((item, index) => {
                    const originalDelay = item.style.animationDelay;
                    
                    // Temporarily remove animation class
                    item.classList.remove('masonry-item');
                    // Force immediate reflow
                    void item.offsetWidth;
                    // Restore animation class immediately
                    item.classList.add('masonry-item');
                    item.style.animationDelay = originalDelay;
                });
            });
        });

        // Update Title
        currentAlbumTitle.innerText = albumConfig.title;

        // Move focus to the album title for screen readers
        currentAlbumTitle.setAttribute('tabindex', '-1');
        currentAlbumTitle.focus();

        // Scroll to top of grid
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Remember trigger for potential future use (e.g., focus restore)
        photoView.dataset.lastTrigger = triggerEl ? triggerEl.dataset.album : '';
    }

    function closeAlbum() {
        photoView.classList.remove('active');
        photoView.setAttribute('aria-hidden', 'true');
        albumOverview.style.display = 'block';
        albumOverview.setAttribute('aria-hidden', 'false');

        // Restore focus to the first album card for accessibility
        const firstCard = albumOverview.querySelector('.album-card');
        if (firstCard) {
            firstCard.focus();
        }
    }

    // --- Slideshow Logic (Index Page) ---
    // Basic hero project slideshow and controls on index.html
    let slideIndex = 1;
    const slides = document.getElementsByClassName("slide");

    if (slides.length > 0) {
        showSlides(slideIndex);

        // Auto advance every 5 seconds
        const slideshowInterval = setInterval(() => {
            plusSlides(1);
        }, 5000);

        // Pause auto-advance when page is hidden
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                clearInterval(slideshowInterval);
            }
        });
    }

    window.plusSlides = function (n) {
        showSlides(slideIndex += n);
    }

    window.currentSlide = function (n) {
        showSlides(slideIndex = n);
    }

    // expose a keyboard handler for dots
    window.handleDotKey = function (event, n) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            currentSlide(n);
        }
    }

    function showSlides(n) {
        let i;
        const dots = document.getElementsByClassName("dot");

        if (n > slides.length) { slideIndex = 1 }
        if (n < 1) { slideIndex = slides.length }

        for (i = 0; i < slides.length; i++) {
            slides[i].style.display = "none";
        }
        for (i = 0; i < dots.length; i++) {
            dots[i].className = dots[i].className.replace(" active-dot", "");
        }

        slides[slideIndex - 1].style.display = "block";
        if (dots.length > 0) {
            dots[slideIndex - 1].className += " active-dot";
        }
    }

});

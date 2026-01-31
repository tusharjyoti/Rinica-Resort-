/**
 * RINICA RESORT - Premium JavaScript
 * 
 * Features:
 * - State management for booking system
 * - Navbar scroll effects
 * - Mobile menu toggle
 * - Scroll reveal animations
 * - Booking calculation with validation
 * - Toast notifications
 * - Gallery lightbox with keyboard navigation
 * - Accordion FAQ
 * - Event type toggle
 * - Scroll-driven mist effect
 * - Video breathing animation
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // STATE MANAGEMENT
    // ==========================================
    const state = {
        checkIn: '',
        checkOut: '',
        guests: 2,
        children: 0,
        roomType: 'standard',
        roomRates: {
            standard: 3500,
            deluxe: 5500,
            family: 7500
        },
        currentGalleryIndex: 0,
        galleryImages: []
    };

    // ==========================================
    // DOM REFERENCES
    // ==========================================
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobile-menu');
    const checkInInput = document.getElementById('check-in');
    const checkOutInput = document.getElementById('check-out');
    const guestsInput = document.getElementById('guests');
    const childrenInput = document.getElementById('children');
    const roomTypeInput = document.getElementById('room-type');
    const priceDisplay = document.getElementById('price-est');
    const nightsDisplay = document.getElementById('nights-display');
    const whatsappBtn = document.getElementById('whatsapp-book-btn');
    const availFill = document.getElementById('avail-fill');
    const availText = document.getElementById('avail-text');
    const demandBadge = document.getElementById('demand-badge');

    // Lightbox elements
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeLightboxBtn = document.querySelector('.close-lightbox');
    const lightboxPrev = document.querySelector('.lightbox__nav--prev');
    const lightboxNext = document.querySelector('.lightbox__nav--next');
    const lightboxCurrent = document.getElementById('lightbox-current');
    const lightboxTotal = document.getElementById('lightbox-total');
    const galleryItems = document.querySelectorAll('.gallery-item img');

    // ==========================================
    // INITIALIZE
    // ==========================================
    initDates();
    initGallery();
    updateState();

    // ==========================================
    // SCROLL-DRIVEN MIST EFFECT
    // Updates CSS variable for ambient mist gradient
    // ==========================================
    let ticking = false;
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollProgress = Math.min(window.scrollY / 500, 1);
                document.documentElement.style.setProperty('--scroll-progress', scrollProgress);
                
                // Navbar scroll effect
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
                
                highlightNav();
                ticking = false;
            });
            ticking = true;
        }
    });

    // ==========================================
    // MOBILE MENU
    // ==========================================
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('open');
        document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // Close mobile menu on outside click
    document.addEventListener('click', (e) => {
        if (mobileMenu.classList.contains('open') && 
            !mobileMenu.contains(e.target) && 
            !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('open');
            document.body.style.overflow = '';
        }
    });

    // ==========================================
    // SCROLL REVEAL ANIMATION
    // ==========================================
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.scroll-reveal').forEach(el => observer.observe(el));

    // ==========================================
    // DATE INITIALIZATION
    // ==========================================
    function initDates() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const formatDate = (date) => date.toISOString().split('T')[0];
        
        checkInInput.min = formatDate(today);
        checkInInput.value = formatDate(today);
        
        checkOutInput.min = formatDate(tomorrow);
        checkOutInput.value = formatDate(tomorrow);
    }

    // ==========================================
    // BOOKING LOGIC
    // ==========================================
    function updateState() {
        state.checkIn = checkInInput.value;
        state.checkOut = checkOutInput.value;
        state.guests = parseInt(guestsInput.value);
        state.children = parseInt(childrenInput.value);
        state.roomType = roomTypeInput.value;
        
        calculatePrice();
    }

    function calculatePrice() {
        const start = new Date(state.checkIn);
        const end = new Date(state.checkOut);
        
        // Validate dates
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            resetPriceDisplay();
            return;
        }
        
        if (end <= start) {
            availText.textContent = "Check-out must be after check-in";
            availFill.style.width = "0%";
            priceDisplay.textContent = "₹0";
            nightsDisplay.textContent = "";
            showToast("Please select valid dates", true);
            return;
        }

        const diffTime = Math.abs(end - start);
        const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let baseRate = state.roomRates[state.roomType];
        
        // Weekend surge (Friday/Saturday check-in)
        const dayOfWeek = start.getDay();
        const isWeekend = (dayOfWeek === 5 || dayOfWeek === 6);
        
        if (isWeekend) {
            demandBadge.classList.remove('hidden');
            baseRate = Math.round(baseRate * 1.1);
        } else {
            demandBadge.classList.add('hidden');
        }

        const total = baseRate * nights;
        
        // Update displays
        priceDisplay.textContent = `₹${total.toLocaleString('en-IN')}`;
        nightsDisplay.textContent = `${nights} night${nights > 1 ? 's' : ''}`;
        
        // Simulated availability
        const load = isWeekend 
            ? Math.floor(Math.random() * 25 + 70) 
            : Math.floor(Math.random() * 30 + 30);
        
        availFill.style.width = `${load}%`;
        
        if (load > 85) {
            availFill.classList.add('limited');
            availText.textContent = "Almost Sold Out!";
        } else if (load > 60) {
            availFill.classList.remove('limited');
            availText.textContent = "Limited Availability";
        } else {
            availFill.classList.remove('limited');
            availText.textContent = "Available";
        }

        updateWhatsAppLink(nights, total);
    }

    function resetPriceDisplay() {
        availText.textContent = "Select dates to check availability";
        availFill.style.width = "0%";
        priceDisplay.textContent = "₹0";
        nightsDisplay.textContent = "";
    }

    function updateWhatsAppLink(nights, total) {
        const phone = "918131937463";
        const roomNames = {
            standard: 'Standard Room',
            deluxe: 'Deluxe Hill View',
            family: 'Family Suite'
        };
        
        const message = encodeURIComponent(
            `Hello Rinica Resort!\n\n` +
            `I would like to verify availability:\n` +
            `• Check-in: ${formatDisplayDate(state.checkIn)}\n` +
            `• Check-out: ${formatDisplayDate(state.checkOut)}\n` +
            `• Nights: ${nights}\n` +
            `• Room: ${roomNames[state.roomType]}\n` +
            `• Adults: ${state.guests}\n` +
            `• Children: ${state.children}\n` +
            `• Est. Price: ₹${total.toLocaleString('en-IN')}\n\n` +
            `Please confirm if this is available.`
        );
        
        whatsappBtn.onclick = () => {
            window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
        };
    }

    function formatDisplayDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-IN', { 
            weekday: 'short', 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        });
    }

    // Listen for form changes
    [checkInInput, checkOutInput, guestsInput, childrenInput, roomTypeInput].forEach(input => {
        input.addEventListener('change', () => {
            // Update min date for checkout when check-in changes
            if (input === checkInInput) {
                const nextDay = new Date(checkInInput.value);
                nextDay.setDate(nextDay.getDate() + 1);
                checkOutInput.min = nextDay.toISOString().split('T')[0];
                
                // If checkout is before new check-in, update it
                if (new Date(checkOutInput.value) <= new Date(checkInInput.value)) {
                    checkOutInput.value = nextDay.toISOString().split('T')[0];
                }
            }
            updateState();
        });
    });

    // External room selection function
    window.selectRoom = (type) => {
        roomTypeInput.value = type;
        const bookingSection = document.getElementById('book-now');
        bookingSection.scrollIntoView({ behavior: 'smooth' });
        showToast(`Selected ${capitalize(type)} Room`);
        updateState();
    };

    // ==========================================
    // FAQ ACCORDION
    // ==========================================
    const accordions = document.querySelectorAll('.accordion-header');
    
    accordions.forEach(acc => {
        acc.addEventListener('click', function() {
            // Close other accordions
            accordions.forEach(other => {
                if (other !== this && other.classList.contains('active')) {
                    other.classList.remove('active');
                    other.nextElementSibling.style.maxHeight = null;
                }
            });
            
            this.classList.toggle('active');
            const body = this.nextElementSibling;
            
            if (body.style.maxHeight) {
                body.style.maxHeight = null;
            } else {
                body.style.maxHeight = body.scrollHeight + "px";
            }
        });
    });

    // ==========================================
    // EVENT TYPE TOGGLE
    // ==========================================
    const eventToggleBtns = document.querySelectorAll('.event-toggle__btn');
    const eventFeatureLists = document.querySelectorAll('.check-list[data-type]');
    
    eventToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update button states
            eventToggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show/hide relevant list
            const type = btn.dataset.type;
            eventFeatureLists.forEach(list => {
                if (list.dataset.type === type) {
                    list.classList.remove('hidden');
                } else {
                    list.classList.add('hidden');
                }
            });
        });
    });

    // ==========================================
    // GALLERY LIGHTBOX
    // ==========================================
    function initGallery() {
        state.galleryImages = Array.from(galleryItems).map(img => img.src);
        if (lightboxTotal) {
            lightboxTotal.textContent = state.galleryImages.length;
        }
    }

    galleryItems.forEach((img, index) => {
        img.addEventListener('click', () => {
            openLightbox(index);
        });
    });

    function openLightbox(index) {
        state.currentGalleryIndex = index;
        updateLightboxImage();
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    function updateLightboxImage() {
        lightboxImg.src = state.galleryImages[state.currentGalleryIndex];
        if (lightboxCurrent) {
            lightboxCurrent.textContent = state.currentGalleryIndex + 1;
        }
    }

    function navigateLightbox(direction) {
        state.currentGalleryIndex += direction;
        
        // Loop around
        if (state.currentGalleryIndex >= state.galleryImages.length) {
            state.currentGalleryIndex = 0;
        } else if (state.currentGalleryIndex < 0) {
            state.currentGalleryIndex = state.galleryImages.length - 1;
        }
        
        updateLightboxImage();
    }

    // Lightbox controls
    if (closeLightboxBtn) {
        closeLightboxBtn.addEventListener('click', closeLightbox);
    }
    
    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
    }
    
    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => navigateLightbox(1));
    }

    // Click outside to close
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation for lightbox
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        
        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                navigateLightbox(-1);
                break;
            case 'ArrowRight':
                navigateLightbox(1);
                break;
        }
    });

    // ==========================================
    // TOAST NOTIFICATIONS
    // ==========================================
    function showToast(message, isError = false) {
        const toast = document.getElementById('toast');
        const toastMessage = toast.querySelector('.toast__message');
        
        toastMessage.textContent = message;
        toast.classList.toggle('error', isError);
        toast.classList.add('show');
        
        // Auto-hide after 3 seconds
        clearTimeout(toast.timeoutId);
        toast.timeoutId = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Make toast globally available
    window.showToast = showToast;

    // ==========================================
    // UTILITY FUNCTIONS
    // ==========================================
    function capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    function highlightNav() {
        const sections = document.querySelectorAll('section[id], header[id]');
        const navLinks = document.querySelectorAll('.nav-links a');
        
        let current = '';
        const scrollPos = window.pageYOffset + 150;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    // ==========================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetElement.offsetTop - navHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ==========================================
    // VIDEO PLAY/PAUSE ON VISIBILITY
    // ==========================================
    const heroVideo = document.getElementById('hero-video');
    
    if (heroVideo) {
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    heroVideo.play().catch(() => {});
                } else {
                    heroVideo.pause();
                }
            });
        }, { threshold: 0.25 });
        
        videoObserver.observe(heroVideo);
    }

    // ==========================================
    // PRELOADER (Optional - can be extended)
    // ==========================================
    window.addEventListener('load', () => {
        document.body.classList.add('loaded');
    });

});
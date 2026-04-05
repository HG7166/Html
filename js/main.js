import { db, collection, getDocs, query, limit } from './firebase-config.js';

/* --- GLOBAL STATE --- */
const state = {
    isMenuOpen: false,
    headerHeight: 80,
    scrollPosition: 0
};

/**
 * 1. INITIALIZATION
 */
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    console.log("%c AutoPrime 2026 %c Ready ", "background: #ff4d30; color: white;", "background: #333; color: white;");

    // UI Setup
    setupMobileMenu();
    setupStickyHeader();
    setupSmoothScrolling();
    setupDarkMode(); // Added Dark Mode Initialization
    
    // Data Loading
    loadFeaturedVehicles();
    
    // Badge & Counter Initialization
    updateGlobalCounters(); // Cart & Wishlist
    updateCompareBadge();   // Compare Badge
    
    // Animations
    initScrollAnimations();
    initStatsCounter();
}

/**
 * 2. NAVIGATION & UI
 */
function setupMobileMenu() {
    const menuBtn = document.querySelector('#menu-btn');
    const navbar = document.querySelector('.navbar');
    
    if (menuBtn && navbar) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('fa-times');
            navbar.classList.toggle('active');
            state.isMenuOpen = !state.isMenuOpen;
        });

        window.addEventListener('scroll', () => {
            if(state.isMenuOpen) {
                menuBtn.classList.remove('fa-times');
                navbar.classList.remove('active');
                state.isMenuOpen = false;
            }
        });
    }
}

function setupStickyHeader() {
    const header = document.querySelector('.header');
    if(!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('active');
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = '0 10px 30px rgba(0,0,0,0.1)';
            header.style.padding = '0.8rem 5%'; 
        } else {
            header.classList.remove('active');
            header.style.background = 'rgba(255, 255, 255, 0.9)';
            header.style.boxShadow = 'none';
            header.style.padding = '1.2rem 5%';
        }
    });
}

function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if(targetId === '#' || targetId === '') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const offsetPosition = targetElement.getBoundingClientRect().top + window.scrollY - 80;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });
}

// Added Dark Mode Setup Function
function setupDarkMode() {
    // Make sure your moon icon HTML has id="theme-toggle"
    const themeToggleBtn = document.getElementById('theme-toggle'); 
    const body = document.body;
    
    // Check local storage for existing preference
    const currentTheme = localStorage.getItem('theme');

    // Apply dark mode on load if it was previously selected
    if (currentTheme === 'dark') {
        body.classList.add('dark-theme');
        if (themeToggleBtn) themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Handle toggle clicks
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            body.classList.toggle('dark-theme');
            let theme = 'light';
            
            if (body.classList.contains('dark-theme')) {
                theme = 'dark';
                themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>'; // Change to sun
                showToast("Dark mode enabled", "success");
            } else {
                themeToggleBtn.innerHTML = '<i class="fas fa-moon"></i>'; // Change to moon
                showToast("Light mode enabled", "success");
            }
            
            // Save preference to localStorage
            localStorage.setItem('theme', theme);
        });
    }
}

/**
 * 3. DATA FETCHING (BACK TO LOCAL JSON)
 */
async function loadFeaturedVehicles() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return; 

    grid.innerHTML = '<div class="spinner"></div>';

    try {
        console.log("Fetching featured vehicles from local JSON...");
        
        const response = await fetch('./cars.json');
        if (!response.ok) throw new Error("Failed to load car data");

        const allCars = await response.json();
        const featuredCars = allCars.slice(0, 6);

        if (featuredCars.length === 0) {
            grid.innerHTML = '<p class="no-data">No featured vehicles available.</p>';
            return;
        }

        let html = '';
        const compareList = JSON.parse(localStorage.getItem('compareList')) || [];

        featuredCars.forEach((car) => {
            const carId = car.id; 
            const price = car.price ? "₹" + Number(car.price).toLocaleString('en-IN') : "Call for Price";
            const image = car.image || 'images/default-car.png'; 
            
            // Check if this car is already in the compare list
            const isCompared = compareList.includes(String(carId));
            const comparedClass = isCompared ? 'selected-for-compare' : '';
            const compareBtnText = isCompared ? '<i class="fas fa-check"></i> Added' : 'Compare';

            // UPDATED HTML TEMPLATE: Matches new Premium CSS structure
            html += `
                <div class="box ${comparedClass}" data-car-id="${carId}">
                    <div class="image">
                        <img src="${image}" alt="${car.name}" loading="lazy">
                        <div class="heart-icon" onclick="toggleWishlist(this, '${carId}')">
                            <i class="far fa-heart"></i>
                        </div>
                    </div>
                    
                    <div class="content">
                        <h3>${car.name}</h3>
                        <div class="price">${price}</div>
                        
                        <div class="specs details-row">
                            <span><i class="fas fa-car"></i> ${car.type || 'Standard'}</span>
                            <span><i class="fas fa-cog"></i> ${car.transmission || 'Manual'}</span>
                            <span><i class="fas fa-tachometer-alt"></i> ${car.speed || 'N/A'}</span>
                        </div>

                        <div class="stars">
                            <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
                        </div>

                        <div class="button-group">
                            <a href="details.html?id=${carId}" class="btn">View Details</a>
                            <button onclick="addToCompare('${carId}')" class="btn btn-compare">
                                ${compareBtnText}
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        grid.innerHTML = html;
        initScrollAnimations(); 

    } catch (error) {
        console.error("Data Error:", error);
        grid.innerHTML = '<p class="error">Could not load vehicles. Check console.</p>';
    }
}

/**
 * 4. ANIMATIONS & STATS
 */
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.box, .heading').forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });
}

function initStatsCounter() {
    const statsSection = document.querySelector('.stats-container');
    if (!statsSection) return;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            document.querySelectorAll('.stat-number').forEach(counter => {
                const target = +counter.getAttribute('data-target');
                const speed = 200; 
                
                const updateCount = () => {
                    const count = +counter.innerText.replace('+','');
                    const inc = target / speed;

                    if (count < target) {
                        counter.innerText = Math.ceil(count + inc) + "+";
                        setTimeout(updateCount, 20);
                    } else {
                        counter.innerText = target + "+";
                    }
                };
                updateCount();
            });
            observer.unobserve(statsSection);
        }
    });
    observer.observe(statsSection);
}

/**
 * 5. GLOBAL FEATURES (Cart, Wishlist, Compare)
 */

export function updateGlobalCounters() {
    updateBadge('wishlist-count', 'wishlist');
    updateBadge('cart-count', 'cart');
}

function updateBadge(elementId, storageKey) {
    const el = document.getElementById(elementId);
    if (el) {
        const data = JSON.parse(localStorage.getItem(storageKey)) || [];
        el.innerText = data.length;
        el.style.display = data.length > 0 ? 'flex' : 'none';
        
        el.classList.add('pop');
        setTimeout(() => el.classList.remove('pop'), 300);
    }
}

// Custom Toast Notification System
window.showToast = function(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? '<i class="fas fa-check-circle"></i>' : '<i class="fas fa-exclamation-circle"></i>';
    toast.innerHTML = `${icon} <span>${message}</span>`;
    
    container.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// B. Compare Feature Logic (Updated with Toasts & UI states)
window.addToCompare = function(carId) {
    let compareList = JSON.parse(localStorage.getItem('compareList')) || [];

    if (compareList.some(id => String(id) === String(carId))) {
        showToast("This car is already in your comparison list.", "error");
        return;
    }

    if (compareList.length >= 3) {
        showToast("Limit Reached (3 Cars). Go to Compare Page to manage.", "error");
        return;
    }

    compareList.push(String(carId));
    localStorage.setItem('compareList', JSON.stringify(compareList));
    
    updateCompareBadge();
    updateCardUI(carId, true); // Instantly update the card visuals
    showToast("Vehicle added to comparison!", "success");
};

// Toggle Wishlist Heart Icon
window.toggleWishlist = function(element, carId) {
    element.classList.toggle('active');
    const icon = element.querySelector('i');
    
    if (element.classList.contains('active')) {
        icon.classList.remove('far');
        icon.classList.add('fas');
        showToast("Added to wishlist!", "success");
        // Add actual wishlist localstorage logic here if needed
    } else {
        icon.classList.remove('fas');
        icon.classList.add('far');
        showToast("Removed from wishlist.", "success");
    }
}

// Helper: Instantly apply the selected state to the car card
function updateCardUI(carId, isAdded) {
    const boxes = document.querySelectorAll(`.box[data-car-id="${carId}"]`);
    boxes.forEach(box => {
        const btn = box.querySelector('.btn-compare');
        if (isAdded) {
            box.classList.add('selected-for-compare');
            if(btn) btn.innerHTML = '<i class="fas fa-check"></i> Added';
        } else {
            box.classList.remove('selected-for-compare');
            if(btn) btn.innerHTML = 'Compare';
        }
    });
}

// C. Update Compare UI
function updateCompareBadge() {
    const list = JSON.parse(localStorage.getItem('compareList')) || [];
    
    // 1. Update the static badge icon
    const badge = document.getElementById('compare-badge');
    if(badge) {
        badge.innerText = list.length;
        badge.style.display = list.length > 0 ? 'flex' : 'none';
    }

    // 2. Update the Floating Compare Bar
    const compareBar = document.getElementById('compare-bar');
    const compareCountSpan = document.getElementById('compare-count');
    
    if (compareBar && compareCountSpan) {
        compareCountSpan.innerText = list.length;
        if (list.length > 0) {
            compareBar.classList.add('active'); // Slides UP
        } else {
            compareBar.classList.remove('active'); // Slides DOWN
        }
    }
} 

// D. Helper to clear comparison from UI
window.clearCompare = function() {
    localStorage.removeItem('compareList');
    updateCompareBadge();
    
    // Reset all cards back to default state
    document.querySelectorAll('.box.selected-for-compare').forEach(box => {
        box.classList.remove('selected-for-compare');
        const btn = box.querySelector('.btn-compare');
        if(btn) btn.innerHTML = 'Compare';
    });
    
    showToast("Comparison list cleared.", "success");
}

// Make functions globally available
window.updateCompareBadge = updateCompareBadge;

window.addEventListener('storage', () => {
    updateGlobalCounters();
    updateCompareBadge();
});
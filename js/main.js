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
    
    // Data Loading (Fetches from cars.json now)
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

/**
 * 3. DATA FETCHING (FROM JSON)
 */
async function loadFeaturedVehicles() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return; 

    grid.innerHTML = '<div class="spinner"></div>';

    try {
        const response = await fetch('js/cars.json');
        
        if (!response.ok) throw new Error("Failed to load car data");
        
        const allCars = await response.json();
        const featuredCars = allCars.slice(0, 6);

        if (featuredCars.length === 0) {
            grid.innerHTML = '<p class="no-data">No featured vehicles available.</p>';
            return;
        }

        let html = '';

        featuredCars.forEach((car) => {
            const carId = car.id; 
            const price = car.price ? "₹" + Number(car.price).toLocaleString('en-IN') : "Call for Price";
            const image = car.image || 'images/default-car.png'; 

            html += `
                <div class="box">
                    <div class="image">
                        <img src="${image}" alt="${car.name}" loading="lazy">
                        <div class="overlay">
                            <a href="details.html?id=${carId}" class="btn-icon" title="View Details"><i class="fas fa-eye"></i></a>
                            <a href="#" class="btn-icon" title="Add to Wishlist"><i class="fas fa-heart"></i></a>
                            
                            <button onclick="addToCompare(${carId})" class="btn-icon" title="Compare Vehicle">
                                <i class="fa-solid fa-code-compare"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div class="content">
                        <h3>${car.name}</h3>
                        <div class="price">${price}</div>
                        
                        <div class="specs">
                            <span><i class="fas fa-gas-pump"></i> ${car.type || 'Standard'}</span>
                            <span><i class="fas fa-cog"></i> ${car.transmission || 'Manual'}</span>
                        </div>

                        <div class="stars">
                            <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
                        </div>

                        <a href="details.html?id=${carId}" class="btn">Check Offer</a>
                    </div>
                </div>
            `;
        });

        grid.innerHTML = html;
        initScrollAnimations(); 

    } catch (error) {
        console.error("Data Error:", error);
        grid.innerHTML = '<p class="error">Could not load vehicles.</p>';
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

// B. Compare Feature Logic (UPDATED)
window.addToCompare = function(carId) {
    let compareList = JSON.parse(localStorage.getItem('compareList')) || [];

    if (compareList.some(id => String(id) === String(carId))) {
        alert("This car is already in your comparison list.");
        return;
    }

    if (compareList.length >= 3) {
        if(confirm("Limit Reached (3 Cars). Go to Compare Page to manage?")) {
            window.location.href = "compare.html";
        }
        return;
    }

    compareList.push(carId);
    localStorage.setItem('compareList', JSON.stringify(compareList));
    
    updateCompareBadge();
    alert("Vehicle added to comparison!");
};

// C. Update Compare UI (UPDATED to show Floating Bar)
function updateCompareBadge() {
    const list = JSON.parse(localStorage.getItem('compareList')) || [];
    
    // 1. Update the static badge icon (if it exists)
    const badge = document.getElementById('compare-badge');
    if(badge) {
        badge.innerText = list.length;
        badge.style.display = list.length > 0 ? 'flex' : 'none';
    }

    // 2. Update the Floating Compare Bar (if it exists in your HTML)
    const compareBar = document.getElementById('compare-bar');
    const compareCountSpan = document.getElementById('compare-count');
    
    if (compareBar && compareCountSpan) {
        compareCountSpan.innerText = list.length;
        
        if (list.length > 0) {
            compareBar.classList.add('active'); // This slides the bar UP
        } else {
            compareBar.classList.remove('active'); // This slides the bar DOWN
        }
    }
}

// D. Helper to clear comparison from UI
window.clearCompare = function() {
    localStorage.removeItem('compareList');
    updateCompareBadge();
}

// Make functions globally available
window.updateCompareBadge = updateCompareBadge;

window.addEventListener('storage', () => {
    updateGlobalCounters();
    updateCompareBadge();
});
import { db, doc, getDoc } from './firebase-config.js';
import { updateCartCount } from './main.js';

let currentCar = null;

/* --- INITIALIZATION --- */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Get ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const carId = urlParams.get('id');

    if (carId) {
        loadCarDetails(carId);
    } else {
        showError("No vehicle selected. Returning to inventory...");
        setTimeout(() => window.location.href = 'inventory.html', 2000);
    }
});

/* --- DATA FETCHING --- */
async function loadCarDetails(id) {
    const injector = document.getElementById('details-injector');
    
    try {
        // 1. Try fetching from Firebase first
        const docRef = doc(db, "vehicles", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            currentCar = { id: docSnap.id, ...docSnap.data() };
            renderPage(currentCar);
            return; // Stop here if found
        } 
        
        console.warn("Vehicle not found in Firebase. Checking local inventory array...");
        
        // 2. FALLBACK 1: Check local storage
        const localInventory = JSON.parse(localStorage.getItem('vehicles')) || [];
        let localCar = localInventory.find(car => car.id == id);
        
        if(localCar) {
            currentCar = localCar;
            renderPage(currentCar);
            return; // Stop here if found
        }

        // 3. FALLBACK 2: Fetch directly from cars.json 
        console.warn("Vehicle not in localStorage. Fetching directly from cars.json...");
        
        // Assuming details.html is in the main folder, it should look for cars.json in the main folder too
        const response = await fetch('./cars.json'); 
        
        if (response.ok) {
            const carsData = await response.json();
            localCar = carsData.find(car => car.id == id);
            
            if (localCar) {
                currentCar = localCar;
                renderPage(currentCar);
                return; // Stop here if found
            }
        }

        // If it makes it all the way here, the ID truly doesn't exist anywhere
        showError("Vehicle not found in database, local storage, or cars.json.");

    } catch (error) {
        console.error("Error loading details:", error);
        showError("Connection failed or data missing. Please try again.");
    }
}

/* --- RENDERING ENGINE --- */
function renderPage(car) {
    const injector = document.getElementById('details-injector');
    
    // 1. Safe Data Formatting
    const price = car.price 
        ? "₹" + Number(car.price).toLocaleString('en-IN') 
        : "Price on Request";
        
    const image = car.image || 'https://placehold.co/800x600?text=AutoPrime';
    
    // Safe fallbacks for data (checks both Firebase naming and JSON naming)
    const displayFuel = car.fuelType || car.fuel || '--';
    const displaySpeed = car.speed || '--';
    const displayEngine = car.engine || '--';
    const displayTrans = car.transmission || '--';
    const displayMileage = car.mileage || '--';
    const displayType = car.type || '--';
    const displaySeating = car.seatingCapacity || '--';
    const displaySafety = car.safetyRating || '--';

    // 2. Build HTML Structure
    injector.innerHTML = `
        <section class="product-container fade-in-up">
            <div class="product-image-area">
                <span class="badge-status">${car.condition || 'New Arrival'}</span>
                <img src="${image}" alt="${car.name}">
            </div>

            <div class="product-info">
                <h1>${car.name}</h1>
                <div class="price">${price}</div>
                
                <p style="font-size: 1.4rem; color: #666; margin-bottom: 2rem;">
                    ${car.description || "Experience the ultimate driving machine. This vehicle combines performance, luxury, and style in one perfect package."}
                </p>

                <div class="key-specs">
                    <div class="spec-box">
                        <i class="fas fa-tachometer-alt" style="color: var(--primary-orange);"></i>
                        <div><h4>Top Speed</h4><p>${displaySpeed}</p></div>
                    </div>
                    <div class="spec-box">
                        <i class="fas fa-horse-head" style="color: var(--primary-orange);"></i>
                        <div><h4>Engine</h4><p>${displayEngine}</p></div>
                    </div>
                    <div class="spec-box">
                        <i class="fas fa-chair" style="color: var(--primary-orange);"></i>
                        <div><h4>Seating</h4><p>${displaySeating}</p></div>
                    </div>
                    <div class="spec-box">
                        <i class="fas fa-shield-alt" style="color: var(--primary-orange);"></i>
                        <div><h4>Safety</h4><p>${displaySafety}</p></div>
                    </div>
                </div>

                <div class="action-group">
                    <button class="btn" onclick="addToCart()">
                        <i class="fas fa-bookmark"></i> Book Now
                    </button>
                    <button class="btn" style="background: var(--secondary);" onclick="contactDealer()">
                        <i class="fas fa-phone"></i> Contact Dealer
                    </button>
                </div>
            </div>
        </section>

        <section class="details-tabs">
            <div class="tab-headers">
                <button class="tab-btn active" onclick="switchTab('overview')">Overview</button>
                <button class="tab-btn" onclick="switchTab('specs')">Specifications</button>
                <button class="tab-btn" onclick="switchTab('features')">Features</button>
            </div>

            <div id="tab-overview" class="tab-content active">
                <h3>Vehicle Overview</h3>
                <p style="font-size:1.6rem; line-height:1.8; color:#555;">
                    The <strong>${car.name}</strong> stands out with its exceptional design and engineering. 
                    Finished in a stunning exterior color, it features a premium interior equipped with state-of-the-art technology.
                    Ideal for city commuting and long highway drives alike.
                </p>
            </div>

            <div id="tab-specs" class="tab-content">
                <h3>Technical Specifications</h3>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem; margin-top: 2rem;">
                    <div class="spec-item"><strong>Engine:</strong> ${displayEngine}</div>
                    <div class="spec-item"><strong>Top Speed:</strong> ${displaySpeed}</div>
                    <div class="spec-item"><strong>Transmission:</strong> ${displayTrans}</div>
                    <div class="spec-item"><strong>Fuel:</strong> ${displayFuel}</div>
                    <div class="spec-item"><strong>Mileage:</strong> ${displayMileage}</div>
                    <div class="spec-item"><strong>Seating:</strong> ${displaySeating}</div>
                    <div class="spec-item"><strong>Type:</strong> ${displayType}</div>
                    <div class="spec-item"><strong>Safety Rating:</strong> ${displaySafety}</div>
                </div>
            </div>

            <div id="tab-features" class="tab-content">
                <h3>Key Features</h3>
                <ul class="features-list" style="margin-top: 2rem;">
                    <li><i class="fas fa-check-circle"></i> Anti-lock Braking System (ABS)</li>
                    <li><i class="fas fa-check-circle"></i> Power Steering</li>
                    <li><i class="fas fa-check-circle"></i> Automatic Climate Control</li>
                    <li><i class="fas fa-check-circle"></i> Touchscreen Infotainment</li>
                    <li><i class="fas fa-check-circle"></i> Alloy Wheels</li>
                    <li><i class="fas fa-check-circle"></i> Parking Sensors & Camera</li>
                    <li><i class="fas fa-check-circle"></i> 6 Airbags</li>
                    <li><i class="fas fa-check-circle"></i> Cruise Control</li>
                </ul>
            </div>
        </section>
    `;

    // Make functions globally available for the onclick handlers
    window.switchTab = switchTab;
    window.addToCart = addToCart;
    window.contactDealer = contactDealer;
}

/* --- INTERACTIVITY --- */

function switchTab(tabName) {
    // 1. Remove active class from all buttons and contents
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

    // 2. Add active class to clicked button
    const buttons = Array.from(document.querySelectorAll('.tab-btn'));
    const targetBtn = buttons.find(b => b.innerText.toLowerCase().includes(tabName.substring(0, 4))); 
    if(targetBtn) targetBtn.classList.add('active');

    // 3. Show content
    document.getElementById(`tab-${tabName}`).classList.add('active');
}

function addToCart() {
    if (!currentCar) return;

    // Grab the existing cart array from storage, or start a new empty one
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check for duplicates (using String() to prevent strictly typed string/number mismatches)
    if (cart.some(item => String(item.id) === String(currentCar.id))) {
        alert("This vehicle is already in your booking list.");
        return;
    }

    cart.push(currentCar);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update Header Badge
    if (typeof updateCartCount === 'function') {
        updateCartCount();
    }
    
    // Success Feedback
    const btn = document.querySelector('.action-group .btn');
    if (btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i class="fas fa-check"></i> Added!`;
        btn.style.background = "#2ecc71"; // Green
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = ""; // Reset
        }, 2000);
    }
}

function contactDealer() {
    window.location.href = `contact.html?interest=${currentCar.name}`;
}

function showError(msg) {
    const injector = document.getElementById('details-injector');
    if(injector) {
        injector.innerHTML = `
            <div style="text-align:center; padding: 10rem 2rem;">
                <i class="fas fa-exclamation-triangle" style="font-size: 4rem; color: #e74c3c;"></i>
                <h2 style="margin-top: 2rem;">${msg}</h2>
                <a href="inventory.html" class="btn" style="margin-top: 2rem;">Back to Inventory</a>
            </div>
        `;
    } else {
        document.body.innerHTML += `<div style="text-align:center; padding: 5rem; color:red;"><h2>${msg}</h2></div>`;
    }
}
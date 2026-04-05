import { db, collection, getDocs } from './firebase-config.js';

/* --- STATE MANAGEMENT --- */
let allVehicles = [];      // Stores all data from Firebase
let currentVehicles = [];  // Stores currently filtered data

/* --- COMPARE LOGIC (ADDED) --- */
// We attach this to 'window' so the HTML button can trigger it from inside a module
window.addToCompare = function(carId) {
    let compareList = JSON.parse(localStorage.getItem("compareList")) || [];
    
    if (compareList.includes(carId)) {
        alert("This vehicle is already in your comparison list.");
        return;
    }

    if (compareList.length >= 3) {
        alert("You can only compare up to 3 vehicles at a time.");
        return;
    }

    compareList.push(carId);
    localStorage.setItem("compareList", JSON.stringify(compareList));
    alert("Vehicle added to comparison!");
    
    // Updates the navbar counter if it exists on the inventory page
    const countBadge = document.getElementById('compare-nav-count');
    if(countBadge) {
        countBadge.innerText = compareList.length;
        countBadge.style.display = compareList.length > 0 ? 'inline-block' : 'none';
    }
};

/* --- INITIALIZATION --- */
document.addEventListener('DOMContentLoaded', () => {
    initInventory();
    setupEventListeners();
});

async function initInventory() {
    const loader = document.getElementById('loader');
    const grid = document.getElementById('inventory-grid');
    
    if (loader) loader.style.display = 'block';

    try {
        console.log("Fetching full inventory from Firebase...");

        // 1. FETCH ALL DATA (No Limit)
        const querySnapshot = await getDocs(collection(db, "vehicles"));
        
        console.log(`Database Success: Loaded ${querySnapshot.size} vehicles.`);

        allVehicles = [];
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            allVehicles.push({
                id: doc.id,
                name: data.name || "Unknown Vehicle",
                // Ensure price is a number for filtering
                price: Number(data.price) || 0,
                type: data.type || "Sedan",
                fuel: data.fuel || "Petrol",
                // Use the direct link, or fallback if missing
                image: data.image || 'https://placehold.co/600x400?text=No+Image',
                transmission: data.transmission || "Manual",
                mileage: data.mileage || "N/A",
                // ADDED TOP SPEED AND ENGINE FOR INVENTORY CARDS
                speed: data.speed || "N/A",
                engine: data.engine || "N/A"
            });
        });

        // 2. Initial Render
        currentVehicles = [...allVehicles];
        updateUI();

    } catch (error) {
        console.error("Error fetching inventory:", error);
        if (grid) grid.innerHTML = `<div style="text-align:center; padding: 2rem; color: red;"><h3>Failed to load data.</h3><p>Check console for details.</p></div>`;
    } finally {
        if (loader) loader.style.display = 'none';
    }
}

/* --- RENDERING LOGIC --- */
function renderGrid(vehicles) {
    const grid = document.getElementById('inventory-grid');
    const countLabel = document.getElementById('vehicle-count');

    if (!grid) return;

    // Update Counter
    if (countLabel) countLabel.innerText = vehicles.length;

    // Empty State
    if (vehicles.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 5rem;">
                <i class="fas fa-search" style="font-size: 4rem; color: #ddd; margin-bottom: 1rem;"></i>
                <h3>No Vehicles Found</h3>
                <p style="color: #666;">Try adjusting your filters.</p>
            </div>
        `;
        return;
    }

    // Generate HTML
    grid.innerHTML = vehicles.map(car => {
        const formattedPrice = car.price > 0 
            ? "₹" + car.price.toLocaleString('en-IN') 
            : "Ask for Price";

        return `
            <div class="box fade-in-up">
                <div class="image">
                    <img src="${car.image}" alt="${car.name}" loading="lazy" onerror="this.src='https://placehold.co/600x400?text=Image+Not+Found'">
                </div>
                <div class="content">
                    <h3>${car.name}</h3>
                    <div class="price">${formattedPrice}</div>
                    
                    <div class="details-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 15px; margin-bottom: 15px; font-size: 1.3rem; color: #666;">
                        <span><i class="fas fa-car" style="color: var(--primary-orange);"></i> ${car.type}</span>
                        <span><i class="fas fa-cog" style="color: var(--primary-orange);"></i> ${car.transmission}</span>
                        <span><i class="fas fa-tachometer-alt" style="color: var(--primary-orange);"></i> ${car.speed}</span>
                        <span><i class="fas fa-horse-head" style="color: var(--primary-orange);"></i> ${car.engine}</span>
                    </div>

                    <div style="display: flex; gap: 10px; margin-top: 15px;">
                        <a href="details.html?id=${car.id}" class="btn" style="flex: 1; text-align: center;">View Details</a>
                        <button onclick="addToCompare('${car.id}')" class="btn" style="flex: 1; background-color: var(--primary-orange); color: white; cursor: pointer;">Compare</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/* --- FILTERING ENGINE --- */
function applyFilters() {
    const searchInput = document.getElementById('search-input')?.value.toLowerCase() || "";
    const priceRange = document.getElementById('price-range');
    const sortValue = document.getElementById('sort-price')?.value || "default";

    // Convert string value to number for accurate comparison
    const priceMax = priceRange ? Number(priceRange.value) : 100000000;

    // Get all checked boxes
    const allChecked = document.querySelectorAll('input[type="checkbox"]:checked');
    
    // Arrays to hold active filters
    const selectedTypes = [];
    const selectedFuels = [];
    const selectedTransmissions = [];

    // Categorize the checked boxes based on their values
    allChecked.forEach(cb => {
        const val = cb.value.toLowerCase();
        
        if(['petrol', 'diesel', 'electric', 'hybrid', 'cng'].includes(val)) {
            selectedFuels.push(val);
        } else if(['manual', 'automatic', 'imt', 'dct', 'cvt'].includes(val)) {
            selectedTransmissions.push(val);
        } else {
            // If it's not fuel or transmission, assume it's a Body Type (SUV, Sedan, etc.)
            selectedTypes.push(val);
        }
    });

    // FILTERING
    currentVehicles = allVehicles.filter(car => {
        const matchesSearch = car.name.toLowerCase().includes(searchInput);
        const matchesPrice = car.price <= priceMax;
        
        // Arrays are empty if nothing is checked (meaning "show all")
        const matchesType = selectedTypes.length === 0 || selectedTypes.includes(car.type.toLowerCase());
        const matchesFuel = selectedFuels.length === 0 || selectedFuels.includes(car.fuel.toLowerCase());
        const matchesTrans = selectedTransmissions.length === 0 || selectedTransmissions.includes(car.transmission.toLowerCase());

        return matchesSearch && matchesPrice && matchesType && matchesFuel && matchesTrans;
    });

    // SORTING
    if (sortValue === 'low-high') {
        currentVehicles.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'high-low') {
        currentVehicles.sort((a, b) => b.price - a.price);
    }

    updateUI();
}

function updateUI() {
    renderGrid(currentVehicles);
}

/* --- EVENT LISTENERS --- */
function setupEventListeners() {
    // Search
    document.getElementById('search-input')?.addEventListener('input', applyFilters);

    // Price Range Display
    const priceRange = document.getElementById('price-range');
    const priceDisplay = document.getElementById('price-value');
    
    if (priceRange && priceDisplay) {
        priceRange.addEventListener('input', (e) => {
            const val = Number(e.target.value);
            // Format to Lakhs/Crores for display
            let displayVal;
            if(val >= 10000000) displayVal = (val / 10000000).toFixed(2) + " Cr";
            else displayVal = (val / 100000).toFixed(0) + " L";
            
            priceDisplay.innerText = "Max: ₹" + displayVal;
            applyFilters();
        });
    }

    // Checkboxes & Sort
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
        cb.addEventListener('change', applyFilters);
    });
    
    document.getElementById('sort-price')?.addEventListener('change', applyFilters);

    // Reset Button
    document.getElementById('reset-filters')?.addEventListener('click', () => {
        const search = document.getElementById('search-input');
        const price = document.getElementById('price-range');
        const priceTxt = document.getElementById('price-value');
        const sort = document.getElementById('sort-price');

        if(search) search.value = '';
        if(price) price.value = 100000000; // Set to very high number
        if(priceTxt) priceTxt.innerText = "Any";
        if(sort) sort.value = 'default';

        document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);

        applyFilters();
    });
}
// js/fluids.js

// Make the function globally available so the HTML buttons can use it
window.buyFluid = function(buttonElement) {
    // 1. Extract the product details from the button's data attributes
    const fluidName = buttonElement.getAttribute('data-name');
    
    // Clean the price just in case there are currency symbols in the HTML attribute
    const rawPrice = buttonElement.getAttribute('data-price') || "0";
    const cleanPrice = Number(rawPrice.replace(/[^0-9.]/g, '')); 
    
    const fluidGrade = buttonElement.getAttribute('data-grade') || 'Standard';
    const fluidType = buttonElement.getAttribute('data-type') || 'Essential';
    const fluidImage = buttonElement.getAttribute('data-image') || 'https://placehold.co/180x120?text=Fluid';

    // 2. Create the item object
    const newItem = {
        id: Date.now(), // Gives it a unique ID based on the exact timestamp
        name: fluidName,
        price: cleanPrice, // Saved strictly as a number
        grade: fluidGrade,
        type: fluidType,
        image: fluidImage
    };

    // 3. Get the existing fluids cart (or an empty array if it doesn't exist)
    let fluids = JSON.parse(localStorage.getItem('myCart')) || [];

    // 4. Add the new item and save it back to local storage
    fluids.push(newItem);
    localStorage.setItem('myCart', JSON.stringify(fluids));

    // 5. Update the Cart Badge in the navigation bar
    const carCart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = carCart.length + fluids.length;
    
    // Update the badge on the current page
    const badge = document.getElementById('cart-count'); 
    if(badge) {
        badge.innerText = totalItems;
        // Optional: Add a little pop animation class if you have one in your CSS
        badge.classList.add('pop');
        setTimeout(() => badge.classList.remove('pop'), 300);
    }

    // 6. Provide a cool visual feedback on the button!
    const originalText = buttonElement.innerHTML;
    buttonElement.innerHTML = `<i class="fas fa-check"></i> Added!`;
    buttonElement.style.backgroundColor = "#2ecc71"; // Success green
    buttonElement.style.color = "white";
    buttonElement.style.transition = "all 0.3s ease";
    
    // Reset the button after 1.5 seconds
    setTimeout(() => {
        buttonElement.innerHTML = originalText;
        buttonElement.style.backgroundColor = ""; 
        buttonElement.style.color = "";
    }, 1500);
};

// Also ensure the badge is correct as soon as the fluids page loads
document.addEventListener('DOMContentLoaded', () => {
    const carCart = JSON.parse(localStorage.getItem('cart')) || [];
    const fluidsCart = JSON.parse(localStorage.getItem('myCart')) || [];
    const totalItems = carCart.length + fluidsCart.length;
    
    const badge = document.getElementById('cart-count');
    if(badge) badge.innerText = totalItems;
});
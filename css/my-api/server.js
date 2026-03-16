const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// This single line is what fixes your CORS error! 
// It allows your HTML file on port 5501 to talk to this API on port 3000.
app.use(cors()); 

// Your API Data
const products = [
    { name: "Mobil 1 0W-40", type: "Engine Oil", price: 2850, grade: "0W-40", fileName: "mobil1.jpg" },
    { name: "Shell Helix Ultra 5W-40", type: "Engine Oil", price: 2400, grade: "5W-40", fileName: "shell_helix.jpg" },
    { name: "Castrol Edge 5W-40", type: "Engine Oil", price: 2600, grade: "5W-40", fileName: "castrol_edge.jpg" }
    // Add the rest of your products here...
];

// Create the API Route (Endpoint)
app.get('/api/lubricants', (req, res) => {
    res.json(products);
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 API is running live at http://localhost:${PORT}/api/lubricants`);
});
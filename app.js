const express = require('express');
const { connectToDatabase } = require('./data/database'); // Ensure you export connectToDatabase in database.js
const routes = require('./routes/routes'); // Import your routes
const cookieParser = require('cookie-parser'); 
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Debug logging
console.log("Initializing application...");

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.set('view engine', 'ejs');
app.use(cookieParser()); 
app.use('/', routes);

// Connect to MongoDB with logging
(async () => {
  console.log("Attempting to connect to the database...");
  try {
    await connectToDatabase();
    console.log("Database connection successful!");
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1); // Exit the app if the database connection fails
  }
})();

// Routes placeholder
app.use('/', routes); // Uncomment and adjust when you add routes

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

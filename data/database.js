const mongoose = require('mongoose');
const Admin = require('../model/admins'); // Adjust the path as needed

// MongoDB connection URI
//const uri = 'mongodb+srv://edltad315:B6F8w9jtAVIf8wEn@cluster0.3cmm3.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';
const uri = 'mongodb://edlawit315:kg0CkRMaZiVCG3xw@tour-shard-00-00.n2sf7.mongodb.net:27017,tour-shard-00-01.n2sf7.mongodb.net:27017,tour-shard-00-02.n2sf7.mongodb.net:27017/?ssl=true&replicaSet=atlas-reunjs-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Tour';


// Connect to MongoDB using Mongoose
async function connectToDatabase() {
  try {
    await mongoose.connect(uri, {
     
    });
    console.log('Connected successfully to MongoDB');
  } catch (error) { 
    console.error('Error connecting to MongoDB:', error.message);
  }
}

async function addAdmin(name, email, password, picture, bio) {
  try {
    // Create a new admin document
    const newAdmin = new Admin({
      name: name,
      email: email,
      password: password,
      picture: picture,
      bio: bio
    });

    // Save the new admin document to the database
    await newAdmin.save();
    console.log('Admin saved successfully');
  } catch (err) {
    console.error('Error saving admin:', err);
    throw err; // Propagate the error
  }
}

module.exports = { connectToDatabase, addAdmin };
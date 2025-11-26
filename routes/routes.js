// Import required modules
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../model/admins'); // Ensure this path is correct
const authenticateToken = require('../middleware/auth'); // Ensure this path is correct
const upload = require('../middleware/upload'); // Adjust path as needed

const TourPackage = require('../models/tourpackage'); // Import the TourPackage model
const User = require('../models/user'); 
// Route to display bookings in basic elements page
router.get('/travel', authenticateToken, async (req, res) => {
    try {
        // Fetch all tour packages and populate associated user details
        const tourPackages = await TourPackage.find()
            .populate('userId', 'firstName lastName email _id') // Populate user details
            .exec();

        // Extract users from tourPackages and send to the view
        const users = tourPackages.map(package => package.userId).filter(user => user); // Extract users from the populated data

        // Render the travel page with the user data
        res.render('pages/forms/travel', { users });
    } catch (error) {
        console.error('Error fetching tour packages:', error);
        res.status(500).send('Server error');
    }
});


router.post('/add-user', async (req, res) => {
    try {
        console.log(req.body);
        const { firstName, lastName, email, password, role } = req.body; // Include role here

        // Check if password is provided
        if (!password) {
            return res.status(400).send('Password is required');
        }

        // Check if role is provided, if not, default to 'visitor'
        if (!role) {
            return res.status(400).send('Role is required');
        }

        // Create and save the new user, including the role
        const newUser = new User({
            firstName,
            lastName,
            email,
            password,
            role // Include role when creating user
        });
        await newUser.save();

        // Redirect back to the travel page
        res.send('<script>alert("User added successfully!"); window.location.href="/travel";</script>');

    } catch (error) {
        console.error('Error adding user:', error);
        res.status(500).send('Server error');
    }
});
//report
router.get('/report', authenticateToken, (req, res) => {
    try {
        // Render the report page without querying any model
        res.render('pages/documentation/report');  // Assuming the report.ejs is in the right folder
    } catch (error) {
        console.error('Error fetching report:', error);
        res.status(500).send('Server error');
    }
});

// Route to delete a user
router.post('/delete-user/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        // Delete the user by ID
        await User.findByIdAndDelete(userId);

        // Redirect back to the travel page
        res.send('<script>alert("User deleted successfully!"); window.location.href="/users";</script>');
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).send('Server error');
    }
});







router.get('/users', authenticateToken, async (req, res) => {
    try {
        // Get the role query parameter (admin or visitor) if it exists
        const { role } = req.query;

        // Fetch all users first
        let users;
        if (role) {
            // Filter users based on the role
            users = await User.find({ role }).exec();
        } else {
            // If no role is specified, fetch all users
            users = await User.find().exec();
        }

        // Render the users page with the filtered (or all) users
        res.render('pages/forms/users', { users, role });
    } catch (error) {
        console.error('Error fetching data:', error);
        res.status(500).send('Server error');
    }
});


router.get('/basic-elements', authenticateToken, async (req, res) => {
    try {
        // Fetch all tour packages and populate associated user details
        const tourPackages = await TourPackage.find()
            .populate('userId', 'firstName lastName email _id') // Populate user details
            .exec();

        // Render the basic elements page with tour package data
        res.render('pages/forms/basic_elements', { tourPackages });
    } catch (error) {
        console.error('Error fetching tour packages:', error);
        res.status(500).send('Server error');
    }
});

router.get('/users', (req, res) => {
    res.render('pages/forms/users');
});

router.get('/travel', (req, res) => {
    res.render('pages/forms/travel');
});

// Display login form
router.get('/', (req, res) => {
    res.render('home'); // Assuming login.ejs is in your views folder
});

// Display registration form
router.get('/register', (req, res) => {
    res.render('register'); // Assuming register.ejs is in your views folder
});

// Handle registration
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // Check if email already exists
        const existingAdmin = await Admin.findOne({ email });
        if (existingAdmin) {
            return res.render('register', { errorMessage: 'Email already exists' });
        }

        // Validate password
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
        if (!passwordRegex.test(password)) {
            return res.render('register', { errorMessage: 'Password must be at least 6 characters long and contain at least one uppercase and one lowercase letter' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new admin
        const newAdmin = new Admin({ name, email, password: hashedPassword });
        await newAdmin.save();
        console.log('Admin registered successfully');

        // Redirect to login
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Error registering admin:', error);
        res.render('register', { errorMessage: 'Server error' });
    }
});

// Display login form
router.get('/login', (req, res) => {
    res.render('login'); // Assuming login.ejs is in your views folder
});

// Handle login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check if admin exists
        const admin = await Admin.findOne({ email });
        console.log('Admin found:', admin); 

        if (!admin) {
            return res.render('login', { errorMessage: 'Admin not found' });
        }

        // Validate password
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.render('login', { errorMessage: 'Invalid password' });
        }

        // Issue JWT
        const payload = { admin: { id: admin.id } };
        const jwtSecret = process.env.JWT_SECRET || "4715aed3c946f7b0a38e6b534a9583628d84e96d10fbc04700770d572af3dce43625dd";
        jwt.sign(payload, jwtSecret, { expiresIn: '1h' }, (err, token) => {
            if (err) throw err;
            res.cookie('token', token, { httpOnly: true });
            res.redirect('/dashboard');
        });
    } catch (error) {
        console.error('Error logging in admin:', error);
        res.render('login', { errorMessage: 'Server error' });
    }
});

// Display dashboard
router.get('/dashboard', authenticateToken, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id).select('-password');
        if (!admin) {
            return res.status(404).send('Admin not found');
        }
        res.render('dashboard', { admin });
    } catch (error) {
        console.error('Error fetching admin:', error);
        res.status(500).send('Server error');
    }
});

// Display profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id).select('-password');
        if (!admin) {
            return res.status(404).send('Admin not found');
        }
        res.render('profile', { admin });
    } catch (error) {
        console.error('Error fetching admin:', error);
        res.status(500).send('Server error');
    }
});

// Handle profile updates
router.post('/profile', authenticateToken, upload.single('picture'), async (req, res) => {
    try {
        const { name, bio } = req.body;
        const picture = req.file ? '/images/' + req.file.filename : null;

        const updatedFields = { name, bio };
        if (picture) updatedFields.picture = picture;

        const admin = await Admin.findByIdAndUpdate(req.admin.id, updatedFields, { new: true });
        if (!admin) {
            return res.status(404).send('Admin not found');
        }

        res.render('profile', { admin, successMessage: 'Profile updated successfully' });
    } catch (error) {
        console.error('Error updating admin profile:', error);
        res.status(500).send('Server error');
    }
});

// Logout
router.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/login');
});

module.exports = router;

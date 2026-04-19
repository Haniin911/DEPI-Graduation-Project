const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Create a new user (Registration)
// Create a new user (Registration)
exports.createUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required.' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'البريد الإلكتروني مستخدم بالفعل.' });
        }

        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('Hashed Password:', hashedPassword); // Debug: Log hashed password

        // Check if the password hash looks correct
        if (hashedPassword.length !== 60) {
            return res.status(500).json({ message: 'Error hashing password.' });
        }

        // Create the user with the hashed password
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword, // Store the hashed password
        });

        // Generate JWT token
        const token = jwt.sign({ id: newUser._id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Return user data and token
        res.status(201).json({
            user: {
                userId: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                createdAt: newUser.createdAt,
            },
            token,
        });

        // Fetch the newly created user from the database
        const createdUser = await User.findById(newUser._id);
        console.log('Stored Hashed Password in DB:', createdUser.password);
        const isMatch = await bcrypt.compare(password, hashedPassword);
        console.log('Password Match Right After Creation:', isMatch);
        if (!isMatch) {
            return res.status(500).json({ message: 'Error comparing passwords right after creation.' });
        }
    } catch (error) {
        console.error('Error during user registration:', error);
        res.status(500).json({ message: 'Internal server error.' });
    }
};


// Login User
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'البريد الإلكتروني وكلمة المرور مطلوبة.' });
        }

        // Find the user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        // Debugging: Check if the plain password is correct
        console.log('Plain Password:', password);
        console.log('Hashed Password from DB:', user.password);
        console.log('Plain Password Length:', password.length);
        console.log('Hashed Password Length:', user.password.length);

        // Strip any potential leading or trailing spaces from the plain password
        const trimmedPassword = password.trim();

        // Compare passwords using bcrypt
        const isMatch = await bcrypt.compare(trimmedPassword, user.password);
        console.log('Password Match:', isMatch);

        if (!isMatch) {
            return res.status(400).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.' });
        }

        // Generate JWT token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        // Return user data and token
        res.json({
            user: {
                userId: user._id, // Use MongoDB _id
                username: user.username,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
            },
            token,
        });
    } catch (error) {
        console.error('Error during user login:', error);
        res.status(500).json({ message: 'Internal server error.' });
    }
};


// Get All Users (Admin Only)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find(); // Fetch all users from the database
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Internal server error.' });
    }
};

// Update a user
exports.updateUser = async (req, res) => {
    const { id } = req.params;
    const updatedData = req.body;
    try {
        const user = await User.findByIdAndUpdate(id, updatedData, { new: true });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

// Delete a user
exports.deleteUser = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.id);
        res.status(204).json({ message: 'User deleted' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get a single user by ID
exports.getUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const authenticatedUser = req.user;
        if (authenticatedUser.userId !== userId && authenticatedUser.role !== 'admin') {
            return res.status(403).json({ message: 'Forbidden: You do not have access to this user.' });
        }

        const user = await User.findById(userId); // Corrected to find by MongoDB _id
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.status(200).json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get current authenticated user
exports.getCurrentUser = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json({
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user' });
    }
};

// Update password for authenticated user
exports.updatePassword = async (req, res) => {
    try {
        const { id } = req.params;
        const { oldPassword, newPassword } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Compare the old password
        const isMatch = await bcrypt.compare(oldPassword, user.password); // Corrected bcrypt comparison
        if (!isMatch) {
            return res.status(400).json({ message: 'Old password is incorrect' });
        }

        // Hash the new password before saving
        user.password = await bcrypt.hash(newPassword, 10); // Ensure new password is hashed
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('Error updating password:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

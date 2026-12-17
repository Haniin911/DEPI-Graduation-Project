require('dotenv').config();
require('dns').setServers(['8.8.8.8', '1.1.1.1']);

const mongoose = require('mongoose');
const User = require('./models/user');

(async () => {
    const [username, email, password] = process.argv.slice(2);
    if (!username || !email || !password) {
        console.log('Usage: node createAdmin.js <username> <email> <password>');
        process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const existing = await User.findOne({ email });
    if (existing) {
        console.log('This email already exists. Use resetAdmin.js instead.');
        process.exit(1);
    }

    // password is hashed by pre('save') in the model
    const admin = await User.create({ username, email, password, role: 'admin' });
    console.log('Admin created:', admin.email, '| role:', admin.role);
    process.exit(0);
})();
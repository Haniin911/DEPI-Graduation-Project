require('dotenv').config();
if (process.env.NODE_ENV !== 'production') {
    require('dns').setServers(['8.8.8.8', '1.1.1.1']);
}
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const userRoutes = require('./routes/userRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const cartRoutes = require('./routes/cartRoutes');
const offerRoutes = require('./routes/offerRoutes');
const notFoundHandler = require('./middlewares/notFoundMiddleware');
const errorHandler = require('./middlewares/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 8080;

// CORS Configuration (يقبل أكتر من origin مفصولين بفاصلة في CLIENT_URL)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const corsOptions = {
    origin: (origin, callback) => {
        // الطلبات من غير origin (Postman, curl, server-to-server) مسموحة
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Public health check (بدون اتصال بالداتابيز، عشان تعرفي إن السيرفر شغال)
app.get('/', (req, res) => res.json({ status: 'ok' }));

// MongoDB Connection (cached for serverless)
let cached = global._mongoose || (global._mongoose = { conn: null, promise: null });

async function connectDB() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not defined');
    }
    if (cached.conn) return cached.conn;
    if (!cached.promise) {
        cached.promise = mongoose
            .connect(process.env.MONGODB_URI, { bufferCommands: false })
            .then((m) => m);
    }
    try {
        cached.conn = await cached.promise;
    } catch (err) {
        cached.promise = null;
        throw err;
    }
    return cached.conn;
}

// اتأكدي إن الاتصال جاهز قبل أي route
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (err) {
        next(err);
    }
});

// Routes
app.use('/api', userRoutes);
app.use('/api', productRoutes);
app.use('/api', categoryRoutes);
app.use('/api', orderRoutes);
app.use('/api', reviewRoutes);
app.use('/api', cartRoutes);
app.use('/api', offerRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// التشغيل المحلي بس
if (require.main === module) {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
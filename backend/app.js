const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const connectDB = require('./config/database');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors({
    origin: [
        "https://amardaatgal.vercel.app",
        "http://localhost:5173"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

app.use(express.json());

// Both serverless entry points load this app without running the local listener.
app.use(async (req, res, next) => {
    if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
        console.error('Missing JWT_SECRET or MONGO_URI');
        return res.status(503).json({ message: 'Service configuration unavailable' });
    }
    try {
        await connectDB();
    } catch (error) {
        console.error('MongoDB connection failed:', error.name, error.code);
        return res.status(503).json({ message: 'Database unavailable' });
    }
    next();
});

app.use(require('./routes/authRoutes'));
app.use(require('./routes/insuranceRoutes'));
app.use(require('./routes/riskAssessmentRoutes'));
app.use(require('./routes/userRoutes'));
app.use(require('./routes/priceOfferRoutes'));
app.use(require('./routes/fileRoutes'));
app.use(require('./routes/additionalServiceRoutes'));
app.use(require('./routes/organizationRoutes'));
app.use(errorHandler);
module.exports = app;

const express = require('express');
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

app.use(require('./routes/authRoutes'));
app.use(require('./routes/insuranceRoutes'));
app.use(require('./routes/riskAssessmentRoutes'));
app.use(require('./routes/userRoutes'));
app.use(require('./routes/priceOfferRoutes'));
app.use(require('./routes/fileRoutes'));
app.use(require('./routes/additionalServiceRoutes'));
app.use(errorHandler);
module.exports = app;

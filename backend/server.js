const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/database');
const startCleanup = require('./jobs/cleanupUsers');

async function startServer() {
    const port = Number(process.env.PORT || 5000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('Invalid PORT');
    }
    if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
        throw new Error('JWT_SECRET and MONGO_URI are required');
    }

    const app = require('./app');
    await connectDB();
    module.exports = app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });

    startCleanup();
}

startServer().catch((error) => {
    console.error('Startup failed:', error.message);
    process.exit(1);
});

const app = require('./app');
const connectDB = require('./config/database');

module.exports = app;

async function startServer() {
    const port = Number(process.env.PORT || 5000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('Invalid PORT');
    }
    if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
        throw new Error('JWT_SECRET and MONGO_URI are required');
    }

    await connectDB();
    app.listen(port, (error) => {
        if (error) {
            console.error('Listen failed:', error.code);
            process.exit(1);
        }
        require('./jobs/cleanupUsers')();
        console.log('Server listening on port', port);
    });
}

if (require.main === module && !process.env.VERCEL) {
    startServer().catch((error) => {
        console.error('Startup failed:', error.message);
        process.exit(1);
    });
}

const mongoose = require('mongoose');

let pending;

module.exports = async function connectDB() {
    if (mongoose.connection.readyState === 1) return;
    // Concurrent requests on a cold instance share one connection attempt.
    if (!pending) {
        pending = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 8000,
        }).finally(() => {
            pending = undefined;
        });
    }
    await pending;
};

const cron = require('node-cron');
const User = require('../models/user');

module.exports = function startCleanup() {
    return cron.schedule('* * * * *', async () => {
        try {
            await User.deleteMany({
                isVerified: false,
                verificationCodeExpires: { $lt: new Date() },
            });
        } catch (error) {
            console.error('User cleanup failed:', error.message);
        }
    });
};

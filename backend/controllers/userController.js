const User = require('../models/user');

async function listUsers(req, res) {
    const users = await User.find().select('email role bitrixId isVerified createdAt updatedAt');
    res.json(users);
}

async function updateUser(req, res) {
    const id = req.params.id;
    const updateData = req.body;
    await User.findByIdAndUpdate(id, updateData, { new: true });
    res.json({ success: true });
}

async function deleteUser(req, res) {
    const id = req.params.id;
    await User.findByIdAndDelete(id);
    res.json({ success: true });
}

module.exports = { listUsers, updateUser, deleteUser };

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { randomInt, randomBytes, createHash } = require('node:crypto');
const User = require('../models/user');
const { sendCode } = require('../services/emailService');

const expiresAt = () => new Date(Date.now() + 5 * 60 * 1000);
const generateCode = () => String(randomInt(100000, 1000000));
const digest = (token) => createHash('sha256').update(token).digest('hex');
const emailOf = ({ body }) => typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
const invalid = (res, message) => res.status(400).json({ success: false, message });
const invalidCode = (res) => invalid(res, 'Код буруу эсвэл хугацаа дууссан байна.');

async function login(req, res) {
    const email = emailOf(req);
    const password = req.body?.password;
    if (!email || typeof password !== 'string' || !password) {
        return invalid(res, 'Имэйл болон нууц үгээ оруулна уу');
    }

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (!user.isVerified) {
        return res.status(401).json({ success: false, message: 'Имэйл хаяг баталгаажуулаагүй байна.' });
    }

    const { _id, role, bitrixId, isVerified } = user;
    const token = jwt.sign({ id: _id, email, role }, process.env.JWT_SECRET, { expiresIn: '5h' });
    res.json({ success: true, user: { _id, email, role, bitrixId, isVerified }, token });
}

async function register(req, res) {
    const email = emailOf(req);
    const password = req.body?.password;
    if (!/^[a-z0-9._%+-]+@amardaatgal\.mn$/.test(email)) {
        return invalid(res, 'Имэйл хаяг зөвхөн ...@amardaatgal.mn байх ёстой');
    }
    if (typeof password !== 'string' || !password) return invalid(res, 'Нууц үгээ оруулна уу');
    if (await User.exists({ email })) return invalid(res, 'Имэйл хаяг аль хэдийн бүртгэгдсэн байна');

    const hash = await bcrypt.hash(password, 10);
    const code = generateCode();
    await sendCode(email, code, 'register');
    await User.create({
        email, password: hash, verificationCode: code,
        isVerified: false, verificationCodeExpires: expiresAt(),
    });
    res.json({ success: true, message: 'Баталгаажуулах код таны имэйл хаяг руу илгээгдсэн.' });
}

async function verifyEmail(req, res) {
    const code = req.body?.code;
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return invalidCode(res);
    const user = await User.findOneAndUpdate({
        email: emailOf(req), isVerified: false,
        verificationCode: code, verificationCodeExpires: { $gt: new Date() },
    }, { isVerified: true, verificationCode: null, verificationCodeExpires: null });
    if (!user) return invalidCode(res);
    res.json({ success: true, message: 'Имэйл амжилттай баталгаажлаа' });
}

async function forgotPassword(req, res) {
    const email = emailOf(req);
    const code = generateCode();
    const user = await User.findOneAndUpdate({ email, isVerified: true }, {
        resetPasswordCode: code, resetPasswordVerified: false,
        resetPasswordCodeExpires: expiresAt(),
    });
    if (user) await sendCode(email, code, 'reset');
    res.json({ success: true, message: 'Бүртгэлтэй хаяг руу сэргээх код илгээгдэнэ.' });
}

async function verifyResetCode(req, res) {
    const code = req.body?.code;
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return invalidCode(res);

    // Replace the email code with a single-use credential for the reset form.
    const resetToken = randomBytes(32).toString('hex');
    const user = await User.findOneAndUpdate({
        email: emailOf(req), isVerified: true, resetPasswordVerified: false,
        resetPasswordCode: code, resetPasswordCodeExpires: { $gt: new Date() },
    }, {
        resetPasswordVerified: true, resetPasswordCode: digest(resetToken),
        resetPasswordCodeExpires: expiresAt(),
    });
    if (!user) return invalidCode(res);
    res.json({ success: true, resetToken, message: 'Нууц үг сэргээх код баталгаажлаа' });
}

async function resetPassword(req, res) {
    const { resetToken, newPassword } = req.body || {};
    if (typeof resetToken !== 'string' || !/^[a-f0-9]{64}$/.test(resetToken)) return invalidCode(res);
    if (typeof newPassword !== 'string' || !newPassword) return invalid(res, 'Нууц үгээ оруулна уу');

    const password = await bcrypt.hash(newPassword, 10);
    const user = await User.findOneAndUpdate({
        email: emailOf(req), isVerified: true, resetPasswordVerified: true,
        resetPasswordCode: digest(resetToken), resetPasswordCodeExpires: { $gt: new Date() },
    }, {
        password, resetPasswordVerified: false,
        resetPasswordCode: null, resetPasswordCodeExpires: null,
    });
    if (!user) return invalidCode(res);
    res.json({ success: true, message: 'Нууц үг амжилттай солигдлоо' });
}

module.exports = { login, register, verifyEmail, forgotPassword, verifyResetCode, resetPassword };

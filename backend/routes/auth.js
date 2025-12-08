const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { ethers } = require('ethers');
const User = require('../models/User');

// Register Email
const generateUID = async () => {
    let uid;
    let exists = true;
    while (exists) {
        uid = Math.floor(100000000 + Math.random() * 900000000).toString(); // VD: 183920485
        exists = await User.findOne({ uid }); // Check trùng
    }
    return uid;
};

// --- ĐĂNG KÝ EMAIL ---
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        const exists = await User.findOne({ email });
        if (exists) return res.status(400).json({ error: "Email đã tồn tại" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const uid = await generateUID(); // Tạo UID mới

        await User.create({
            email,
            password: hashedPassword,
            username: email.split('@')[0],
            uid: uid // Lưu UID
        });
        res.json({ message: "Success" });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- ĐĂNG NHẬP (Thêm logic tạo UID cho user cũ chưa có) ---
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        let user = await User.findOne({ email });
        
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ error: "Sai tài khoản hoặc mật khẩu" });
        }

        // Nếu user cũ chưa có UID thì tạo luôn
        if (!user.uid) {
            user.uid = await generateUID();
            await user.save();
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ token, user });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- ĐĂNG NHẬP VÍ (Cũng thêm UID) ---
router.post('/wallet-login', async (req, res) => {
    try {
        const { address, signature } = req.body;
        const recovered = ethers.verifyMessage("Xác thực phiên giao dịch ByAPT CEX: " + address, signature);
        if (recovered.toLowerCase() !== address.toLowerCase()) return res.status(401).json({ error: "Chữ ký sai" });

        let user = await User.findOne({ address: address.toLowerCase() });
        if (!user) {
            const uid = await generateUID();
            user = await User.create({
                address: address.toLowerCase(),
                username: address.slice(0,6)+'...',
                level: 'Web3 User',
                uid: uid
            });
        } else if (!user.uid) {
            user.uid = await generateUID();
            await user.save();
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ token, user });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
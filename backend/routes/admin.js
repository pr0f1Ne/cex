const express = require('express');
const router = express.Router();
const User = require('../models/User');

// API: Set số dư cho bất kỳ user nào (Dựa theo Email)
// POST: http://localhost:5000/api/admin/set-balance
router.post('/set-balance', async (req, res) => {
    try {
        const { email, usdt, apt, btc, eth, sol } = req.body;

        // 1. Tìm User
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ error: "Không tìm thấy user với email này" });
        }

        // 2. Cập nhật ví (Chỉ cập nhật những coin được gửi lên)
        if (usdt !== undefined) user.wallet.usdt = usdt;
        if (apt !== undefined) user.wallet.apt = apt;
        if (btc !== undefined) user.wallet.btc = btc;
        if (eth !== undefined) user.wallet.eth = eth;
        if (sol !== undefined) user.wallet.sol = sol;

        // 3. Lưu vào DB
        await user.save();

        res.json({ 
            message: "Đã cập nhật số dư thành công", 
            username: user.username,
            newWallet: user.wallet 
        });

    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;
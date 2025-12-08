const router = require('express').Router();
const verify = require('../middleware/auth');
const User = require('../models/User');
const CampaignState = require('../models/CampaignState');

// --- HÀM TẠO UID (Copy từ auth.js sang đây để dùng) ---
const generateUID = async () => {
    let uid;
    let exists = true;
    while (exists) {
        uid = Math.floor(100000000 + Math.random() * 900000000).toString();
        exists = await User.findOne({ uid });
    }
    return uid;
};

// --- API LẤY PROFILE (SỬA ĐỂ TỰ BÙ UID) ---
router.get('/profile', verify, async (req, res) => {
    try {
        let user = await User.findById(req.user.id);
        
        if (!user) return res.status(404).json({ error: "User not found" });

        // === LOGIC MỚI: TỰ ĐỘNG TẠO UID NẾU CHƯA CÓ ===
        if (!user.uid) {
            user.uid = await generateUID();
            await user.save();
            console.log(`♻️ Đã tự động tạo UID cho user ${user.username}: ${user.uid}`);
        }
        // ===============================================

        // Init Campaign nếu chưa có
        let camp = await CampaignState.findOne();
        if(!camp) camp = await CampaignState.create({}); 
        
        res.json({ user, campaignSlots: camp.remainingSlots });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// ... (Phần update profile giữ nguyên) ...
router.put('/update', verify, async (req, res) => {
    // ... code cũ ...
    try {
        const { fullName, phone, newPassword } = req.body;
        let updateData = { fullName, phone };
        if(newPassword) {
            const bcrypt = require('bcryptjs');
            updateData.password = await bcrypt.hash(newPassword, 10);
        }
        const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true });
        res.json({ user });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
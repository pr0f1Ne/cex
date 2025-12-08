// backend/routes.js
const express = require('express');
const router = express.Router();
const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const CampaignState = require('./models/CampaignState');

// 1. API ĐĂNG NHẬP (Verify Signature)
router.post('/auth/login', async (req, res) => {
    const { address, signature } = req.body;

    try {
        // Verify chữ ký để đảm bảo đúng chủ ví
        const message = "Xác thực phiên giao dịch ByAPT CEX: " + address;
        const recoveredAddress = ethers.verifyMessage(message, signature);

        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
            return res.status(401).json({ error: "Chữ ký không hợp lệ" });
        }

        // Tìm hoặc tạo user mới
        let user = await User.findOne({ address: address.toLowerCase() });
        if (!user) {
            user = await User.create({ address: address.toLowerCase() });
        }

        // Tạo Token đăng nhập (JWT)
        const token = jwt.sign({ id: user._id, address: user.address }, process.env.JWT_SECRET);

        res.json({ 
            token, 
            user: { address: user.address, wallet: user.wallet, campaign: user.campaign } 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 2. API LẤY THÔNG TIN USER (Sync dữ liệu)
router.get('/user/profile', async (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    if(!token) return res.status(401).json({error: "No token"});

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);
        
        // Lấy thông tin slot còn lại
        let camp = await CampaignState.findOne();
        if(!camp) camp = await CampaignState.create({});

        res.json({ 
            user, 
            campaignSlots: camp.remainingSlots 
        });
    } catch (e) {
        res.status(401).json({ error: "Invalid token" });
    }
});

// 3. API NHẬN THƯỞNG CAMPAIGN (Xử lý trừ slot an toàn)
router.post('/campaign/claim', async (req, res) => {
    const token = req.headers.authorization?.split(" ")[1];
    if(!token) return res.status(401).json({error: "No token"});

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (user.campaign.hasRewarded) {
            return res.status(400).json({ error: "Bạn đã nhận thưởng rồi!" });
        }

        // Dùng transaction hoặc atomic update để trừ slot (tránh race condition)
        const campaignState = await CampaignState.findOneAndUpdate(
            { remainingSlots: { $gt: 0 } }, // Điều kiện: còn slot (>0)
            { $inc: { remainingSlots: -1 } }, // Hành động: trừ 1
            { new: true }
        );

        if (!campaignState) {
            return res.status(400).json({ error: "Rất tiếc, đã hết slot!" });
        }

        // Cộng tiền cho user
        const rewardAmount = Math.floor(Math.random() * 11) + 5;
        user.wallet.usdt += rewardAmount;
        user.campaign.hasRewarded = true;
        await user.save();

        res.json({ 
            success: true, 
            reward: rewardAmount, 
            newWallet: user.wallet,
            remainingSlots: campaignState.remainingSlots
        });

    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

module.exports = router;
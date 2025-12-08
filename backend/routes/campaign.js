const router = require('express').Router();
const verify = require('../middleware/auth');
const User = require('../models/User');
const CampaignState = require('../models/CampaignState');

router.post('/claim', verify, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (user.campaign.hasRewarded) return res.status(400).json({ error: "Đã nhận thưởng rồi" });
        if (user.campaign.volume < 2000) return res.status(400).json({ error: "Chưa đủ Volume" });

        // Trừ slot an toàn
        const camp = await CampaignState.findOneAndUpdate(
            { remainingSlots: { $gt: 0 } },
            { $inc: { remainingSlots: -1 } },
            { new: true }
        );

        if (!camp) return res.status(400).json({ error: "Hết slot nhận thưởng!" });

        const reward = 10; // 10 USDT
        user.wallet.usdt += reward;
        user.campaign.hasRewarded = true;
        await user.save();

        res.json({ wallet: user.wallet, reward, remainingSlots: camp.remainingSlots });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
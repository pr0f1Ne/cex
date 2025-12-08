const router = require('express').Router();
const verify = require('../middleware/auth');
const User = require('../models/User');
const Order = require('../models/Order');

// --- 1. LẤY LỆNH MỞ (PENDING) ---
router.get('/open-orders', verify, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id, status: 'Open' }).sort({ time: -1 });
        res.json(orders);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- 2. LẤY LỊCH SỬ (FILLED/CANCELLED) ---
router.get('/history', verify, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id, status: { $ne: 'Open' } }).sort({ time: -1 }).limit(50);
        res.json(orders);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- 3. HỦY LỆNH TREO ---
router.post('/cancel', verify, async (req, res) => {
    try {
        const { orderId } = req.body;
        const order = await Order.findById(orderId);
        if(!order || order.status !== 'Open') return res.status(400).json({error: "Lệnh không thể hủy"});

        const user = await User.findById(req.user.id);
        
        // Hoàn tiền lại ví
        if(order.side === 'buy') {
            user.wallet.usdt += order.total;
        } else {
            const sym = order.pair.split('/')[0].toLowerCase();
            user.wallet[sym] = (user.wallet[sym]||0) + order.amount;
        }
        
        order.status = 'Cancelled';
        await order.save();
        await user.save();

        // Trả về data mới để frontend cập nhật ngay
        const openOrders = await Order.find({ userId: req.user.id, status: 'Open' }).sort({ time: -1 });
        const tradeHistory = await Order.find({ userId: req.user.id, status: { $ne: 'Open' } }).sort({ time: -1 }).limit(50);
        
        res.json({ wallet: user.wallet, openOrders, tradeHistory });

    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- 4. ĐẶT LỆNH (MATCHING ENGINE) ---
router.post('/order', verify, async (req, res) => {
    try {
        const { symbol, side, type, price, amount, marketPrice } = req.body;
        const user = await User.findById(req.user.id);
        const total = price * amount;
        
        // A. Trừ tiền (Lock Funds)
        if (side === 'buy') {
            if (user.wallet.usdt < total) return res.status(400).json({ error: "Không đủ USDT" });
            user.wallet.usdt -= total;
        } else {
            const key = symbol.toLowerCase();
            if ((user.wallet[key] || 0) < amount) return res.status(400).json({ error: `Không đủ ${symbol}` });
            user.wallet[key] -= amount;
        }

        // B. Logic Khớp Lệnh
        let status = 'Open'; 
        let fillPrice = price;

        if (type === 'market') {
            status = 'Filled';
            fillPrice = marketPrice;
        } else {
            // Limit Order Logic
            if (side === 'buy' && price >= marketPrice) {
                status = 'Filled'; // Mua giá cao hơn thị trường -> Khớp ngay
                fillPrice = marketPrice;
            }
            else if (side === 'sell' && price <= marketPrice) {
                status = 'Filled'; // Bán giá thấp hơn thị trường -> Khớp ngay
                fillPrice = marketPrice;
            }
        }

        // C. Xử lý khi Khớp
        if (status === 'Filled') {
            if (side === 'buy') {
                const key = symbol.toLowerCase();
                user.wallet[key] = (user.wallet[key] || 0) + amount;
                
                // Hoàn tiền thừa nếu khớp giá tốt hơn (cho Limit Buy)
                if (type === 'limit' && fillPrice < price) {
                    const refund = (price - fillPrice) * amount;
                    user.wallet.usdt += refund;
                }
            } else {
                user.wallet.usdt += (amount * fillPrice);
            }
            // Cộng Volume Campaign
            if(symbol === 'APT') user.campaign.volume += (amount * fillPrice);
        }

        await user.save();

        // D. Lưu Order
        await Order.create({
            userId: user._id,
            pair: `${symbol}/USDT`,
            side, type, price, amount, 
            total: (status === 'Filled' ? amount * fillPrice : total),
            status,
            time: new Date()
        });

        const openOrders = await Order.find({ userId: user._id, status: 'Open' }).sort({ time: -1 });
        const tradeHistory = await Order.find({ userId: user._id, status: { $ne: 'Open' } }).sort({ time: -1 }).limit(20);

        res.json({ 
            message: status === 'Filled' ? "Khớp lệnh thành công!" : "Lệnh đang chờ khớp",
            wallet: user.wallet,
            openOrders,
            tradeHistory,
            campaignVolume: user.campaign.volume
        });

    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- 5. TRIGGER CHECK KHỚP LỆNH (POLLING TỪ CLIENT) ---
router.post('/check-orders', verify, async (req, res) => {
    try {
        const { symbol, currentPrice } = req.body;
        // Tìm các lệnh đang treo của user này
        const pendingOrders = await Order.find({ userId: req.user.id, status: 'Open', pair: `${symbol}/USDT` });
        
        let hasUpdate = false;
        const user = await User.findById(req.user.id);

        for (let order of pendingOrders) {
            let isFilled = false;
            // Logic khớp lệnh chờ
            if (order.side === 'buy' && currentPrice <= order.price) isFilled = true;
            else if (order.side === 'sell' && currentPrice >= order.price) isFilled = true;

            if (isFilled) {
                hasUpdate = true;
                order.status = 'Filled';
                
                // Cộng tiền (Tiền đã trừ lúc đặt lệnh rồi)
                if (order.side === 'buy') {
                    const key = symbol.toLowerCase();
                    user.wallet[key] = (user.wallet[key] || 0) + order.amount;
                } else {
                    user.wallet.usdt += order.total;
                }
                
                if (symbol === 'APT') user.campaign.volume += order.total;
                await order.save();
            }
        }

        if (hasUpdate) await user.save();

        // Chỉ trả về data nếu có thay đổi để frontend update
        if (hasUpdate) {
            const openOrders = await Order.find({ userId: user._id, status: 'Open' }).sort({ time: -1 });
            const tradeHistory = await Order.find({ userId: user._id, status: { $ne: 'Open' } }).sort({ time: -1 }).limit(20);
            res.json({ wallet: user.wallet, openOrders, tradeHistory });
        } else {
            res.json({ noUpdate: true });
        }

    } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/swap', verify, async (req, res) => {
    try {
        const { fromToken, toToken, amountIn, currentRate } = req.body;
        const user = await User.findById(req.user.id);
        const fromKey = fromToken.toLowerCase();
        const toKey = toToken.toLowerCase();

        if ((user.wallet[fromKey] || 0) < amountIn) {
            return res.status(400).json({ error: `Số dư ${fromToken} không đủ` });
        }

        // Tỷ lệ (Rate) được Frontend gửi lên là: PriceFrom / PriceTo
        // Ví dụ: APT ($10) -> USDT ($1) => Rate = 10
        // Input: 1 APT => Output = 1 * 10 = 10 USDT
        
        const rate = currentRate || 1; 
        
        // --- FIX LỖI Ở ĐÂY (Sửa / thành *) ---
        const amountOut = amountIn * rate; 
        // --------------------------------------

        // Trừ ví nguồn, cộng ví đích
        user.wallet[fromKey] -= amountIn;
        user.wallet[toKey] = (user.wallet[toKey] || 0) + amountOut;
        
        // Cộng volume nếu có APT
        if(fromToken === 'APT' || toToken === 'APT') {
            const volInUsdt = fromToken === 'USDT' ? amountIn : (toToken === 'USDT' ? amountOut : 0);
            user.campaign.volume += volInUsdt;
        }

        await user.save();
        
        res.json({ 
            success: true, 
            wallet: user.wallet, 
            amountOut: amountOut,
            campaignVolume: user.campaign.volume 
        });

    } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
const router = require('express').Router();
const verify = require('../middleware/auth');
const User = require('../models/User');

// Hàm kiểm tra định dạng địa chỉ theo mạng lưới
const checkNetworkCompatibility = (network, address) => {
    // 1. Ethereum (ERC20) & BSC (BEP20): Bắt đầu bằng 0x, độ dài 42 ký tự
    if (['ERC20', 'BEP20'].includes(network)) {
        return address.startsWith('0x') && address.length === 42;
    }
    
    // 2. Tron (TRC20): Bắt đầu bằng T, độ dài 34 ký tự
    if (network === 'TRC20') {
        return address.startsWith('T') && address.length === 34;
    }

    // 3. Aptos: Bắt đầu bằng 0x, độ dài dài hơn (thường 66 ký tự hoặc ngắn hơn nếu bỏ số 0 đầu)
    if (network === 'APTOS') {
        return address.startsWith('0x') && address.length > 50;
    }

    // 4. Solana: Không có 0x, độ dài khoảng 44 ký tự (Base58)
    if (network === 'SOLANA') {
        return !address.startsWith('0x') && address.length >= 32 && address.length <= 44;
    }

    // 5. Bitcoin: Bắt đầu bằng 1, 3, hoặc bc1
    if (network === 'BTC') {
        return address.startsWith('1') || address.startsWith('3') || address.startsWith('bc1');
    }

    return false; // Mạng không xác định
};

// --- API NẠP TIỀN (DEMO) ---
// (Giữ nguyên như cũ)
router.post('/deposit', verify, async (req, res) => {
    try {
        const { asset, amount } = req.body;
        const user = await User.findById(req.user.id);
        const key = asset.toLowerCase();
        
        user.wallet[key] = (user.wallet[key] || 0) + parseFloat(amount);
        await user.save();
        
        res.json({ wallet: user.wallet });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// --- API RÚT TIỀN / CHUYỂN KHOẢN ---
router.post('/withdraw', verify, async (req, res) => {
    try {
        // address ở đây có thể là Địa chỉ Ví hoặc UID
        const { asset, amount, address, network } = req.body;
        const sender = await User.findById(req.user.id);
        const tokenKey = asset.toLowerCase();
        const withdrawAmt = parseFloat(amount);

        if ((sender.wallet[tokenKey] || 0) < withdrawAmt) {
            return res.status(400).json({ error: "Số dư không đủ" });
        }

        // Kiểm tra xem input là UID hay Địa chỉ ví
        // UID là chuỗi số 9 chữ số
        const isUID = /^\d{9}$/.test(address); 

        // 1. TRỪ TIỀN NGƯỜI GỬI TRƯỚC
        sender.wallet[tokenKey] -= withdrawAmt;
        await sender.save();

        if (isUID) {
            // --- CHUYỂN NỘI BỘ QUA UID ---
            const receiver = await User.findOne({ uid: address });
            
            if (receiver) {
                // Không cần check mạng lưới, chuyển thẳng luôn
                receiver.wallet[tokenKey] = (receiver.wallet[tokenKey] || 0) + withdrawAmt;
                await receiver.save();
                console.log(`✅ Chuyển nội bộ UID: ${withdrawAmt} ${asset} từ ${sender.uid} -> ${receiver.uid}`);
                res.json({ success: true, wallet: sender.wallet, message: "Chuyển nội bộ thành công!" });
            } else {
                // UID không tồn tại -> Hoàn tiền lại (hoặc báo lỗi trước khi trừ)
                // Ở đây demo nên ta hoàn tiền
                sender.wallet[tokenKey] += withdrawAmt;
                await sender.save();
                return res.status(400).json({ error: "UID người nhận không tồn tại" });
            }

        } else {
            // --- RÚT RA NGOÀI (Logic cũ) ---
            // (Giữ nguyên logic kiểm tra mạng lưới nếu muốn, hoặc cho qua giả lập)
            console.log(`📤 Rút ra ngoài: ${withdrawAmt} ${asset} tới ${address} (${network})`);
            res.json({ success: true, wallet: sender.wallet, message: "Rút tiền thành công!" });
        }

    } catch (e) { 
        console.error(e);
        res.status(500).json({ error: e.message }); 
    }
});

module.exports = router;
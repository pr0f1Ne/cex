import React, { useState, useMemo } from 'react';
import { ChevronDown, ArrowDown, Settings, RefreshCw } from 'lucide-react';
import { SWAP_TOKENS, API_URL } from '../constants'; // Import API_URL

const playChaChing = () => {
    try { const audio = new Audio('/audio/cha-ching.mp3'); audio.volume = 0.6; audio.play().catch(e=>{}); } catch (e) {}
};

const Swap = ({ token, user, wallet, setWallet, currentPrice, setVolume, handleConnectWallet }) => {
    const [swapFromToken, setSwapFromToken] = useState('USDT');
    const [swapToToken, setSwapToToken] = useState('APT');
    const [swapAmountIn, setSwapAmountIn] = useState('');
    const [isSwapFromMenuOpen, setIsSwapFromMenuOpen] = useState(false);
    const [isSwapToMenuOpen, setIsSwapToMenuOpen] = useState(false);
    const [isSwapping, setIsSwapping] = useState(false);

    // Mock Rate Logic (Frontend tính tạm để hiển thị, Backend sẽ tính lại chính xác)
    const getMockPrice = (symbol) => {
        if (symbol === 'USDT') return 1;
        if (symbol === 'APT') return currentPrice || 2.05;
        if (symbol === 'BTC') return 92000;
        if (symbol === 'ETH') return 3200; 
        if (symbol === 'SOL') return 180;
        return 0;
    };

    const swapRate = useMemo(() => {
        const priceFrom = getMockPrice(swapFromToken);
        const priceTo = getMockPrice(swapToToken);
        if (!priceTo) return 0;
        return priceFrom / priceTo;
    }, [swapFromToken, swapToToken, currentPrice]);

    const swapEstimatedOut = useMemo(() => {
        if (!swapAmountIn || !swapRate) return 0;
        return (parseFloat(swapAmountIn) * swapRate).toFixed(6);
    }, [swapAmountIn, swapRate]);

    // --- GỌI API SWAP ---
    const handleSwap = async () => {
        if(!user) return alert("Vui lòng đăng nhập!");
        const amountIn = parseFloat(swapAmountIn);
        if (!amountIn || amountIn <= 0) return alert("Vui lòng nhập số lượng!");

        setIsSwapping(true);
        
        try {
            const res = await fetch(`${API_URL}/trade/swap`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Gửi Token JWT
                },
                body: JSON.stringify({
                    fromToken: swapFromToken,
                    toToken: swapToToken,
                    amountIn: amountIn
                })
            });

            const data = await res.json();

            if (res.ok) {
                setWallet(data.wallet); // Cập nhật ví từ Server trả về
                if (data.campaignVolume) setVolume(data.campaignVolume); // Cập nhật volume nếu có
                
                playChaChing();
                alert(`✅ Swap thành công!\nĐổi ${amountIn} ${swapFromToken} lấy ${data.amountOut || swapEstimatedOut} ${swapToToken}`);
                setSwapAmountIn('');
            } else {
                alert(data.error || "Giao dịch thất bại");
            }
        } catch (e) {
            console.error(e);
            alert("Lỗi kết nối Server");
        } finally {
            setIsSwapping(false);
        }
    };

    const handleSwitchTokens = () => {
        const temp = swapFromToken;
        setSwapFromToken(swapToToken);
        setSwapToToken(temp);
        setSwapAmountIn('');
    };

    return (
        <div className="flex-1 flex items-center justify-center bg-[#09090b] relative p-4" onClick={() => { setIsSwapFromMenuOpen(false); setIsSwapToMenuOpen(false); }}>
            <div className="w-full max-w-[480px] bg-[#1e2329] p-2 rounded-[24px] border border-zinc-800 shadow-2xl relative z-10" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-4 mb-2">
                    <h2 className="text-2xl font-bold text-white">Chuyển đổi</h2>
                    <div className="flex items-center gap-2">
                        <span className="bg-[#84cc16] text-white text-xs font-bold px-2 py-1 rounded">Miễn phí</span>
                        <button className="p-2 hover:bg-zinc-800 rounded-lg"><Settings className="w-4 h-4 text-zinc-400" /></button>
                    </div>
                </div>

                <div className="flex flex-col gap-1 p-1">
                    {/* FROM BOX */}
                    <div className="bg-[#0b0e11] rounded-[20px] p-4 relative hover:ring-1 hover:ring-zinc-700 transition-all">
                        <div className="flex justify-between text-zinc-400 text-sm mb-2">
                            <span>Trả</span>
                            <span className="flex gap-1">Khả dụng: <span className="text-white font-medium">{parseFloat(wallet[swapFromToken.toLowerCase()] || 0).toLocaleString()}</span></span>
                        </div>
                        <div className="flex items-center gap-4">
                            <input type="number" value={swapAmountIn} onChange={(e) => setSwapAmountIn(e.target.value)} className="bg-transparent text-3xl md:text-4xl font-bold text-white w-full outline-none placeholder-zinc-700" placeholder="0" />
                            <div className="flex flex-col items-end gap-1 relative">
                                <div onClick={() => { setIsSwapFromMenuOpen(!isSwapFromMenuOpen); setIsSwapToMenuOpen(false); }} className="flex items-center gap-2 bg-[#2b3139] hover:bg-[#383f49] px-3 py-1.5 rounded-full cursor-pointer">
                                    <span className="font-bold text-white text-lg">{swapFromToken}</span><ChevronDown className="w-4 h-4 text-zinc-400"/>
                                </div>
                                {isSwapFromMenuOpen && (<div className="absolute top-full right-0 mt-2 w-40 bg-[#2b3139] rounded-xl shadow-xl border border-zinc-700 z-50">{SWAP_TOKENS.filter(t => t !== swapToToken).map(token => (<div key={token} onClick={() => { setSwapFromToken(token); setIsSwapFromMenuOpen(false); }} className="px-4 py-2 hover:bg-[#383f49] cursor-pointer text-white font-bold">{token}</div>))}</div>)}
                                <button onClick={() => setSwapAmountIn(wallet[swapFromToken.toLowerCase()] || 0)} className="text-xs font-bold text-blue-500 uppercase">Max</button>
                            </div>
                        </div>
                    </div>

                    {/* SWITCH ICON */}
                    <div className="relative h-2 z-10 flex justify-center items-center">
                        <div className="absolute bg-[#1e2329] p-1.5 rounded-full cursor-pointer hover:bg-zinc-700 border-4 border-[#1e2329] transition-all hover:rotate-180" onClick={handleSwitchTokens}><ArrowDown className="w-5 h-5 text-white"/></div>
                    </div>

                    {/* TO BOX */}
                    <div className="bg-[#0b0e11] rounded-[20px] p-4 relative hover:ring-1 hover:ring-zinc-700 transition-all">
                        <div className="flex justify-between text-zinc-400 text-sm mb-2"><span>Nhận</span><span>Khả dụng: {parseFloat(wallet[swapToToken.toLowerCase()] || 0).toLocaleString()}</span></div>
                        <div className="flex items-center gap-4">
                            <input type="text" value={swapEstimatedOut} readOnly className="bg-transparent text-3xl md:text-4xl font-bold text-zinc-300 w-full outline-none placeholder-zinc-700" placeholder="0" />
                            <div className="flex items-center gap-2 relative">
                                <div onClick={() => { setIsSwapToMenuOpen(!isSwapToMenuOpen); setIsSwapFromMenuOpen(false); }} className="flex items-center gap-2 bg-[#2b3139] hover:bg-[#383f49] px-3 py-1.5 rounded-full cursor-pointer">
                                    <span className="font-bold text-white text-lg">{swapToToken}</span><ChevronDown className="w-4 h-4 text-zinc-400"/>
                                </div>
                                {isSwapToMenuOpen && (<div className="absolute top-full right-0 mt-2 w-40 bg-[#2b3139] rounded-xl shadow-xl border border-zinc-700 z-50">{SWAP_TOKENS.filter(t => t !== swapFromToken).map(token => (<div key={token} onClick={() => { setSwapToToken(token); setIsSwapToMenuOpen(false); }} className="px-4 py-2 hover:bg-[#383f49] cursor-pointer text-white font-bold">{token}</div>))}</div>)}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4 py-4">
                    <div className="flex justify-between items-center text-sm text-zinc-400 mb-6 bg-zinc-900/50 p-3 rounded-lg"><span>Tỷ giá</span><span className="text-white font-mono">1 {swapFromToken} ≈ {swapRate.toFixed(6)} {swapToToken}</span></div>
                    {user ? (
                        <button onClick={handleSwap} disabled={!swapAmountIn || isSwapping} className={`w-full py-4 rounded-full font-bold text-lg flex items-center justify-center gap-2 ${swapAmountIn && !isSwapping ? 'bg-white text-black hover:bg-zinc-200' : 'bg-[#2b3139] text-zinc-500 cursor-not-allowed'}`}>
                            {isSwapping ? <><RefreshCw className="w-5 h-5 animate-spin" /> Đang xử lý...</> : (swapAmountIn ? `Chuyển đổi ${swapFromToken}` : 'Nhập số lượng')}
                        </button>
                    ) : (
                        <button onClick={handleConnectWallet} className="w-full py-4 bg-white text-black hover:bg-zinc-200 font-bold rounded-full text-lg shadow-lg">Đăng nhập ngay</button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Swap;
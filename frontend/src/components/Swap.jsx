import React, { useState, useMemo } from 'react';
import { ChevronDown, ArrowDown, Settings, RefreshCw } from 'lucide-react';
import { SWAP_TOKENS } from '../constants';

// --- HÀM PHÁT ÂM THANH ---
const playChaChing = () => {
    try {
        const audio = new Audio('/audio/c.mp3'); 
        audio.volume = 0.6;
        audio.play().catch(err => console.error("Không thể phát âm thanh:", err));
    } catch (e) {
        console.error("Lỗi tạo Audio object:", e);
    }
};

const Swap = ({ user, handleLogin, wallet, setWallet, currentPrice, setVolume }) => {
    const [swapFromToken, setSwapFromToken] = useState('USDT');
    const [swapToToken, setSwapToToken] = useState('APT');
    const [swapAmountIn, setSwapAmountIn] = useState('');
    const [isSwapFromMenuOpen, setIsSwapFromMenuOpen] = useState(false);
    const [isSwapToMenuOpen, setIsSwapToMenuOpen] = useState(false);
    const [isSwapping, setIsSwapping] = useState(false);

    // Mock Rate Logic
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

    const handleSwap = async () => {
        if(!user) return alert("Vui lòng đăng nhập!");
        const amountIn = parseFloat(swapAmountIn);
        const amountOut = parseFloat(swapEstimatedOut);
        if (!amountIn || amountIn <= 0) return alert("Vui lòng nhập số lượng!");

        const fromKey = swapFromToken.toLowerCase();
        const toKey = swapToToken.toLowerCase();
        
        if (amountIn > (wallet[fromKey] || 0)) return alert(`Số dư ${swapFromToken} không đủ!`);

        setIsSwapping(true);
        
        // Simulate swap delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setWallet(prev => ({ 
            ...prev, 
            [fromKey]: (prev[fromKey] || 0) - amountIn, 
            [toKey]: (prev[toKey] || 0) + amountOut 
        }));

        // FIX: CHỈ TÍNH VOLUME CHO CÁC CẶP CÓ APT HOẶC USDT LIÊN QUAN ĐẾN APT
        const volumeInUSDT = swapFromToken === 'USDT' ? amountIn : (swapToToken === 'USDT' ? amountOut : amountIn * getMockPrice(swapFromToken));
        
        // CHỈ CỘNG VOLUME NẾU GIAO DỊCH LIÊN QUAN ĐẾN APT/USDT
        if ((swapFromToken === 'APT' && swapToToken === 'USDT') || 
            (swapFromToken === 'USDT' && swapToToken === 'APT')) {
            setVolume(prev => prev + volumeInUSDT);
        }
        
        playChaChing();
        setSwapAmountIn('');
        setIsSwapping(false);
        
        alert(`✅ Swap thành công! ${amountIn} ${swapFromToken} → ${amountOut} ${swapToToken}`);
    };

    const handleSwitchTokens = () => {
        const temp = swapFromToken;
        setSwapFromToken(swapToToken);
        setSwapToToken(temp);
        setSwapAmountIn('');
    };

    return (
        <div className="flex-1 flex items-center justify-center bg-[#09090b] relative" onClick={() => { setIsSwapFromMenuOpen(false); setIsSwapToMenuOpen(false); }}>
            <div className="w-[480px] bg-[#1e2329] p-2 rounded-[24px] border border-zinc-800 shadow-2xl relative z-10" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between px-4 py-4 mb-2">
                    <h2 className="text-2xl font-bold text-white">Chuyển đổi</h2>
                    <div className="flex items-center gap-2">
                        <span className="bg-[#84cc16] text-white text-xs font-bold px-2 py-1 rounded">Không mất phí</span>
                        <button className="p-2 hover:bg-zinc-800 rounded-lg transition-colors">
                            <Settings className="w-4 h-4 text-zinc-400" />
                        </button>
                    </div>
                </div>

                <div className="flex flex-col gap-1 p-1">
                    {/* BOX 1: FROM */}
                    <div className="bg-[#0b0e11] rounded-[20px] p-4 relative hover:ring-1 hover:ring-zinc-700 transition-all">
                        <div className="flex justify-between text-zinc-400 text-sm mb-2">
                            <span>Trả</span>
                            <span className="flex gap-1">Khả dụng: <span className="text-white font-medium">{
                                (wallet[swapFromToken.toLowerCase()] || 0).toLocaleString('en-US', {
                                    maximumFractionDigits: swapFromToken === 'USDT' ? 2 : 6
                                })
                            }</span></span>
                        </div>
                        <div className="flex items-center gap-4">
                            <input 
                                type="number" 
                                value={swapAmountIn} 
                                onChange={(e) => setSwapAmountIn(e.target.value)} 
                                className="bg-transparent text-4xl font-bold text-white w-full outline-none placeholder-zinc-700"
                                placeholder="0"
                                step="any"
                            />
                            <div className="flex flex-col items-end gap-1 relative">
                                <div onClick={() => { setIsSwapFromMenuOpen(!isSwapFromMenuOpen); setIsSwapToMenuOpen(false); }} className="flex items-center gap-2 bg-[#2b3139] hover:bg-[#383f49] px-3 py-1.5 rounded-full cursor-pointer transition-colors">
                                    <div className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center font-bold text-[10px] text-white">{swapFromToken[0]}</div>
                                    <span className="font-bold text-white text-lg">{swapFromToken}</span>
                                    <ChevronDown className="w-4 h-4 text-zinc-400"/>
                                </div>
                                {isSwapFromMenuOpen && (
                                    <div className="absolute top-full right-0 mt-2 w-40 bg-[#2b3139] rounded-xl shadow-xl border border-zinc-700 overflow-hidden z-50">
                                        {SWAP_TOKENS.filter(t => t !== swapToToken).map(token => (
                                            <div 
                                                key={token} 
                                                onClick={() => { setSwapFromToken(token); setIsSwapFromMenuOpen(false); }} 
                                                className="px-4 py-2 hover:bg-[#383f49] cursor-pointer flex items-center gap-2 text-white font-bold transition-colors"
                                            >
                                                <div className="w-5 h-5 rounded-full bg-zinc-600 flex items-center justify-center text-[8px]">{token[0]}</div>
                                                {token}
                                            </div>
                                        ))}
                                    </div>
                                )}
                                <button onClick={() => setSwapAmountIn(wallet[swapFromToken.toLowerCase()] || 0)} className="text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors">
                                    Tối đa
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* SWAP ICON CENTER */}
                    <div className="relative h-2 z-10 flex justify-center items-center">
                        <div 
                            className="absolute bg-[#1e2329] p-1.5 rounded-full cursor-pointer hover:bg-zinc-700 border-4 border-[#1e2329] transition-all hover:rotate-180"
                            onClick={handleSwitchTokens}
                        >
                            <ArrowDown className="w-5 h-5 text-white"/>
                        </div>
                    </div>

                    {/* BOX 2: TO */}
                    <div className="bg-[#0b0e11] rounded-[20px] p-4 relative hover:ring-1 hover:ring-zinc-700 transition-all">
                        <div className="flex justify-between text-zinc-400 text-sm mb-2">
                            <span>Nhận</span>
                            <span>Khả dụng: {
                                (wallet[swapToToken.toLowerCase()] || 0).toLocaleString('en-US', {
                                    maximumFractionDigits: swapToToken === 'USDT' ? 2 : 6
                                })
                            }</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <input 
                                type="text" 
                                value={swapEstimatedOut} 
                                readOnly 
                                className="bg-transparent text-4xl font-bold text-zinc-300 w-full outline-none placeholder-zinc-700" 
                                placeholder="0" 
                            />
                            <div className="flex items-center gap-2 relative">
                                <div onClick={() => { setIsSwapToMenuOpen(!isSwapToMenuOpen); setIsSwapFromMenuOpen(false); }} className="flex items-center gap-2 bg-[#2b3139] hover:bg-[#383f49] px-3 py-1.5 rounded-full cursor-pointer transition-colors">
                                    <div className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center font-bold text-[10px] text-white">{swapToToken[0]}</div>
                                    <span className="font-bold text-white text-lg">{swapToToken}</span>
                                    <ChevronDown className="w-4 h-4 text-zinc-400"/>
                                </div>
                                {isSwapToMenuOpen && (
                                    <div className="absolute top-full right-0 mt-2 w-40 bg-[#2b3139] rounded-xl shadow-xl border border-zinc-700 overflow-hidden z-50">
                                        {SWAP_TOKENS.filter(t => t !== swapFromToken).map(token => (
                                            <div 
                                                key={token} 
                                                onClick={() => { setSwapToToken(token); setIsSwapToMenuOpen(false); }} 
                                                className="px-4 py-2 hover:bg-[#383f49] cursor-pointer flex items-center gap-2 text-white font-bold transition-colors"
                                            >
                                                <div className="w-5 h-5 rounded-full bg-zinc-600 flex items-center justify-center text-[8px]">{token[0]}</div>
                                                {token}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-4 py-4">
                    <div className="flex justify-between items-center text-sm text-zinc-400 mb-6 bg-zinc-900/50 p-3 rounded-lg">
                        <span>Tỷ giá thị trường</span>
                        <div className="flex items-center gap-1 font-mono text-white">
                            1 {swapFromToken} ≈ {swapRate.toFixed(6)} {swapToToken}
                        </div>
                    </div>
                    
                    {/* Swap Details */}
                    <div className="space-y-2 text-xs text-zinc-400 mb-6">
                        <div className="flex justify-between">
                            <span>Tỷ giá</span>
                            <span className="text-white">1 {swapFromToken} = {swapRate.toFixed(6)} {swapToToken}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Phí giao dịch</span>
                            <span className="text-[#84cc16]">Miễn phí</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Giá trị nhận được</span>
                            <span className="text-white">{swapEstimatedOut} {swapToToken}</span>
                        </div>
                    </div>
                    
                    {user ? (
                        <button 
                            onClick={handleSwap} 
                            disabled={!swapAmountIn || isSwapping}
                            className={`w-full py-4 rounded-full font-bold text-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
                                swapAmountIn && !isSwapping 
                                    ? 'bg-white text-black hover:bg-zinc-200' 
                                    : 'bg-[#2b3139] text-zinc-500 cursor-not-allowed'
                            }`}
                        >
                            {isSwapping ? (
                                <>
                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                    Đang xử lý...
                                </>
                            ) : (
                                swapAmountIn ? `Chuyển đổi ${swapFromToken} sang ${swapToToken}` : 'Nhập số lượng'
                            )}
                        </button>
                    ) : (
                        <button 
                            onClick={handleLogin} 
                            className="w-full py-4 bg-white text-black hover:bg-zinc-200 font-bold rounded-full text-lg shadow-lg transition-colors"
                        >
                            Đăng nhập để giao dịch
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Swap;
import React, { useState, useEffect } from 'react';
import { Coins, Timer, ArrowRight, Lock, CheckCircle, Wallet } from 'lucide-react';
import { EARN_PRODUCTS } from '../constants';

const Earn = ({ user, wallet, setWallet, stakedPositions, setStakedPositions, handleConnectWallet }) => {
    const [selectedProduct, setSelectedProduct] = useState(null); // Token đang chọn để gửi
    const [stakeAmount, setStakeAmount] = useState('');

    // Xử lý gửi tiết kiệm
    const handleStake = () => {
        if (!user) return alert("Vui lòng kết nối ví!");
        const amount = parseFloat(stakeAmount);
        if (!amount || amount <= 0) return;

        const tokenKey = selectedProduct.symbol.toLowerCase();
        const currentBal = wallet[tokenKey] || 0;

        if (amount > currentBal) return alert(`Số dư ${selectedProduct.symbol} không đủ!`);

        // 1. Trừ tiền trong ví
        setWallet(prev => ({
            ...prev,
            [tokenKey]: prev[tokenKey] - amount
        }));

        // 2. Tạo lệnh gửi (Position)
        const newPosition = {
            id: Date.now(),
            symbol: selectedProduct.symbol,
            amount: amount,
            apr: selectedProduct.apr,
            startTime: Date.now(),
            endTime: Date.now() + (selectedProduct.duration * 60 * 1000), // 5 phút
            status: 'LOCKED', // LOCKED -> COMPLETED
            expectedReturn: amount * (1 + selectedProduct.apr / 100) // Công thức lãi demo
        };

        setStakedPositions([newPosition, ...stakedPositions]);
        
        // Reset form
        setStakeAmount('');
        setSelectedProduct(null);
        alert(`✅ Đã gửi ${amount} ${selectedProduct.symbol} vào Simple Earn!`);
    };

    // Hàm tính thời gian còn lại
    const getTimeLeft = (endTime) => {
        const diff = endTime - Date.now();
        if (diff <= 0) return "Hoàn thành";
        const min = Math.floor(diff / 60000);
        const sec = Math.floor((diff % 60000) / 1000);
        return `${min}p ${sec}s`;
    };

    // Auto update UI cho bộ đếm thời gian
    const [, setTick] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setTick(t => t + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="flex-1 overflow-y-auto bg-[#09090b] text-white p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8 text-center md:text-left">
                    <h1 className="text-3xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Simple Earn</h1>
                    <p className="text-zinc-400">Gửi Crypto, nhận lãi suất cao mỗi ngày. Đơn giản & An toàn.</p>
                </div>

                {/* Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT: Product List */}
                    <div className="lg:col-span-2 space-y-4">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Coins className="w-5 h-5 text-yellow-500"/> Sản phẩm Hot</h2>
                        <div className="bg-[#1e2329] rounded-xl border border-zinc-800 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-zinc-900/50 text-zinc-500 text-xs uppercase">
                                    <tr>
                                        <th className="p-4">Token</th>
                                        <th className="p-4">APR (Demo 5p)</th>
                                        <th className="p-4">Thời hạn</th>
                                        <th className="p-4 text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {EARN_PRODUCTS.map((prod) => (
                                        <tr key={prod.symbol} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                                            <td className="p-4 font-bold flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-xs">{prod.symbol[0]}</div>
                                                <div>{prod.symbol} <span className="text-zinc-500 text-xs block font-normal">{prod.name}</span></div>
                                            </td>
                                            <td className="p-4 text-green-500 font-bold text-lg">+{prod.apr}%</td>
                                            <td className="p-4 text-zinc-300">5 Phút</td>
                                            <td className="p-4 text-right">
                                                <button 
                                                    onClick={() => setSelectedProduct(prod)}
                                                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg text-sm transition-colors"
                                                >
                                                    Đăng ký
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* RIGHT: Staking Form or Active Positions */}
                    <div className="lg:col-span-1">
                        {selectedProduct ? (
                            // FORM ĐĂNG KÝ
                            <div className="bg-[#1e2329] p-6 rounded-xl border border-yellow-500/30 shadow-xl relative animate-fade-in-up">
                                <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 text-zinc-500 hover:text-white">✕</button>
                                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                    Gửi tiết kiệm <span className="text-yellow-500">{selectedProduct.symbol}</span>
                                </h3>
                                
                                <div className="space-y-4">
                                    <div className="bg-zinc-900 p-4 rounded-lg">
                                        <div className="flex justify-between text-xs text-zinc-400 mb-2">
                                            <span>Số lượng gửi</span>
                                            <span>Khả dụng: {wallet[selectedProduct.symbol.toLowerCase()] || 0} {selectedProduct.symbol}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="number" 
                                                value={stakeAmount}
                                                onChange={(e) => setStakeAmount(e.target.value)}
                                                className="bg-transparent text-xl font-bold w-full outline-none text-white"
                                                placeholder="0.00"
                                            />
                                            <span className="text-sm font-bold text-zinc-500">{selectedProduct.symbol}</span>
                                            <button onClick={() => setStakeAmount(wallet[selectedProduct.symbol.toLowerCase()] || 0)} className="text-xs text-yellow-500 font-bold uppercase">Tối đa</button>
                                        </div>
                                    </div>

                                    <div className="space-y-2 text-sm text-zinc-400">
                                        <div className="flex justify-between"><span>Ngày đăng ký</span><span className="text-white">{new Date().toLocaleDateString()}</span></div>
                                        <div className="flex justify-between"><span>Ngày đáo hạn</span><span className="text-white">Sau 5 phút</span></div>
                                        <div className="flex justify-between"><span>Lợi nhuận ước tính</span><span className="text-green-500 font-bold">{(parseFloat(stakeAmount || 0) * (selectedProduct.apr/100)).toFixed(4)} {selectedProduct.symbol}</span></div>
                                    </div>

                                    {user ? (
                                        <button onClick={handleStake} className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg transition-colors">
                                            Xác nhận đăng ký
                                        </button>
                                    ) : (
                                        <button onClick={handleConnectWallet} className="w-full py-3 bg-zinc-700 text-white font-bold rounded-lg hover:bg-zinc-600">Kết nối ví</button>
                                    )}
                                </div>
                            </div>
                        ) : (
                            // DANH SÁCH ĐANG GỬI (ACTIVE POSITIONS)
                            <div className="bg-[#1e2329] p-6 rounded-xl border border-zinc-800 h-full flex flex-col">
                                <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Lock className="w-5 h-5 text-green-500"/> Tài sản đang khóa</h3>
                                <div className="flex-1 overflow-y-auto space-y-3 max-h-[400px]">
                                    {stakedPositions.filter(p => p.status === 'LOCKED').length === 0 && (
                                        <div className="text-center text-zinc-500 py-10 text-sm">Chưa có tài sản nào đang gửi</div>
                                    )}
                                    {stakedPositions.map((pos) => {
                                        if (pos.status !== 'LOCKED') return null;
                                        return (
                                            <div key={pos.id} className="bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-white">{pos.symbol}</span>
                                                    <span className="text-xs bg-zinc-800 px-2 py-1 rounded text-yellow-500 flex items-center gap-1"><Timer className="w-3 h-3"/> {getTimeLeft(pos.endTime)}</span>
                                                </div>
                                                <div className="flex justify-between text-xs text-zinc-400">
                                                    <span>Gốc: {pos.amount}</span>
                                                    <span>Lãi: +{(pos.expectedReturn - pos.amount).toFixed(4)}</span>
                                                </div>
                                                <div className="mt-2 w-full bg-zinc-800 h-1 rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full bg-yellow-500 transition-all duration-1000" 
                                                        style={{ width: `${Math.min(100, ((Date.now() - pos.startTime) / (pos.endTime - pos.startTime)) * 100)}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Earn;
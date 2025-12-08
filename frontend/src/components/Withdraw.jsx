import React, { useState, useEffect } from 'react';
import { ArrowUpRight, X, AlertTriangle, Wallet, User } from 'lucide-react'; // Thêm icon User
import { API_URL } from '../constants';

const Withdraw = ({ token, user, wallet, setWallet, onClose }) => {
    const [asset, setAsset] = useState('USDT');
    const [network, setNetwork] = useState('BEP20');
    const [address, setAddress] = useState(''); // UID hoặc Address
    const [amount, setAmount] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Check xem input là UID hay Address
    const isUID = /^\d{9}$/.test(address);

    const handleWithdraw = async () => {
        const withdrawAmount = parseFloat(amount);
        if (!address) return setError("Vui lòng nhập UID hoặc địa chỉ ví!");
        if (!withdrawAmount || withdrawAmount <= 0) return setError("Số lượng không hợp lệ!");

        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${API_URL}/wallet/withdraw`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({
                    asset,
                    amount: withdrawAmount,
                    address, // UID hoặc Address
                    network: isUID ? 'INTERNAL' : network // Nếu là UID thì mạng là Internal
                })
            });

            const data = await res.json();

            if (res.ok) {
                setWallet(data.wallet);
                alert(data.message || `✅ Rút tiền thành công!`);
                onClose();
            } else {
                setError(data.error || "Giao dịch thất bại");
            }
        } catch (e) { setError("Lỗi kết nối Server"); } 
        finally { setLoading(false); }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#1e2329] w-full max-w-md rounded-2xl border border-zinc-700 shadow-2xl overflow-hidden animate-fade-in-up relative">
                <div className="flex justify-between items-center p-4 border-b border-zinc-700 bg-zinc-900">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2"><ArrowUpRight className="w-5 h-5 text-red-500"/> Rút tiền / Chuyển khoản</h2>
                    <button onClick={onClose}><X className="w-6 h-6 text-zinc-400 hover:text-white" /></button>
                </div>

                <div className="p-6 space-y-4">
                    <div>
                        <label className="text-xs text-zinc-400 font-bold uppercase mb-1 block">Tài sản</label>
                        <select value={asset} onChange={(e) => setAsset(e.target.value)} className="w-full bg-[#0b0e11] border border-zinc-700 rounded px-3 h-10 text-white outline-none">
                            {['USDT', 'APT', 'BTC', 'ETH', 'SOL'].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="text-xs text-zinc-400 font-bold uppercase mb-1 block">Người nhận (UID hoặc Địa chỉ)</label>
                        <div className="flex items-center bg-[#0b0e11] border border-zinc-700 rounded px-3 h-10 focus-within:border-blue-500 transition-colors">
                            {/* Đổi icon tùy theo input là UID hay Ví */}
                            {isUID ? <User className="w-4 h-4 text-green-500 mr-2"/> : <Wallet className="w-4 h-4 text-zinc-500 mr-2"/>}
                            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="bg-transparent text-white w-full outline-none text-sm" placeholder="Nhập UID (9 số) hoặc 0x..."/>
                        </div>
                        {isUID && <div className="text-xs text-green-500 mt-1 font-bold flex items-center gap-1">✓ Chuyển nội bộ qua UID (Miễn phí & Tức thì)</div>}
                    </div>

                    {/* Ẩn chọn mạng nếu là UID */}
                    {!isUID && (
                        <div className="animate-fade-in-up">
                            <label className="text-xs text-zinc-400 font-bold uppercase mb-1 block">Mạng lưới</label>
                            <select value={network} onChange={(e) => setNetwork(e.target.value)} className="w-full bg-[#0b0e11] border border-zinc-700 rounded px-3 h-10 text-white outline-none">
                                <option value="BEP20">BNB Smart Chain (BEP20)</option>
                                <option value="ERC20">Ethereum (ERC20)</option>
                                <option value="APTOS">Aptos</option>
                                <option value="TRC20">Tron (TRC20)</option>
                            </select>
                        </div>
                    )}

                    <div>
                        <div className="flex justify-between mb-1"><label className="text-xs text-zinc-400 font-bold uppercase">Số lượng</label><span className="text-xs text-zinc-500">Khả dụng: <span className="text-white font-bold">{parseFloat(wallet[asset.toLowerCase()] || 0).toFixed(4)}</span></span></div>
                        <div className="flex items-center bg-[#0b0e11] border border-zinc-700 rounded px-3 h-10">
                            <input type="number" value={amount} onChange={(e) => { setAmount(e.target.value); setError(''); }} className="bg-transparent text-white w-full outline-none text-sm font-mono" placeholder="Min: 10"/>
                            <button onClick={() => setAmount(wallet[asset.toLowerCase()] || 0)} className="text-xs text-yellow-500 font-bold ml-2 uppercase">Max</button>
                        </div>
                    </div>

                    {error && <div className="text-red-500 text-xs p-2 bg-red-500/10 rounded flex items-center gap-2"><AlertTriangle className="w-3 h-3"/>{error}</div>}

                    <button onClick={handleWithdraw} disabled={loading} className="w-full py-3 bg-white hover:bg-zinc-200 text-black font-bold rounded-lg transition-colors disabled:opacity-50">
                        {loading ? "Đang xử lý..." : "Xác nhận chuyển"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Withdraw;
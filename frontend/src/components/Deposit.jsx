import React, { useState, useEffect } from 'react';
import { Copy, CheckCircle, X, Zap } from 'lucide-react'; // Bỏ icon Hash nếu k dùng
import { generateDepositAddress } from '../utils/addressGenerator';

const TOKENS = ['USDT', 'APT', 'ETH', 'BTC', 'SOL'];

const Deposit = ({ user, onClose, onMockDeposit }) => {
    const [selectedToken, setSelectedToken] = useState('USDT');
    const [address, setAddress] = useState('');
    const [copied, setCopied] = useState(false);
    const [copiedUID, setCopiedUID] = useState(false);

    // Tạo địa chỉ ví giả (để hiển thị phụ)
    useEffect(() => {
        if (user) {
            setAddress(generateDepositAddress(user.address || user.email || "guest", "BEP20"));
        }
    }, [user]);

    const handleCopy = (text, setFunc) => {
        navigator.clipboard.writeText(text);
        setFunc(true);
        setTimeout(() => setFunc(false), 2000);
    };

    const handleMock = () => { 
        if(confirm(`[DEMO] Nạp 1000 ${selectedToken}?`)) { 
            onMockDeposit(selectedToken, 1000); 
            onClose(); 
        } 
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#1e2329] w-full max-w-md rounded-2xl border border-zinc-700 shadow-2xl overflow-hidden relative animate-fade-in-up">
                <div className="flex justify-between items-center p-4 border-b border-zinc-700 bg-zinc-900">
                    <h2 className="text-xl font-bold text-white">Nạp tiền</h2>
                    <button onClick={onClose} className="text-zinc-400 hover:text-white"><X className="w-6 h-6" /></button>
                </div>

                <div className="p-6 space-y-6">
                    {/* KHU VỰC HIỂN THỊ UID */}
                    <div className="bg-yellow-500/10 p-5 rounded-xl border border-yellow-500/30 text-center">
                        <label className="text-xs text-yellow-500 font-bold uppercase mb-2 block tracking-wider">UID Của Bạn (Nhận Tiền)</label>
                        
                        <div className="flex items-center justify-center gap-3 bg-black/40 p-2 rounded-lg border border-yellow-500/20">
                            {/* Logic hiển thị UID */}
                            <span className="text-3xl font-black text-white tracking-widest font-mono">
                                {user?.uid ? user.uid : "Đang tạo..."}
                            </span>
                            
                            {user?.uid && (
                                <button onClick={() => handleCopy(user.uid, setCopiedUID)} className="p-2 hover:bg-yellow-500/20 rounded-full transition-colors">
                                    {copiedUID ? <CheckCircle className="w-5 h-5 text-green-500"/> : <Copy className="w-5 h-5 text-yellow-500"/>}
                                </button>
                            )}
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-3">Chỉ cần gửi mã UID này cho người gửi để nhận tiền ngay lập tức (Miễn phí nội bộ).</p>
                    </div>

                    {/* Chọn Coin */}
                    <div>
                        <label className="text-xs text-zinc-400 font-bold uppercase mb-2 block">Chọn Coin</label>
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            {TOKENS.map(t => (
                                <button key={t} onClick={() => setSelectedToken(t)} className={`px-4 py-2 rounded-lg font-bold text-sm ${selectedToken === t ? 'bg-white text-black' : 'bg-zinc-800 text-zinc-400'}`}>{t}</button>
                            ))}
                        </div>
                    </div>

                    {/* Địa chỉ ví phụ */}
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-700 text-center opacity-70">
                        <div className="text-xs text-zinc-500 mb-1">Địa chỉ ví Blockchain (Tùy chọn)</div>
                        <div className="font-mono text-xs text-zinc-400 break-all mb-2">{address}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Deposit;
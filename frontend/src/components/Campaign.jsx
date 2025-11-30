import React, { useState, useEffect } from 'react';
import { Trophy, CheckCircle, ChevronDown, Gift, Star, Users, TrendingUp } from 'lucide-react';

const Campaign = ({ volume, completionDate, hasRewarded, onClaimReward }) => {
    // State quản lý việc mở rộng phần Quy tắc (Accordion)
    const [openRule, setOpenRule] = useState(null);
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });
    
    // Tính toán phần trăm tiến độ, kẹp ở mức 100%
    const progressPercent = Math.min((volume / 2000) * 100, 100);

    // Countdown timer
    useEffect(() => {
        const campaignEnd = new Date('2024-12-31T23:59:59').getTime();
        
        const updateCountdown = () => {
            const now = new Date().getTime();
            const difference = campaignEnd - now;
            
            if (difference > 0) {
                setTimeLeft({
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
                });
            }
        };
        
        updateCountdown();
        const interval = setInterval(updateCountdown, 60000);
        
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex-1 overflow-y-auto relative bg-[#09090b]">
            <div className="max-w-4xl mx-auto px-6 py-8">
                {/* Header với Countdown */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center gap-2 bg-yellow-500/20 border border-yellow-500 px-4 py-2 rounded-full mb-4">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-yellow-500 text-sm font-bold tracking-widest">SEASON 1</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white mt-2 mb-3 tracking-tight bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                        TRADING MASTERS
                    </h1>
                    <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
                        Đua top volume - Nhận ngay USDT. Cơ hội trở thành trader xuất sắc nhất mùa!
                    </p>
                    
                    {/* Countdown Timer */}
                    <div className="flex justify-center gap-4 mt-6">
                        <div className="text-center">
                            <div className="bg-zinc-800 rounded-lg px-4 py-2">
                                <div className="text-2xl font-bold text-white">{timeLeft.days}</div>
                                <div className="text-xs text-zinc-400">NGÀY</div>
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="bg-zinc-800 rounded-lg px-4 py-2">
                                <div className="text-2xl font-bold text-white">{timeLeft.hours}</div>
                                <div className="text-xs text-zinc-400">GIỜ</div>
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="bg-zinc-800 rounded-lg px-4 py-2">
                                <div className="text-2xl font-bold text-white">{timeLeft.minutes}</div>
                                <div className="text-xs text-zinc-400">PHÚT</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Progress Card */}
                <div className="bg-[#1e2329] p-8 rounded-2xl border border-zinc-800 shadow-2xl flex flex-col md:flex-row items-center gap-8 relative overflow-hidden mb-8">
                     
                     {/* LEFT: TOKEN IMAGE (Dimmed/Checked) */}
                     <div className="relative shrink-0">
                         {/* Container cho Logo và Checkmark */}
                         <div className={`w-32 h-32 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${
                             completionDate 
                             ? 'bg-zinc-700 border-zinc-600 shadow-none opacity-50 grayscale'
                             : 'bg-white border-[#2ebd85] shadow-[0_0_30px_rgba(46,189,133,0.3)]'
                         }`}>
                             <img 
                                src="https://cryptologos.cc/logos/aptos-apt-logo.png" 
                                onError={(e) => {e.target.onerror = null; e.target.style.display='none';}}
                                alt="APT Token" 
                                className="w-20 h-20 object-contain"
                             />
                         </div>
                         
                         {/* Checkmark được đặt bên ngoài */}
                         {completionDate && (
                             <div className="absolute inset-0 flex items-center justify-center z-20"> 
                                 <CheckCircle className="w-12 h-12 text-lime-400 p-1 shadow-lg border-2 border-lime-400 rounded-full bg-[#1e2329]"/>
                             </div>
                         )}
                     </div>

                     {/* RIGHT: PROGRESS INFO */}
                     <div className="flex-1 w-full">
                         <div className="flex justify-between items-end mb-2">
                             <span className="text-zinc-400 text-sm font-bold uppercase flex items-center gap-2">
                                <TrendingUp className="w-4 h-4" />
                                Nhiệm vụ Volume
                                {completionDate && <CheckCircle className="w-4 h-4 text-lime-500"/>} 
                             </span>
                             <div className="text-right">
                                 <span className="text-2xl font-mono font-bold text-white">${volume.toLocaleString()}</span>
                                 <span className="text-zinc-500 ml-1">/ $2,000</span>
                             </div>
                         </div>

                         <div className="h-6 bg-black rounded-full overflow-hidden mb-4 border border-zinc-700 relative shadow-inner">
                            <div 
                                className="h-full bg-gradient-to-r from-[#2ebd85] to-[#84cc16] shadow-[0_0_15px_rgba(163,230,53,0.6)] transition-all duration-1000 ease-out relative"
                                style={{width: `${progressPercent}%`}}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20 animate-pulse"></div>
                            </div>
                         </div>

                         <div className="h-6 mb-4">
                             {completionDate ? (
                                 <div className="flex items-center gap-2 text-lime-400 animate-fade-in-up">
                                     <CheckCircle className="w-4 h-4" />
                                     <span className="text-sm font-bold">Nhiệm vụ được ghi nhận hoàn thành lúc {completionDate}</span>
                                 </div>
                             ) : (
                                 <span className="text-sm text-zinc-500 italic">
                                     {volume > 0 ? `Còn ${(2000 - volume).toLocaleString()} USD nữa để hoàn thành!` : 'Hãy bắt đầu giao dịch để mở khóa phần thưởng'}
                                 </span>
                             )}
                         </div>

                         {/* NÚT NHẬN THƯỞNG */}
                         {completionDate && !hasRewarded && (
                             <div className="mt-4">
                                 <button 
                                     onClick={onClaimReward}
                                     className="flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-3 px-8 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-green-500/25"
                                 >
                                     <Gift className="w-5 h-5" />
                                     Nhận Thưởng Ngay (5-15 USDT)
                                 </button>
                             </div>
                         )}

                         {hasRewarded && (
                             <div className="mt-4 p-3 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
                                 <div className="flex items-center gap-2 text-emerald-400 text-sm">
                                     <CheckCircle className="w-4 h-4" />
                                     <span className="font-bold">Bạn đã nhận thưởng thành công!</span>
                                 </div>
                             </div>
                         )}
                     </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-2 text-zinc-400 mb-2">
                            <Users className="w-4 h-4" />
                            <span className="text-sm font-bold">Người tham gia</span>
                        </div>
                        <div className="text-2xl font-bold text-white">1,247</div>
                    </div>
                    <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-2 text-zinc-400 mb-2">
                            <Trophy className="w-4 h-4" />
                            <span className="text-sm font-bold">Đã hoàn thành</span>
                        </div>
                        <div className="text-2xl font-bold text-white">589</div>
                    </div>
                    <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-2 text-zinc-400 mb-2">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-sm font-bold">Tổng thưởng</span>
                        </div>
                        <div className="text-2xl font-bold text-white">$8,450</div>
                    </div>
                </div>

                {/* RULES SECTION */}
                <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-white text-center mb-8 uppercase tracking-wider bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">
                        Thể lệ APT Trade to Earn
                    </h3>
                    
                    <div className="border border-zinc-800 rounded-xl overflow-hidden">
                        <button 
                            onClick={() => setOpenRule(openRule === 1 ? null : 1)} 
                            className="w-full flex justify-between items-center p-6 text-left font-bold text-white hover:bg-zinc-800/50 transition-colors"
                        >
                            <span className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs">1</div>
                                Quy tắc & Điều kiện tham gia
                            </span>
                            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openRule === 1 ? 'rotate-180' : ''}`} />
                        </button>
                        <div className={`overflow-hidden transition-all duration-300 ${openRule === 1 ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="p-6 pt-0 text-zinc-400 space-y-4">
                                <div className="space-y-3">
                                    <p className="text-white font-medium">Sự kiện APT Trade to Earn dành cho tất cả người dùng ByAPT CEX</p>
                                    <ul className="list-disc pl-6 space-y-2 text-sm">
                                        <li>Thời gian: 01/12/2024 - 31/12/2024</li>
                                        <li>Đạt volume giao dịch 2,000 USD với cặp APT/USDT</li>
                                        <li>Chỉ tính volume từ giao dịch spot (không tính margin/future)</li>
                                        <li>Phần thưởng được trao ngay khi đạt đủ điều kiện</li>
                                        <li>Mỗi tài khoản chỉ được nhận thưởng 1 lần</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border border-zinc-800 rounded-xl overflow-hidden">
                        <button 
                            onClick={() => setOpenRule(openRule === 2 ? null : 2)} 
                            className="w-full flex justify-between items-center p-6 text-left font-bold text-white hover:bg-zinc-800/50 transition-colors"
                        >
                            <span className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-xs">2</div>
                                Phần thưởng & Quyền lợi
                            </span>
                            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openRule === 2 ? 'rotate-180' : ''}`} />
                        </button>
                        <div className={`overflow-hidden transition-all duration-300 ${openRule === 2 ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="p-6 pt-0 text-zinc-400 space-y-4">
                                <div className="space-y-3">
                                    <p className="text-white font-medium">Phần thưởng hấp dẫn cho trader xuất sắc</p>
                                    <ul className="list-disc pl-6 space-y-2 text-sm">
                                        <li>Nhận ngay 5-15 USDT khi hoàn thành nhiệm vụ</li>
                                        <li>Phần thưởng được cộng trực tiếp vào ví USDT</li>
                                        <li>Có thể rút hoặc sử dụng để giao dịch ngay</li>
                                        <li>Badge "Trading Master" trên profile</li>
                                        <li>Ưu đãi phí giao dịch đặc biệt</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border border-zinc-800 rounded-xl overflow-hidden">
                        <button 
                            onClick={() => setOpenRule(openRule === 3 ? null : 3)} 
                            className="w-full flex justify-between items-center p-6 text-left font-bold text-white hover:bg-zinc-800/50 transition-colors"
                        >
                            <span className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-xs">3</div>
                                Hướng dẫn tham gia
                            </span>
                            <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${openRule === 3 ? 'rotate-180' : ''}`} />
                        </button>
                        <div className={`overflow-hidden transition-all duration-300 ${openRule === 3 ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                            <div className="p-6 pt-0 text-zinc-400 space-y-4">
                                <div className="space-y-3">
                                    <p className="text-white font-medium">Các bước tham gia chương trình</p>
                                    <ul className="list-disc pl-6 space-y-2 text-sm">
                                        <li>Đăng nhập vào tài khoản ByAPT CEX</li>
                                        <li>Vào trang Trading hoặc Swap</li>
                                        <li>Giao dịch cặp APT/USDT (mua/bán/swap)</li>
                                        <li>Theo dõi tiến độ tại trang Campaign</li>
                                        <li>Nhận thưởng tự động khi đạt đủ volume</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="mt-12 p-6 bg-zinc-900/30 border border-zinc-800 rounded-xl text-center">
                    <div className="text-xs md:text-sm text-zinc-400 leading-relaxed font-medium">
                        "ByAPT CEX có quyền hủy bỏ quyền tham gia của người dùng nếu có nghi ngờ gian lận. 
                        Khi có tranh chấp xảy ra, mọi quyết định cuối cùng đều thuộc về sàn giao dịch."
                    </div>
                    <div className="mt-4 text-xs text-zinc-500">
                        © 2024 ByAPT CEX. All rights reserved.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Campaign;
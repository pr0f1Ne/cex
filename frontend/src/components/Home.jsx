import React from 'react';
import { Activity } from 'lucide-react';

const Home = ({ setActivePage, user, handleLogin }) => {
  return (
    <div className="w-full flex items-center justify-center p-10 relative overflow-hidden flex-1">
        {/* Background Glow Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-[120px] -z-10"></div>
        
        <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center z-10">
            <div className="space-y-8">
                <h1 className="text-5xl md:text-6xl font-black leading-tight tracking-tight text-white">
                    Sàn giao dịch tập trung <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
                        Nhanh hơn, An toàn hơn
                    </span>
                </h1>
                <p className="text-xl text-zinc-400 leading-relaxed">
                    ByAPT CEX - Sàn giao dịch tập trung hàng đầu với phí giao dịch thấp, bảo mật đa tầng và hỗ trợ 24/7.
                </p>
                <div className="flex gap-4">
                    {user ? (
                        <button 
                            onClick={() => setActivePage('trade')} 
                            className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full text-lg shadow-lg shadow-blue-500/20 transition-all active:scale-95"
                        >
                            Bắt đầu Giao dịch
                        </button>
                    ) : (
                        <button 
                            onClick={handleLogin} 
                            className="px-8 py-4 bg-white hover:bg-zinc-200 text-black font-bold rounded-full text-lg shadow-lg transition-all active:scale-95"
                        >
                            Đăng nhập ngay
                        </button>
                    )}
                    <button 
                        onClick={() => setActivePage('campaign')} 
                        className="px-8 py-4 bg-transparent border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black font-bold rounded-full text-lg transition-all active:scale-95"
                    >
                        Tham gia Campaign
                    </button>
                </div>
                
                <div className="grid grid-cols-3 gap-4 pt-4">
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">50+</div>
                        <div className="text-xs text-zinc-400">Cặp giao dịch</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">2M+</div>
                        <div className="text-xs text-zinc-400">Người dùng</div>
                    </div>
                    <div className="text-center">
                        <div className="text-2xl font-bold text-white">99.9%</div>
                        <div className="text-xs text-zinc-400">Uptime</div>
                    </div>
                </div>
            </div>

            <div className="flex justify-center md:justify-end">
                <div className="relative w-[450px] h-[450px] bg-zinc-900/50 rounded-3xl border border-zinc-800 p-10 flex items-center justify-center shadow-2xl backdrop-blur-sm group">
                     {/* Hiệu ứng đèn nền nhẹ phía sau logo */}
                     <div className="absolute inset-0 bg-blue-500/5 rounded-3xl blur-xl group-hover:bg-blue-500/10 transition-colors"></div>

                     <img 
                         src="https://cryptologos.cc/logos/aptos-apt-logo.png" 
                         alt="ByAPT CEX Logo" 
                         className="w-80 h-80 object-contain relative z-10 invert drop-shadow-[0_0_25px_rgba(255,255,255,0.3)] transition-transform duration-500 hover:scale-105"
                         onError={(e) => { e.target.style.display='none'; }}
                     />
                </div>
            </div>
        </div>
    </div>
  );
};

export default Home;
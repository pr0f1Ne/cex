import React, { useState, useCallback, useEffect } from 'react';
import { Wallet, Trophy, LogOut, Gift, User } from 'lucide-react';

// Import Components
import Home from './components/Home';
import Trading from './components/Trading';
import Swap from './components/Swap';
import Campaign from './components/Campaign';

// TARGET VOLUME CHO NHIỆM VỤ
const TARGET_VOLUME = 1999;
const EPSILON = 0.0001;

// Hàm hỗ trợ: LẤY TRẠNG THÁI TỪ LOCAL STORAGE
const getPersistedState = (key, defaultValue) => {
    const value = localStorage.getItem(key);
    if (value) {
        try {
            return JSON.parse(value);
        } catch (e) {
            return defaultValue;
        }
    }
    return defaultValue;
};

function App() {
  // --- GLOBAL STATE INITIALIZATION (PERSISTENT) ---
  const [user, setUser] = useState(() => getPersistedState('cex_user', null));
  const [wallet, setWallet] = useState(() => getPersistedState('cex_wallet', { 
    usdt: 10000, 
    apt: 50, 
    btc: 0.1, 
    eth: 2, 
    sol: 100 
  }));
  const [volume, setVolume] = useState(() => getPersistedState('cex_volume', 0));
  const [completionDate, setCompletionDate] = useState(() => getPersistedState('cex_completion_date', null));
  const [hasRewarded, setHasRewarded] = useState(() => getPersistedState('cex_has_rewarded', false));
  const [showRewardNotification, setShowRewardNotification] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);
  const [tradeHistory, setTradeHistory] = useState(() => getPersistedState('cex_trade_history', []));
  
  // Các state khác
  const [activePage, setActivePage] = useState('home'); 
  const [currentSymbol, setCurrentSymbol] = useState('APT'); 
  const [timeframe, setTimeframe] = useState('1h');
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);

  // --- MASTER EFFECT FOR PERSISTENCE & COMPLETION CHECK ---
  useEffect(() => {
    // FIX LOGIC: Kiểm tra hoàn thành với dung sai (EPSILON)
    if (volume >= TARGET_VOLUME - EPSILON && !completionDate) {
        const today = new Date();
        const dateStr = `${today.getDate().toString().padStart(2, '0')}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getFullYear()}`;
        setCompletionDate(dateStr);
    }

    // Thưởng khi đạt đủ volume và chưa được thưởng
    if (volume >= TARGET_VOLUME - EPSILON && !hasRewarded) {
        const randomReward = Math.floor(Math.random() * 11) + 5; // Random từ 5 đến 15 USDT
        setRewardAmount(randomReward);
        setWallet(prev => ({
            ...prev, 
            usdt: prev.usdt + randomReward
        }));
        setHasRewarded(true);
        setShowRewardNotification(true);
        
        // Tự động ẩn thông báo sau 5 giây
        setTimeout(() => {
            setShowRewardNotification(false);
        }, 5000);
    }

    // Persistence Logic - Đổi key thành cex_
    localStorage.setItem('cex_user', JSON.stringify(user));
    localStorage.setItem('cex_wallet', JSON.stringify(wallet));
    localStorage.setItem('cex_volume', JSON.stringify(volume));
    localStorage.setItem('cex_completion_date', JSON.stringify(completionDate));
    localStorage.setItem('cex_has_rewarded', JSON.stringify(hasRewarded));
    localStorage.setItem('cex_trade_history', JSON.stringify(tradeHistory));
  }, [user, wallet, volume, completionDate, hasRewarded, tradeHistory]);

  // Fetch Data Global
  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${currentSymbol}USDT&interval=${timeframe}&limit=1`);
      if (!res.ok) return;
      const data = await res.json();
      const lastPrice = parseFloat(data[0][4]); 
      const openPrice = parseFloat(data[0][1]); 
      setCurrentPrice(lastPrice);
      setPriceChange(((lastPrice - openPrice) / openPrice) * 100);
    } catch (e) {
      console.error("Error fetching price data:", e);
    }
  }, [currentSymbol, timeframe]);

  useEffect(() => {
      const intervalId = window.setInterval(fetchData, 5000);
      fetchData();
      return () => window.clearInterval(intervalId);
  }, [fetchData]);

  // Đăng nhập/Đăng ký CEX
  const handleLogin = () => {
    // Trong CEX thực tế sẽ có form đăng nhập
    const newUser = {
      username: 'Trader_' + Math.floor(Math.random() * 10000),
      email: `trader${Math.floor(Math.random() * 10000)}@example.com`,
      level: 'VIP 1',
      verified: true,
      joinDate: new Date().toLocaleDateString()
    };
    setUser(newUser);
    alert(`Chào mừng ${newUser.username} đến với ByAPT CEX!`);
  };

  const handleLogout = () => {
    setUser(null);
    // Reset về số dư mặc định khi logout
    setWallet({ usdt: 1000, apt: 0, btc: 0, eth: 0, sol: 0 });
    setVolume(0);
    setCompletionDate(null);
    setHasRewarded(false);
    setTradeHistory([]);
    alert("Đã đăng xuất khỏi tài khoản.");
  };

  const claimManualReward = () => {
    if (volume >= TARGET_VOLUME - EPSILON && !hasRewarded) {
        const randomReward = Math.floor(Math.random() * 11) + 5;
        setRewardAmount(randomReward);
        setWallet(prev => ({
            ...prev, 
            usdt: prev.usdt + randomReward
        }));
        setHasRewarded(true);
        setShowRewardNotification(true);
        
        setTimeout(() => {
            setShowRewardNotification(false);
        }, 5000);
    }
  };

  const estimatedTotal = (parseFloat(wallet.usdt) + (parseFloat(wallet.apt) * currentPrice)).toFixed(2);

  return (
    <div className="h-screen bg-[#09090b] text-zinc-100 font-sans flex flex-col overflow-hidden">
      {/* NOTIFICATION */}
      {showRewardNotification && (
        <div className="fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-2xl border border-emerald-400 z-50 animate-fade-in-up">
          <div className="flex items-center gap-3">
            <Gift className="w-6 h-6" />
            <div>
              <div className="font-bold text-lg">Chúc mừng! 🎉</div>
              <div className="text-sm">Bạn đã nhận được <span className="font-bold">{rewardAmount} USDT</span> thưởng từ campaign!</div>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header className="flex shrink-0 justify-between items-center px-4 h-[50px] border-b border-zinc-800 bg-[#09090b]">
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 cursor-pointer text-white" onClick={() => setActivePage('home')}>
                <div className="bg-white text-black p-0.5 rounded font-bold text-xs">APT</div>
                <h1 className="text-sm font-bold tracking-tight">ByAPT CEX</h1>
            </div>
            <nav className="hidden md:flex gap-4 text-xs font-medium text-zinc-400">
                <button onClick={() => setActivePage('trade')} className={`hover:text-white ${activePage === 'trade' && 'text-white'}`}>Giao dịch</button>
                <button onClick={() => setActivePage('swap')} className={`hover:text-white ${activePage === 'swap' && 'text-white'}`}>Chuyển đổi</button>
                <button onClick={() => setActivePage('campaign')} className={`hover:text-white flex items-center gap-1 ${activePage === 'campaign' && 'text-yellow-500'}`}><Trophy className="w-3 h-3"/> Campaign</button>
            </nav>
        </div>
        <div className="flex items-center gap-3">
            {user ? (
                <div className="relative group h-full flex items-center">
                    <div className="p-2 cursor-pointer hover:bg-zinc-800 rounded-lg transition-colors">
                        <User className="w-4 h-4 text-zinc-400 group-hover:text-white" />
                    </div>
                    <div className="absolute top-full right-0 pt-4 hidden group-hover:block z-50">
                        <div className="w-80 bg-[#1e2329] border border-zinc-700 rounded-xl shadow-2xl overflow-hidden">
                            <div className="bg-zinc-900/50 p-4 border-b border-zinc-700">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white">{user.username}</div>
                                        <div className="text-xs text-zinc-400">{user.email}</div>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-zinc-500">Cấp độ</span>
                                    <span className="text-xs font-bold text-yellow-500">{user.level}</span>
                                </div>
                            </div>
                            
                            <div className="p-2 bg-zinc-900/30 border-b border-zinc-800">
                                <div className="text-[10px] text-zinc-500 font-bold uppercase px-2 mb-2">Tổng tài sản</div>
                                <div className="text-xl font-mono font-bold text-white flex items-end gap-1 px-2">
                                    {estimatedTotal} <span className="text-sm text-zinc-400 font-medium mb-1">USD</span>
                                </div>
                            </div>

                            <div className="p-2">
                                <div className="text-[10px] text-zinc-500 font-bold uppercase px-2 mb-2 mt-1">Danh mục Coin</div>
                                {['USDT', 'APT', 'ETH', 'BTC', 'SOL'].map(token => {
                                    const bal = wallet[token.toLowerCase()] || 0;
                                    return (
                                        <div key={token} className="flex justify-between items-center p-2 hover:bg-zinc-800 rounded transition-colors group/item cursor-pointer">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[9px] font-bold text-zinc-300 group-hover/item:border-zinc-500">
                                                    {token[0]}
                                                </div>
                                                <span className="text-xs font-bold text-zinc-300 group-hover/item:text-white">{token}</span>
                                            </div>
                                            <span className={`font-mono text-xs ${parseFloat(bal) > 0 ? 'text-white font-bold' : 'text-zinc-600'}`}>
                                                {bal}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                            
                            <div className="p-2 bg-zinc-900/30 border-t border-zinc-800 flex gap-2">
                                {volume >= TARGET_VOLUME - EPSILON && !hasRewarded && (
                                    <button onClick={claimManualReward} className="flex-1 flex items-center justify-center gap-2 py-2 rounded text-xs font-bold bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:opacity-90 transition-opacity">
                                        <Gift className="w-3 h-3" />
                                        Nhận thưởng
                                    </button>
                                )}
                                <button onClick={handleLogout} className="flex-1 flex items-center justify-center gap-2 py-2 rounded text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors">
                                    <LogOut className="w-3 h-3"/> Đăng xuất
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}
            <button 
                onClick={user ? handleLogout : handleLogin}
                className={`px-4 py-1.5 rounded text-xs font-bold transition-colors border ${
                    user ? 'bg-zinc-900 border-zinc-700 text-green-500 hover:border-green-500' : 'bg-[#1e2329] border-transparent text-white hover:bg-zinc-700'
                }`}
            >
                {user ? (
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                        {user.username}
                    </div>
                ) : 'Đăng nhập'}
            </button>
        </div>
      </header>

      {/* MAIN RENDER LOGIC */}
      <main className="flex-1 flex overflow-hidden">
        {activePage === 'home' && <Home setActivePage={setActivePage} user={user} handleLogin={handleLogin} />}
        
        {activePage === 'trade' && (
            <Trading 
                user={user}
                handleLogin={handleLogin}
                currentSymbol={currentSymbol} 
                setCurrentSymbol={setCurrentSymbol}
                timeframe={timeframe} 
                setTimeframe={setTimeframe}
                currentPrice={currentPrice} 
                priceChange={priceChange}
                wallet={wallet} 
                setWallet={setWallet} 
                setVolume={setVolume}
                tradeHistory={tradeHistory}
                setTradeHistory={setTradeHistory}
            />
        )}

        {activePage === 'swap' && (
            <Swap 
                user={user}
                handleLogin={handleLogin}
                wallet={wallet} 
                setWallet={setWallet}
                currentPrice={currentPrice} 
                setVolume={setVolume}
            />
        )}

        {activePage === 'campaign' && (
            <Campaign 
                volume={volume} 
                completionDate={completionDate} 
                hasRewarded={hasRewarded}
                onClaimReward={claimManualReward}
            />
        )}
      </main>
    </div>
  );
}

export default App;
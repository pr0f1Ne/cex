import React, { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers'; 
import { Wallet, Trophy, LogOut, Gift, User, Coins, Settings } from 'lucide-react';

// FIX 1: Import API_URL
import { CONTRACT_CONFIG, ERC20_ABI, API_URL } from './constants'; 

// Import Components
import Home from './components/Home';
import Trading from './components/Trading';
import Swap from './components/Swap';
import Campaign from './components/Campaign';
import Earn from './components/Earn'; 
import Deposit from './components/Deposit'; 
import Withdraw from './components/Withdraw'; // Nhớ import Withdraw
import AuthModal from './components/AuthModal';
import EditProfileModal from './components/EditProfileModal';
import Assets from './components/Assets';

const TARGET_VOLUME = 2000;
const EPSILON = 0.0001;

// Helper: Lấy dữ liệu an toàn từ localStorage
const getPersistedState = (key, defaultValue) => {
    const value = localStorage.getItem(key);
    if (value && value !== "undefined") {
        try { return JSON.parse(value); } catch (e) { return defaultValue; }
    }
    return defaultValue;
};

function App() {
  // --- STATE ---
  
  // FIX 2: Khai báo biến Token (Lấy từ localStorage)
  const [token, setToken] = useState(() => localStorage.getItem('jwt_token'));

  const [user, setUser] = useState(() => getPersistedState('cex_user', null));
  const [wallet, setWallet] = useState(() => getPersistedState('apt_wallet', { usdt: 0, apt: 0, btc: 0, eth: 0, sol: 0 }));
  
  const [volume, setVolume] = useState(() => getPersistedState('apt_volume', 0));
  const [completionDate, setCompletionDate] = useState(() => getPersistedState('apt_completion_date', null));
  const [hasRewarded, setHasRewarded] = useState(() => getPersistedState('cex_has_rewarded', false));
  const [tradeHistory, setTradeHistory] = useState(() => getPersistedState('cex_trade_history', []));
  
  const [campaignSlots, setCampaignSlots] = useState(() => getPersistedState('cex_campaign_slots', 100));
  const [stakedPositions, setStakedPositions] = useState(() => getPersistedState('cex_staked_positions', []));

  // UI State
  const [activePage, setActivePage] = useState('home'); 
  const [currentSymbol, setCurrentSymbol] = useState('APT'); 
  const [timeframe, setTimeframe] = useState('1h');
  const [currentPrice, setCurrentPrice] = useState(0);
  const [priceChange, setPriceChange] = useState(0);
  const [showRewardNotification, setShowRewardNotification] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);
  
  // Modal & Menu
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isWalletMenuOpen, setIsWalletMenuOpen] = useState(false);

  // --- 1. SYNC DATA TỪ SERVER (POLLING) ---
  useEffect(() => {
      const fetchProfile = async () => {
          if (!token) return; 
          try {
              const res = await fetch(`${API_URL}/user/profile`, {
                  headers: { 'Authorization': `Bearer ${token}` }
              });
              if (res.ok) {
                  const data = await res.json();
                  
                  setUser(data.user);
                  setWallet(data.user.wallet);
                  
                  // Cập nhật Campaign từ DB (QUAN TRỌNG: Lấy hasRewarded từ DB)
                  const dbVolume = data.user.campaign?.volume || 0;
                  const dbRewarded = data.user.campaign?.hasRewarded || false;

                  setVolume(dbVolume);
                  setHasRewarded(dbRewarded); 
                  setCampaignSlots(data.campaignSlots || 100);

                  // Logic hiển thị ngày hoàn thành
                  if (dbVolume >= TARGET_VOLUME) {
                      const savedDate = JSON.parse(localStorage.getItem('apt_completion_date'));
                      if (savedDate) setCompletionDate(savedDate);
                      else {
                          const today = new Date();
                          const time = `${today.getHours().toString().padStart(2, '0')}:${today.getMinutes().toString().padStart(2, '0')}`;
                          const date = `${today.getDate()}-${today.getMonth()+1}-${today.getFullYear()}`;
                          setCompletionDate(`${time} ${date}`);
                      }
                  } else {
                      setCompletionDate(null); 
                  }

              } else {
                  // Token hết hạn thì logout
                  handleLogout(); 
              }
          } catch (e) { console.error("Sync error:", e); }
      };

      fetchProfile();
      const intervalId = setInterval(fetchProfile, 3000); // 3s cập nhật 1 lần
      return () => clearInterval(intervalId);

  }, [token]);

  // --- PERSISTENCE ---
  useEffect(() => {
    // Lưu ngày giờ hoàn thành
    if (volume >= TARGET_VOLUME - EPSILON && !completionDate) {
        const today = new Date();
        const time = `${today.getHours().toString().padStart(2, '0')}:${today.getMinutes().toString().padStart(2, '0')}`;
        const date = `${today.getDate()}-${today.getMonth()+1}-${today.getFullYear()}`;
        setCompletionDate(`${time} ${date}`);
    }
    
    localStorage.setItem('cex_user', JSON.stringify(user));
    localStorage.setItem('apt_wallet', JSON.stringify(wallet));
    localStorage.setItem('apt_volume', JSON.stringify(volume));
    localStorage.setItem('apt_completion_date', JSON.stringify(completionDate));
    localStorage.setItem('cex_trade_history', JSON.stringify(tradeHistory));
    localStorage.setItem('cex_staked_positions', JSON.stringify(stakedPositions)); 
    localStorage.setItem('cex_campaign_slots', JSON.stringify(campaignSlots));
    localStorage.setItem('cex_has_rewarded', JSON.stringify(hasRewarded));
  }, [user, wallet, volume, completionDate, hasRewarded, tradeHistory, stakedPositions, campaignSlots]);

  // --- EARN ENGINE ---
  useEffect(() => {
      const checkMaturity = setInterval(() => {
          const now = Date.now();
          let walletUpdated = false;
          let newWallet = { ...wallet };
          const updatedPositions = stakedPositions.map(pos => {
              if (pos.status === 'LOCKED' && now >= pos.endTime) {
                  const tokenKey = pos.symbol.toLowerCase();
                  newWallet[tokenKey] = (newWallet[tokenKey] || 0) + pos.expectedReturn;
                  walletUpdated = true;
                  return { ...pos, status: 'COMPLETED' };
              }
              return pos;
          });
          if (walletUpdated) {
              setWallet(newWallet);
              setStakedPositions(updatedPositions);
          }
      }, 5000); 
      return () => clearInterval(checkMaturity);
  }, [stakedPositions, wallet]);

  // --- FETCH PRICE ---
  const fetchData = useCallback(async () => {
    try {
      const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${currentSymbol}USDT`); 
      if (!response.ok) return;
      const data = await response.json(); 
      setCurrentPrice(parseFloat(data.lastPrice));
      setPriceChange(parseFloat(data.priceChangePercent));
    } catch (e) { console.error(e); }
  }, [currentSymbol]);

  useEffect(() => {
      const intervalId = setInterval(fetchData, 3000);
      fetchData();
      return () => clearInterval(intervalId);
  }, [fetchData]);

  // --- AUTH ACTIONS ---
  const handleLoginSuccess = (data) => {
      // data: { token, user }
      localStorage.setItem('jwt_token', data.token);
      setToken(data.token); // Cập nhật token state
      setUser(data.user);
      setWallet(data.user.wallet);
      setShowAuthModal(false);
      alert(`Chào mừng ${data.user.username}`);
  };

  const handleUpdateUser = (updatedData) => {
      setUser(prev => ({ ...prev, ...updatedData }));
  };

  const handleConnectWallet = async () => {
    if (window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        try {
            const signature = await signer.signMessage("Xác thực phiên giao dịch ByAPT CEX: " + address);
            // Gọi API Login ví
            const res = await fetch(`${API_URL}/auth/wallet-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ address, signature })
            });
            const data = await res.json();
            if(res.ok) {
                handleLoginSuccess(data);
                if (activePage === 'home') setActivePage('trade');
            } else alert(data.error);
        } catch (e) {}
      } catch (e) { alert("Lỗi kết nối ví"); }
    } else { alert("Vui lòng cài Metamask"); }
  };

  const handleLogout = () => { 
      localStorage.clear();
      setToken(null);
      setUser(null);
      setWallet({ usdt: 0, apt: 0, btc: 0, eth: 0, sol: 0 });
      setIsUserMenuOpen(false); 
      setIsWalletMenuOpen(false);
      window.location.href = "/";
  };

  // --- MOCK DEPOSIT ---
  const handleMockDeposit = async (tokenName, amount) => {
      try {
          const res = await fetch(`${API_URL}/wallet/deposit`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
              body: JSON.stringify({ asset: tokenName, amount })
          });
          const data = await res.json();
          if(res.ok) {
              setWallet(data.wallet);
              alert(`✅ Đã nạp ${amount} ${tokenName}`);
          }
      } catch(e) { alert("Lỗi nạp tiền"); }
  };

  // FIX 3: SỬA LẠI LOGIC NHẬN THƯỞNG (GỌI API)
  const claimManualReward = async () => {
    // Không cần check điều kiện ở FE quá gắt, backend sẽ check
    try {
        const res = await fetch(`${API_URL}/campaign/claim`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        
        if (res.ok) {
            // Cập nhật State từ dữ liệu Server trả về
            setRewardAmount(data.reward);
            setWallet(data.wallet);
            setHasRewarded(true); // Đánh dấu đã nhận
            setCampaignSlots(data.remainingSlots);
            
            setShowRewardNotification(true);
            setTimeout(() => setShowRewardNotification(false), 5000);
        } else {
            alert(data.error || "Không thể nhận thưởng");
        }
    } catch (e) { 
        console.error(e);
        alert("Lỗi kết nối khi nhận thưởng"); 
    }
  };

  const estimatedTotal = (parseFloat(wallet.usdt) + (parseFloat(wallet.apt) * currentPrice)).toFixed(2);

  return (
    <div className="h-screen bg-[#09090b] text-zinc-100 font-sans flex flex-col overflow-hidden">
      {/* ... GIỮ NGUYÊN PHẦN UI HEADER ... */}
      {showRewardNotification && <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-4 rounded-xl z-50 animate-fade-in-up">Bạn nhận được {rewardAmount} USDT</div>}
      
      <header className="flex shrink-0 justify-between items-center px-4 h-[50px] border-b border-zinc-800 bg-[#09090b]">
        {/* Logo & Nav */}
        <div className="flex items-center gap-6">
            <div className="font-bold cursor-pointer" onClick={() => setActivePage('home')}>ByAPT CEX</div>
            <nav className="hidden md:flex gap-4 text-xs font-medium text-zinc-400">
                <button onClick={() => setActivePage('trade')} className={`hover:text-white ${activePage === 'trade' && 'text-white'}`}>Giao dịch</button>
                <button onClick={() => setActivePage('swap')} className={`hover:text-white ${activePage === 'swap' && 'text-white'}`}>Chuyển đổi</button>
                <button onClick={() => setActivePage('earn')} className={`hover:text-white flex items-center gap-1 ${activePage === 'earn' && 'text-yellow-500'}`}><Coins className="w-3 h-3"/> Earn</button>
                <button onClick={() => setActivePage('campaign')} className={`hover:text-white flex items-center gap-1 ${activePage === 'campaign' && 'text-yellow-500'}`}><Trophy className="w-3 h-3"/> Campaign</button>
            </nav>
        </div>

        {/* User & Wallet */}
        <div className="flex items-center gap-3">
            {user ? (
                <div className="flex items-center gap-2">
                    {/* Wallet Dropdown */}
                    <div className="relative z-50">
                        <div className={`p-2 rounded cursor-pointer transition-colors ${isWalletMenuOpen ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-800 text-zinc-400'}`} onClick={(e) => { e.stopPropagation(); setIsWalletMenuOpen(!isWalletMenuOpen); setIsUserMenuOpen(false); }}>
                            <Wallet className="w-4 h-4" />
                        </div>
                        {isWalletMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsWalletMenuOpen(false)}></div>
                                <div className="absolute top-full right-0 pt-2 z-50">
                                    <div className="w-64 bg-[#1e2329] border border-zinc-700 rounded-lg p-4 shadow-xl">
                                        <div className="text-xs text-zinc-500 mb-1">Total Assets</div>
                                        <div className="text-lg font-bold mb-2">≈ ${estimatedTotal}</div>
                                        <div className="space-y-1 text-xs border-b border-zinc-800 pb-2 mb-2">
                                            <div className="flex justify-between"><span>USDT</span><span>{parseFloat(wallet.usdt).toFixed(2)}</span></div>
                                            <div className="flex justify-between"><span>APT</span><span>{parseFloat(wallet.apt).toFixed(4)}</span></div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => { setShowDepositModal(true); setIsWalletMenuOpen(false); }} className="flex-1 py-2 bg-yellow-500 text-black text-xs font-bold rounded hover:bg-yellow-400">Nạp</button>
                                            <button onClick={() => { setShowWithdrawModal(true); setIsWalletMenuOpen(false); }} className="flex-1 py-2 bg-zinc-700 text-white text-xs font-bold rounded hover:bg-zinc-600">Rút</button>
                                        </div>
                                        <button onClick={() => { setActivePage('assets'); setIsWalletMenuOpen(false); }} className="w-full mt-2 text-xs text-zinc-400 hover:text-white">Xem chi tiết ví</button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                    
                    {/* User Dropdown */}
                    <div className="relative z-50">
                        <button onClick={(e) => { e.stopPropagation(); setIsUserMenuOpen(!isUserMenuOpen); setIsWalletMenuOpen(false); }} className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors flex items-center gap-2 ${isUserMenuOpen ? 'bg-zinc-700 border-green-500 text-green-400' : 'bg-zinc-800 border-zinc-700 text-green-400 hover:border-green-500'}`}>
                            <User className="w-3 h-3"/> {user.username}
                        </button>
                        {isUserMenuOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)}></div>
                                <div className="absolute top-full right-0 mt-1 w-48 bg-[#1e2329] border border-zinc-700 rounded-lg shadow-xl z-50 overflow-hidden">
                                    <div className="px-4 py-3 border-b border-zinc-800">
                                        <div className="text-white font-bold truncate">{user.fullName || user.username}</div>
                                        {user.email && <div className="text-xs text-zinc-500 truncate">{user.email}</div>}
                                    </div>
                                    <button onClick={() => { setShowEditProfile(true); setIsUserMenuOpen(false); }} className="w-full text-left px-4 py-3 text-xs text-white hover:bg-zinc-700 border-b border-zinc-800 flex items-center gap-2"><Settings className="w-3 h-3"/> Cài đặt tài khoản</button>
                                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 text-xs text-red-400 hover:bg-zinc-700 flex items-center gap-2"><LogOut className="w-3 h-3"/> Đăng xuất</button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            ) : (
                <button onClick={() => setShowAuthModal(true)} className="px-4 py-1.5 bg-[#2ebd85] text-white rounded text-xs font-bold hover:bg-[#25a873] transition-colors">Đăng nhập</button>
            )}
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {activePage === 'home' && <Home setActivePage={setActivePage} user={user} handleLogin={() => setShowAuthModal(true)} />}
        {activePage === 'trade' && (user ? <Trading token={token} user={user} handleConnectWallet={() => setShowAuthModal(true)} currentSymbol={currentSymbol} setCurrentSymbol={setCurrentSymbol} timeframe={timeframe} setTimeframe={setTimeframe} currentPrice={currentPrice} priceChange={priceChange} wallet={wallet} setWallet={setWallet} setVolume={setVolume} tradeHistory={tradeHistory} setTradeHistory={setTradeHistory} /> : <div className="flex-1 flex items-center justify-center bg-[#09090b]"><button onClick={() => setShowAuthModal(true)} className="px-6 py-3 bg-blue-600 rounded-lg text-white font-bold hover:bg-blue-500">Đăng nhập để giao dịch</button></div>)}
        {activePage === 'swap' && (user ? <Swap token={token} user={user} handleConnectWallet={() => setShowAuthModal(true)} wallet={wallet} setWallet={setWallet} currentPrice={currentPrice} setVolume={setVolume} history={tradeHistory} setHistory={setTradeHistory} /> : <div className="flex-1 flex items-center justify-center bg-[#09090b]"><button onClick={() => setShowAuthModal(true)} className="px-6 py-3 bg-blue-600 rounded-lg text-white font-bold hover:bg-blue-500">Đăng nhập để giao dịch</button></div>)}
        {activePage === 'earn' && <Earn token={token} user={user} wallet={wallet} setWallet={setWallet} stakedPositions={stakedPositions} setStakedPositions={setStakedPositions} handleConnectWallet={() => setShowAuthModal(true)} />}
        
        {/* Campaign */}
        {activePage === 'campaign' && <Campaign volume={volume} completionDate={completionDate} hasRewarded={hasRewarded} onClaimReward={claimManualReward} campaignSlots={campaignSlots} />}
        
        {activePage === 'assets' && <Assets user={user} wallet={wallet} currentPrice={currentPrice} setPage={setActivePage} openDeposit={() => setShowDepositModal(true)} openWithdraw={() => setShowWithdrawModal(true)} />}
        
        {/* Modals */}
        {showDepositModal && <Deposit user={user} onClose={() => setShowDepositModal(false)} onMockDeposit={handleMockDeposit} />}
        {showWithdrawModal && <Withdraw token={token} user={user} wallet={wallet} setWallet={setWallet} onClose={() => setShowWithdrawModal(false)} />}
        {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} onLoginSuccess={handleLoginSuccess} handleConnectWallet={handleConnectWallet} />}
        {showEditProfile && <EditProfileModal token={token} user={user} onClose={() => setShowEditProfile(false)} onUpdateUser={handleUpdateUser} />}
      </main>
    </div>
  );
}

export default App;
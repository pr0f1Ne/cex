import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';
import { ChevronDown, TrendingUp, TrendingDown, History, XCircle, RefreshCw } from 'lucide-react';
import { TOKENS, TIMEFRAMES, API_URL } from '../constants';

const floorToFixed = (num, decimals) => (Math.floor(num * Math.pow(10, decimals)) / Math.pow(10, decimals)).toFixed(decimals);

const TradeInput = ({ label, value, unit, onChange, onBlur, type = "number", disabled = false, placeholder = "0.00" }) => (
  <div className="mb-4">
      <div className="flex justify-between mb-1"><label className="text-[10px] text-zinc-400 font-bold uppercase">{label}</label></div>
      <div className={`bg-[#1e2329] border border-zinc-700 rounded hover:border-zinc-500 focus-within:border-blue-500 flex items-center px-3 h-10 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <input type={type} value={value} onChange={onChange} onBlur={onBlur} disabled={disabled} className="bg-transparent outline-none text-white font-mono font-medium text-sm w-full disabled:cursor-not-allowed" placeholder={placeholder} />
        <span className="text-xs text-zinc-500 font-bold ml-2">{unit}</span>
      </div>
  </div>
);

const Trading = ({ token, user, handleConnectWallet, currentSymbol, setCurrentSymbol, timeframe, setTimeframe, currentPrice, priceChange, wallet, setWallet, setVolume, tradeHistory, setTradeHistory }) => {
    // --- STATE ---
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [tradeSide, setTradeSide] = useState('buy');
    const [priceInput, setPriceInput] = useState('');
    const [amountInput, setAmountInput] = useState('');
    const [sliderValue, setSliderValue] = useState(0); 
    const [orderType, setOrderType] = useState('limit');
    const [displayChange, setDisplayChange] = useState(0);
    const [showHistory, setShowHistory] = useState(false); // Mặc định hiện Lệnh mở để check
    
    // Data State
    const [openOrders, setOpenOrders] = useState([]);
    const [orderBook, setOrderBook] = useState({ asks: [], bids: [], maxVol: 1 }); // Visual Only

    const chartContainerRef = useRef(null);
    const chartRef = useRef(null);
    const seriesRef = useRef(null);

    // --- 1. DATA POLLING (QUAN TRỌNG: Thay thế cho logic khớp lệnh local) ---
    // Tự động tải lại dữ liệu mỗi 3 giây để cập nhật trạng thái lệnh từ Backend
    useEffect(() => {
        if (!token) return;

        const syncData = async () => {
            try {
                // 1. Lấy Lệnh mở (Open Orders)
                const resOpen = await fetch(`${API_URL}/trade/open-orders`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (resOpen.ok) {
                    const dataOpen = await resOpen.json();
                    setOpenOrders(dataOpen);
                }

                // 2. Lấy Lịch sử (History)
                const resHist = await fetch(`${API_URL}/trade/history`, { headers: { 'Authorization': `Bearer ${token}` } });
                if (resHist.ok) {
                    const dataHist = await resHist.json();
                    setTradeHistory(dataHist);
                }
            } catch (e) { console.error("Sync error:", e); }
        };

        syncData(); // Gọi ngay lần đầu
        const interval = setInterval(syncData, 3000); // Gọi định kỳ 3s
        return () => clearInterval(interval);
    }, [token, currentSymbol]); // Reset khi đổi Token hoặc User

    // --- 2. LOGIC ORDER BOOK GIẢ LẬP (VISUAL ONLY - Không ảnh hưởng logic) ---
    useEffect(() => {
        if (!currentPrice) return;
        
        // Tạo lại OrderBook nếu giá lệch quá xa (đổi coin)
        if (orderBook.asks.length === 0 || Math.abs(orderBook.asks[0]?.price - currentPrice) > currentPrice * 0.05) {
            const spread = currentPrice * 0.0005;
            const asks = Array.from({ length: 20 }, (_, i) => ({ price: parseFloat((currentPrice + (i + 1) * spread).toFixed(3)), amount: parseFloat((Math.random() * 5 + 0.5).toFixed(4)) })).sort((a,b) => b.price - a.price); 
            const bids = Array.from({ length: 20 }, (_, i) => ({ price: parseFloat((currentPrice - (i + 1) * spread).toFixed(3)), amount: parseFloat((Math.random() * 5 + 0.5).toFixed(4)) })).sort((a,b) => b.price - a.price); 
            const maxVol = Math.max(...asks.map(a => a.amount), ...bids.map(b => b.amount));
            setOrderBook({ asks, bids, maxVol });
        }

        // Hiệu ứng nhảy số nhẹ
        const interval = setInterval(() => {
            setOrderBook(prev => {
                const newAsks = prev.asks.map(a => ({...a, amount: Math.max(0.1, a.amount + (Math.random()-0.5))}));
                const newBids = prev.bids.map(b => ({...b, amount: Math.max(0.1, b.amount + (Math.random()-0.5))}));
                return { ...prev, asks: newAsks, bids: newBids };
            });
        }, 2000);
        return () => clearInterval(interval);
    }, [currentPrice, currentSymbol]);

    // --- 3. ĐẶT LỆNH (GỌI API) ---
    const executeTrade = async () => {
        const inputPrice = orderType === 'market' ? currentPrice : parseFloat(priceInput);
        let amount = parseFloat(amountInput);
        if (!inputPrice || !amount) return;

        try {
            const res = await fetch(`${API_URL}/trade/order`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    symbol: currentSymbol,
                    side: tradeSide,
                    type: orderType,
                    price: inputPrice,
                    amount: amount,
                    marketPrice: currentPrice // Backend cần giá này để khớp Market Order
                })
            });

            const data = await res.json();
            if (res.ok) {
                setWallet(data.wallet); // Update ví ngay
                // Không cần setOpenOrders thủ công vì useEffect Polling sẽ tự update sau 3s
                // Tuy nhiên để UX mượt, ta có thể fetch lại ngay lập tức:
                const resOpen = await fetch(`${API_URL}/trade/open-orders`, { headers: { 'Authorization': `Bearer ${token}` } });
                if(resOpen.ok) setOpenOrders(await resOpen.json());

                setAmountInput('');
                setSliderValue(0);
                alert(data.message || "Đặt lệnh thành công!");
            } else {
                alert(data.error);
            }
        } catch (e) { alert("Lỗi kết nối Server"); }
    };

    // --- 4. HỦY LỆNH ---
    const cancelOrder = async (id) => {
        try {
            const res = await fetch(`${API_URL}/trade/cancel`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ orderId: id })
            });
            const data = await res.json();
            if (res.ok) {
                setWallet(data.wallet);
                // Update list ngay lập tức
                setOpenOrders(prev => prev.filter(o => o._id !== id));
                setTradeHistory(data.tradeHistory);
            } else {
                alert(data.error);
            }
        } catch (e) { alert("Lỗi hủy lệnh"); }
    };

    useEffect(() => {
        if (!token || !currentPrice || openOrders.length === 0) return;

        const checkMatching = async () => {
            try {
                const res = await fetch(`${API_URL}/trade/check-orders`, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        symbol: currentSymbol,
                        currentPrice: currentPrice
                    })
                });
                
                const data = await res.json();
                
                // Nếu backend trả về dữ liệu mới (có lệnh vừa khớp) -> Cập nhật State
                if (data.wallet) {
                    setWallet(data.wallet);
                    setOpenOrders(data.openOrders);
                    setTradeHistory(data.tradeHistory);
                    playChaChing(); // Ting ting!
                }
            } catch (e) { console.error("Auto match error", e); }
        };

        // Chạy mỗi 5 giây hoặc khi giá thay đổi
        const interval = setInterval(checkMatching, 5000);
        return () => clearInterval(interval);

    }, [token, currentPrice, currentSymbol, openOrders.length]);

    // --- UI HELPERS ---
    useEffect(() => {
        if(orderType === 'limit' && currentPrice && (!priceInput || parseFloat(priceInput) === 0)) {
            setPriceInput(currentPrice.toFixed(3));
        }
    }, [currentPrice, orderType]);

   const handleSliderChange = (e) => {
        const percent = parseFloat(e.target.value);
        setSliderValue(percent);
        
        // Giá hiện tại (Limit hoặc Market)
        const p = orderType === 'market' ? currentPrice : parseFloat(priceInput);
        
        // Tính số dư tối đa
        // Nếu Mua: Dùng USDT. Nếu Bán: Dùng Token (APT, BTC...)
        const maxBalance = tradeSide === 'buy' 
            ? parseFloat(wallet.usdt || 0) 
            : parseFloat(wallet[currentSymbol.toLowerCase()] || 0);

        if (maxBalance <= 0) return setAmountInput(0);

        let amountCalc = 0;

        if (tradeSide === 'buy') {
            // MUA: (Tổng USDT * % / 100) / Giá = Số lượng Token
            if (p > 0) amountCalc = (maxBalance * percent / 100) / p;
        } else {
            // BÁN: Tổng Token * % / 100 = Số lượng Token (KHÔNG CHIA CHO GIÁ)
            amountCalc = maxBalance * percent / 100;
        }

        setAmountInput(floorToFixed(amountCalc, 4));
    };

    const handleAmountChange = (e) => setAmountInput(e.target.value);
    const switchSide = (side) => { setTradeSide(side); setAmountInput(''); setSliderValue(0); };
    const handlePriceBlur = () => { const v = parseFloat(priceInput); if(!isNaN(v)) setPriceInput(v.toFixed(3)); };

    // --- CHART ---
    
    useEffect(() => {
        
        const fetchData = async () => {
            try {
                const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${currentSymbol}USDT&interval=${timeframe}&limit=100`);
                const data = await res.json();
                if (data && data.length > 0) {
                    const last = data[data.length-1];
                    const change = ((last[4] - last[1]) / last[1]) * 100;
                    setDisplayChange(change);
                    if(seriesRef.current) seriesRef.current.setData(data.map(d => ({ time: d[0]/1000, open: parseFloat(d[1]), high: parseFloat(d[2]), low: parseFloat(d[3]), close: parseFloat(d[4]) })));
                }
            } catch (e) {}
        };
        fetchData();
        const interval = setInterval(fetchData, 3000); 
        return () => clearInterval(interval);
    }, [currentSymbol, timeframe]);

    const finalPriceChange = priceChange !== 0 ? priceChange : displayChange;

    useEffect(() => {
        if (!chartContainerRef.current) return;
        chartContainerRef.current.innerHTML = '';
        const chart = createChart(chartContainerRef.current, {
            layout: { background: { type: ColorType.Solid, color: '#09090b' }, textColor: '#d4d4d8', fontSize: 12 },
            grid: { vertLines: { color: '#1e2329' }, horzLines: { color: '#1e2329' } },
            width: chartContainerRef.current.clientWidth, height: chartContainerRef.current.clientHeight, 
            
            // --- SỬA PHẦN NÀY ĐỂ HIỆN THỜI GIAN ---
            timeScale: { 
                visible: true, 
                borderColor: '#27272a', 
                timeVisible: true, // Hiện giờ:phút cho khung thời gian nhỏ (< 1D)
                secondsVisible: false,
                rightOffset: 12 
            },
            rightPriceScale: { borderColor: '#27272a' },
        });
        const series = chart.addSeries(CandlestickSeries, { upColor: '#2ebd85', downColor: '#f6465d' });
        chartRef.current = chart; seriesRef.current = series;
        const obs = new ResizeObserver(e => { if(e[0]) chart.applyOptions({ width: e[0].contentRect.width, height: e[0].contentRect.height }); });
        obs.observe(chartContainerRef.current);
        return () => { obs.disconnect(); chart.remove(); };
    }, [currentSymbol, timeframe]);

    const estimatedTotal = (parseFloat(orderType === 'market' ? currentPrice : priceInput || 0) * parseFloat(amountInput || 0)).toFixed(2);

    return (
        <div className="w-full h-full flex flex-col bg-[#09090b]">
            <div className="h-[75%] border-b border-zinc-800 grid grid-cols-1 lg:grid-cols-5 overflow-hidden">
                {/* 1. CHART */}
                <div className="lg:col-span-3 flex flex-col border-r border-zinc-800 overflow-hidden">
                    <div className="h-12 px-4 flex items-center justify-between border-b border-zinc-800 bg-[#09090b] shrink-0">
                        <div className="flex items-center gap-6">
                            <div className="relative group cursor-pointer z-50">
                                <div className="flex items-center gap-2 font-bold text-xl text-white hover:text-blue-500 transition-colors" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                                    {currentSymbol}/USDT <ChevronDown className="w-4 h-4 text-zinc-500"/>
                                </div>
                                {isMenuOpen && (
                                    <div className="absolute top-full left-0 mt-2 w-56 bg-[#1e2329] border border-zinc-700 rounded-lg shadow-2xl py-2">
                                        {TOKENS.map(t => (
                                            <div key={t.symbol} onClick={() => {setCurrentSymbol(t.symbol); setIsMenuOpen(false);}} className="px-4 py-3 hover:bg-zinc-800 cursor-pointer flex justify-between">
                                                <span className="font-bold text-white">{t.symbol}</span><span className="text-zinc-500 text-xs">{t.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-xl font-bold font-mono ${finalPriceChange >= 0 ? 'text-[#2ebd85]' : 'text-[#f6465d]'}`}>{currentPrice.toFixed(3)}</span>
                                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${finalPriceChange >= 0 ? 'text-[#2ebd85] bg-[#2ebd85]/10' : 'text-[#f6465d] bg-[#f6465d]/10'}`}>
                                    {finalPriceChange >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />} {Math.abs(finalPriceChange).toFixed(2)}%
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-1">{TIMEFRAMES.map(tf => (<button key={tf.value} onClick={() => setTimeframe(tf.value)} className={`px-3 py-1 text-xs font-bold rounded transition-colors ${timeframe === tf.value ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>{tf.label}</button>))}</div>
                    </div>
                    <div className="flex-1 w-full h-full min-h-0 bg-[#09090b]" ref={chartContainerRef}></div>
                </div>

                {/* 2. ORDER BOOK */}
                <div className="lg:col-span-1 hidden lg:flex flex-col border-r border-zinc-800 bg-[#09090b]">
                    <div className="h-10 px-3 flex items-center justify-between text-xs text-zinc-400 font-bold border-b border-zinc-800 bg-[#09090b]"><span>Giá (USDT)</span><span>Số lượng ({currentSymbol})</span></div>
                    <div className="flex-1 overflow-hidden flex flex-col font-mono text-xs">
                        <div className="flex-1 flex flex-col justify-end pb-1 gap-0.5">
                            {orderBook.asks.slice().reverse().map((ask, i) => (
                                <div key={i} className="flex justify-between items-center px-3 py-0.5 hover:bg-[#1e2329] relative cursor-pointer">
                                    <div className="absolute right-0 top-0 h-full bg-red-500/20 transition-all duration-300 z-0" style={{width: `${(ask.amount / orderBook.maxVol) * 100}%`}}></div>
                                    <span className="text-[#f6465d] relative z-10">{ask.price.toFixed(3)}</span>
                                    <span className="text-zinc-400 relative z-10">{ask.amount.toFixed(4)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="py-3 flex items-center justify-center border-y border-zinc-800 bg-[#1e2329]/50 shrink-0">
                            <span className={`text-lg font-bold ${finalPriceChange >= 0 ? 'text-[#2ebd85]' : 'text-[#f6465d]'}`}>{currentPrice.toFixed(3)}</span>
                        </div>
                        <div className="flex-1 flex flex-col pt-1 gap-0.5">
                            {orderBook.bids.map((bid, i) => (
                                <div key={i} className="flex justify-between items-center px-3 py-0.5 hover:bg-[#1e2329] relative cursor-pointer">
                                    <div className="absolute right-0 top-0 h-full bg-green-500/20 transition-all duration-300 z-0" style={{width: `${(bid.amount / orderBook.maxVol) * 100}%`}}></div>
                                    <span className="text-[#2ebd85] relative z-10">{bid.price.toFixed(3)}</span>
                                    <span className="text-zinc-400 relative z-10">{bid.amount.toFixed(4)}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 3. TRADE FORM */}
                <div className="lg:col-span-1 flex flex-col p-4 bg-[#09090b]">
                    <div className="flex mb-4 bg-zinc-900 rounded p-1">
                        <button onClick={() => switchSide('buy')} className={`flex-1 py-2 text-sm font-bold rounded transition-colors ${tradeSide === 'buy' ? 'bg-[#2ebd85] text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Mua/Long</button>
                        <button onClick={() => switchSide('sell')} className={`flex-1 py-2 text-sm font-bold rounded transition-colors ${tradeSide === 'sell' ? 'text-[#f6465d] text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>Bán/Short</button>
                    </div>
                    
                    <div className="flex justify-between items-center mb-4 text-xs font-bold text-zinc-400">
                        <button onClick={()=>setOrderType('limit')} className={orderType==='limit'?'text-white underline decoration-2 decoration-[#2ebd85]':'hover:text-white'}>Giới hạn</button>
                        <button onClick={()=>setOrderType('market')} className={orderType==='market'?'text-white underline decoration-2 decoration-[#2ebd85]':'hover:text-white'}>Thị trường</button>
                    </div>

                    {orderType === 'limit' ? (
                        <TradeInput label="Giá (USDT)" value={priceInput} onChange={e=>setPriceInput(e.target.value)} onBlur={handlePriceBlur} unit="USDT" />
                    ) : (
                        <div className="mb-4"><div className="flex justify-between mb-1"><label className="text-[10px] text-zinc-400 font-bold">GIÁ (USDT)</label></div><div className="bg-[#1e2329] border border-zinc-700 rounded flex items-center px-3 h-10 opacity-50 cursor-not-allowed"><span className="text-sm font-medium text-zinc-400 italic">Giá thị trường tốt nhất</span></div></div>
                    )}
                    
                    <TradeInput label="Số lượng" value={amountInput} onChange={handleAmountChange} unit={currentSymbol} />
                    
                    <div className="mb-6 px-1 mt-2">
                        <input type="range" min="0" max="100" value={sliderValue} onChange={handleSliderChange} className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer" style={{background: `linear-gradient(to right, ${tradeSide === 'buy' ? '#2ebd85' : '#f6465d'} ${sliderValue}%, #374151 ${sliderValue}%)`}} />
                        <div className="flex justify-between mt-2 text-[10px] text-zinc-500 font-mono font-bold"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>
                    </div>

                    <div className="flex justify-between text-xs mb-4 text-zinc-400">
                        <span>Khả dụng</span>
                        <span className="text-white font-bold">{tradeSide==='buy'?`${parseFloat(wallet.usdt).toFixed(2)} USDT`:`${parseFloat(wallet[currentSymbol.toLowerCase()]||0).toFixed(4)} ${currentSymbol}`}</span>
                    </div>
                    
                    {user ? (
                        <button onClick={executeTrade} className={`w-full py-3.5 rounded-lg font-bold text-white shadow-lg transition-all active:scale-95 ${tradeSide==='buy'?'bg-[#2ebd85] hover:bg-[#25a873]':'bg-[#f6465d] hover:bg-[#e53545]'}`}>
                            {tradeSide === 'buy' ? `Mua ${currentSymbol}` : `Bán ${currentSymbol}`}
                        </button>
                    ) : (
                        <button onClick={handleConnectWallet} className="w-full py-3.5 bg-zinc-800 text-white font-bold rounded-lg text-sm hover:bg-zinc-700 transition-colors">Đăng nhập ngay</button>
                    )}
                </div>
            </div>

            {/* 4. HISTORY & OPEN ORDERS */}
            <div className="flex-1 bg-[#09090b] flex flex-col border-t border-zinc-800 h-[25%] min-h-0">
                <div className="h-10 border-b border-zinc-800 flex items-center px-4 shrink-0 bg-[#09090b]">
                    <button onClick={()=>setShowHistory(true)} className={`text-sm font-bold h-full px-4 border-b-2 transition-colors ${showHistory?'border-[#2ebd85] text-white':'border-transparent text-zinc-500'}`}>Lịch sử lệnh</button>
                    <button onClick={()=>setShowHistory(false)} className={`text-sm font-bold h-full px-4 border-b-2 transition-colors ${!showHistory?'border-[#2ebd85] text-white':'border-transparent text-zinc-500'}`}>Lệnh mở ({openOrders.length})</button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-0">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead className="sticky top-0 bg-[#09090b] z-10 text-zinc-500 border-b border-zinc-800">
                            <tr>
                                <th className="p-3 font-medium">Thời gian</th>
                                <th className="p-3 font-medium">Cặp</th>
                                <th className="p-3 font-medium">Loại</th>
                                <th className="p-3 font-medium text-right">Giá</th>
                                <th className="p-3 font-medium text-right">Lượng</th>
                                <th className="p-3 font-medium text-right">Tổng (USDT)</th>
                                <th className="p-3 font-medium text-right">Trạng thái</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(showHistory ? tradeHistory : openOrders).map(t => (
                                <tr key={t._id || t.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                                    <td className="p-3 text-zinc-400 font-mono">{new Date(t.time).toLocaleTimeString()}</td>
                                    <td className="p-3 font-bold text-white">{t.pair}</td>
                                    <td className={`p-3 font-bold uppercase ${t.side==='buy'?'text-[#2ebd85]':'text-[#f6465d]'}`}>{t.side === 'buy' ? 'Mua' : 'Bán'}</td>
                                    <td className="p-3 text-right font-mono text-zinc-300">{parseFloat(t.price).toLocaleString()}</td>
                                    <td className="p-3 text-right font-mono text-zinc-300">{parseFloat(t.amount).toLocaleString()}</td>
                                    <td className="p-3 text-right font-mono text-white font-bold">{parseFloat(t.total).toLocaleString()}</td>
                                    <td className="p-3 text-right">
                                        {!showHistory ? (
                                            <button onClick={()=>cancelOrder(t._id)} className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-1 rounded border border-zinc-600">Hủy</button>
                                        ) : (
                                            <span className={`font-bold ${t.status==='Cancelled'?'text-zinc-500':'text-[#2ebd85]'}`}>{t.status === 'Cancelled' ? 'Đã hủy' : 'Thành công'}</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {(showHistory ? tradeHistory : openOrders).length === 0 && (
                        <div className="flex flex-col items-center justify-center h-24 text-zinc-500 text-xs gap-2">
                            <History className="w-6 h-6 opacity-20"/>
                            <span>Chưa có dữ liệu</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Trading;
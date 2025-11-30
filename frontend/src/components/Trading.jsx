import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';
import { ChevronDown, ArrowUp, ArrowDown, History, Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { TOKENS, TIMEFRAMES } from '../constants';

// Hàm hỗ trợ: Làm tròn xuống (Floor)
const floorToFixed = (num, decimals) => {
    const multiplier = Math.pow(10, decimals);
    return (Math.floor(num * multiplier) / multiplier).toFixed(decimals);
};

const TradeInput = ({ label, value, unit, onChange, type = "number" }) => (
  <div className="mb-4">
      <div className="flex justify-between mb-1">
        <label className="text-[10px] text-zinc-400">{label}</label>
      </div>
      <div className="bg-[#1e2329] border border-zinc-700 rounded hover:border-zinc-500 focus-within:border-blue-500 transition-colors flex items-center px-3 h-10">
        <input 
            type={type} 
            value={value} 
            onChange={onChange} 
            className="bg-transparent outline-none text-white font-mono font-medium text-sm w-full" 
            placeholder="0.00"
        />
        <span className="text-xs text-zinc-500 font-bold ml-2">{unit}</span>
      </div>
  </div>
);

const Trading = ({ 
    user, handleLogin,
    currentSymbol, setCurrentSymbol, 
    timeframe, setTimeframe, 
    currentPrice, priceChange, 
    wallet, setWallet, setVolume,
    tradeHistory, setTradeHistory
}) => {
    
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [tradeSide, setTradeSide] = useState('buy');
    const [priceInput, setPriceInput] = useState('');
    const [amountInput, setAmountInput] = useState('');
    const [sliderValue, setSliderValue] = useState(0); 
    const [priceChange24h, setPriceChange24h] = useState(0);
    const [isLoading24h, setIsLoading24h] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [orderType, setOrderType] = useState('limit');

    const chartContainerRef = useRef(null);
    const chartRef = useRef(null);
    const seriesRef = useRef(null);

    // Auto-set current price when it changes
    useEffect(() => {
        if(currentPrice && (!priceInput || parseFloat(priceInput) === 0)) {
            setPriceInput(currentPrice.toFixed(3));
        }
    }, [currentPrice]);

    // Fetch 24h price change from Binance
    const fetch24hPriceChange = async (symbol) => {
        setIsLoading24h(true);
        try {
            const response = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}USDT`);
            if (!response.ok) throw new Error('Failed to fetch 24h data');
            
            const data = await response.json();
            const changePercent = parseFloat(data.priceChangePercent);
            setPriceChange24h(changePercent);
        } catch (error) {
            console.error('Error fetching 24h price change:', error);
            setPriceChange24h(priceChange || 0);
        } finally {
            setIsLoading24h(false);
        }
    };

    // Fetch 24h data when symbol changes
    useEffect(() => {
        if (currentSymbol) {
            fetch24hPriceChange(currentSymbol);
        }
    }, [currentSymbol]);

    // Refresh 24h data periodically
    useEffect(() => {
        const interval = setInterval(() => {
            if (currentSymbol) {
                fetch24hPriceChange(currentSymbol);
            }
        }, 30000);

        return () => clearInterval(interval);
    }, [currentSymbol]);

    // Calculate max balance based on trade side
    const maxBalance = useMemo(() => {
        if (tradeSide === 'buy') return wallet.usdt || 0;
        return wallet[currentSymbol.toLowerCase()] || 0;
    }, [tradeSide, wallet, currentSymbol]);

    // Handle slider change
    const handleSliderChange = (e) => {
        const percent = parseFloat(e.target.value);
        setSliderValue(percent);
        if (!priceInput || parseFloat(priceInput) === 0) return;
        let newAmount = 0;
        if (tradeSide === 'buy') {
            const usdtAmount = maxBalance * (percent / 100);
            newAmount = usdtAmount / parseFloat(priceInput);
        } else {
            newAmount = maxBalance * (percent / 100);
        }
        setAmountInput(newAmount > 0 ? floorToFixed(newAmount, 4) : '');
    };

    const handleAmountChange = (e) => {
        setAmountInput(e.target.value);
    };

    const switchSide = (side) => {
        setTradeSide(side);
        setAmountInput('');
        setSliderValue(0);
    };

    // Generate mock order book data
    const orderBookData = useMemo(() => {
        const asks = [...Array(14)].map((_, i) => {
            const price = (currentPrice + (14 - i) * (currentPrice * 0.0002)).toFixed(3);
            const rawAmount = Math.random() * 2 + 0.1;
            return { price, amount: rawAmount.toFixed(4), rawAmount };
        });
        const bids = [...Array(14)].map((_, i) => {
            const price = (currentPrice - (i + 1) * (currentPrice * 0.0002)).toFixed(3);
            const rawAmount = Math.random() * 5 + 0.5; 
            return { price, amount: rawAmount.toFixed(4), rawAmount };
        });
        const maxAskVol = Math.max(...asks.map(a => a.rawAmount));
        const maxBidVol = Math.max(...bids.map(b => b.rawAmount));
        return { asks, bids, maxAskVol, maxBidVol };
    }, [currentPrice]);

    // Chart initialization and data fetching
    useEffect(() => {
        if (!chartContainerRef.current) return;
        chartContainerRef.current.innerHTML = '';
        const chart = createChart(chartContainerRef.current, {
            layout: { 
                background: { type: ColorType.Solid, color: '#09090b' }, 
                textColor: '#d4d4d8',
                fontSize: 12
            },
            grid: { 
                vertLines: { color: '#1e2329', style: 1 }, 
                horzLines: { color: '#1e2329', style: 1 } 
            },
            width: chartContainerRef.current.clientWidth, 
            height: chartContainerRef.current.clientHeight, 
            timeScale: { 
                visible: true, 
                timeVisible: true, 
                secondsVisible: false, 
                borderColor: '#27272a', 
                rightOffset: 12, 
                barSpacing: 8, 
                fixLeftEdge: true, 
                fixRightEdge: true,
                borderVisible: true
            },
            rightPriceScale: { 
                borderColor: '#27272a', 
                scaleMargins: { top: 0.1, bottom: 0.1 },
                borderVisible: true,
                entireTextOnly: true
            },
            crosshair: {
                mode: 1,
            },
        });
        
        const series = chart.addSeries(CandlestickSeries, { 
            upColor: '#2ebd85', 
            downColor: '#f6465d', 
            borderVisible: false, 
            wickUpColor: '#2ebd85', 
            wickDownColor: '#f6465d',
            priceFormat: {
                type: 'price',
                precision: 4,
                minMove: 0.0001,
            }
        });
        
        chartRef.current = chart;
        seriesRef.current = series;

        // Fetch chart data from Binance
        const fetchInitialData = async () => {
             try {
                const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${currentSymbol}USDT&interval=${timeframe}&limit=150`);
                const data = await res.json();
                const candles = data.map(d => ({ 
                    time: d[0] / 1000, 
                    open: parseFloat(d[1]), 
                    high: parseFloat(d[2]), 
                    low: parseFloat(d[3]), 
                    close: parseFloat(d[4]) 
                }));
                series.setData(candles);
                
                // Auto scale time scale to fit data
                chart.timeScale().fitContent();
             } catch(e) {
                 console.error("Error fetching chart data:", e);
             }
        };
        
        fetchInitialData();

        // Handle chart resizing
        const resizeObserver = new ResizeObserver(entries => {
            if (entries.length === 0 || entries[0].target !== chartContainerRef.current) return;
            const newRect = entries[0].contentRect;
            chart.applyOptions({ width: newRect.width, height: newRect.height });
        });
        
        resizeObserver.observe(chartContainerRef.current);
        
        return () => { 
            resizeObserver.disconnect(); 
            chart.remove(); 
        };
    }, [currentSymbol, timeframe]);

    // Handle trade execution
    const handleTrade = () => {
        const price = parseFloat(priceInput);
        const amount = parseFloat(amountInput);
        if (!price || !amount) return;
        const total = price * amount;
        
        const EPSILON = 0.0001;

        if (tradeSide === 'buy') {
            if (total > wallet.usdt + EPSILON) return alert("Số dư USDT không đủ!");
            const newUsdt = Math.max(0, wallet.usdt - total);
            const newCoin = (wallet[currentSymbol.toLowerCase()] || 0) + amount;
            setWallet(prev => ({ ...prev, usdt: newUsdt, [currentSymbol.toLowerCase()]: newCoin }));
            
            // Add to trade history
            const tradeRecord = {
                id: Date.now(),
                symbol: currentSymbol,
                side: 'BUY',
                price: price,
                amount: amount,
                total: total,
                time: new Date().toLocaleTimeString('vi-VN'),
                date: new Date().toLocaleDateString('vi-VN'),
                type: orderType
            };
            setTradeHistory(prev => [tradeRecord, ...prev.slice(0, 49)]); // Keep last 50 trades
            
            // Add to volume for APT trades
            if (currentSymbol === 'APT') {
                setVolume(prev => prev + total);
            }
            
            alert(`✅ Đã mua ${amount} ${currentSymbol} với giá $${price}`);
        } else {
            const currentCoinBalance = wallet[currentSymbol.toLowerCase()] || 0;
            if (amount > currentCoinBalance + EPSILON) return alert(`Số dư ${currentSymbol} không đủ!`);
            const newUsdt = wallet.usdt + total;
            const newCoin = Math.max(0, currentCoinBalance - amount);
            setWallet(prev => ({ ...prev, usdt: newUsdt, [currentSymbol.toLowerCase()]: newCoin }));
            
            // Add to trade history
            const tradeRecord = {
                id: Date.now(),
                symbol: currentSymbol,
                side: 'SELL',
                price: price,
                amount: amount,
                total: total,
                time: new Date().toLocaleTimeString('vi-VN'),
                date: new Date().toLocaleDateString('vi-VN'),
                type: orderType
            };
            setTradeHistory(prev => [tradeRecord, ...prev.slice(0, 49)]); // Keep last 50 trades
            
            // Add to volume for APT trades
            if (currentSymbol === 'APT') {
                setVolume(prev => prev + total);
            }
            
            alert(`✅ Đã bán ${amount} ${currentSymbol} với giá $${price}`);
        }

        setAmountInput('');
        setSliderValue(0);
    };

    // Quick price buttons
    const quickPriceButtons = [0.5, 1, 2, 5];
    const handleQuickPrice = (multiplier) => {
        if (currentPrice) {
            const newPrice = tradeSide === 'buy' 
                ? currentPrice * (1 - multiplier/100)
                : currentPrice * (1 + multiplier/100);
            setPriceInput(newPrice.toFixed(4));
        }
    };

    return (
        <div className="w-full h-full flex flex-col bg-[#09090b]">
            <div className="flex-1 border-b border-zinc-800 grid grid-cols-1 lg:grid-cols-5">
                {/* CHART SECTION */}
                <div className="lg:col-span-3 flex flex-col border-r border-zinc-800 overflow-hidden">
                    <div className="h-10 px-4 flex items-center justify-between border-b border-zinc-800 bg-[#09090b] shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="relative group cursor-pointer">
                                <div className="flex items-center gap-1 font-bold text-lg hover:text-blue-500" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                                    {currentSymbol}/USDT <ChevronDown className="w-4 h-4 text-zinc-500"/>
                                </div>
                                {isMenuOpen && (
                                    <div className="absolute top-full left-0 mt-1 w-48 bg-[#1e2329] border border-zinc-700 rounded-lg shadow-xl py-1 z-50">
                                        {TOKENS.map(t => (
                                            <div 
                                                key={t.symbol} 
                                                onClick={() => {
                                                    setCurrentSymbol(t.symbol); 
                                                    setIsMenuOpen(false);
                                                }} 
                                                className="px-4 py-2 hover:bg-zinc-800 text-sm font-medium cursor-pointer flex justify-between items-center transition-colors"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className="w-5 h-5 rounded-full bg-zinc-700 flex items-center justify-center text-[10px] font-bold">
                                                        {t.symbol[0]}
                                                    </div>
                                                    <span>{t.symbol}</span>
                                                </div>
                                                <span className="text-zinc-500 text-xs">{t.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-lg font-bold ${priceChange >= 0 ? 'text-[#2ebd85]' : 'text-[#f6465d]'}`}>
                                    ${currentPrice.toFixed(3)}
                                </span>
                                
                                {/* 24H PRICE CHANGE */}
                                {isLoading24h ? (
                                    <div className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded animate-pulse">
                                        ...
                                    </div>
                                ) : (
                                    <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${
                                        priceChange24h >= 0 
                                            ? 'text-[#2ebd85] bg-[#2ebd85]/10' 
                                            : 'text-[#f6465d] bg-[#f6465d]/10'
                                    }`}>
                                        {priceChange24h >= 0 ? (
                                            <TrendingUp className="w-3 h-3" />
                                        ) : (
                                            <TrendingDown className="w-3 h-3" />
                                        )}
                                        {Math.abs(priceChange24h).toFixed(2)}%
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-1">
                            {TIMEFRAMES.map(tf => (
                                <button 
                                    key={tf.value} 
                                    onClick={() => setTimeframe(tf.value)} 
                                    className={`px-3 py-1 text-xs font-bold rounded transition-colors ${
                                        timeframe === tf.value ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                                    }`}
                                >
                                    {tf.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="flex-1 w-full h-full min-h-0 bg-[#09090b]" ref={chartContainerRef}></div>
                </div>

                {/* ORDER BOOK SECTION */}
                <div className="lg:col-span-1 hidden lg:flex flex-col border-r border-zinc-800 bg-[#09090b]">
                    <div className="h-10 px-3 flex items-center text-xs font-bold text-zinc-400 border-b border-zinc-800 shrink-0">
                        Sổ lệnh
                    </div>
                    <div className="px-3 py-2 flex justify-between text-[10px] text-zinc-500 font-bold uppercase shrink-0">
                        <span>Giá (USDT)</span>
                        <span>Số lượng ({currentSymbol})</span>
                    </div>
                    <div className="flex-1 overflow-hidden flex flex-col">
                        {/* ASKS (Bán) */}
                        <div className="flex-1 flex flex-col justify-end pb-1 gap-0.5">
                            {orderBookData.asks.slice().reverse().map((ask, i) => (
                                <div key={i} className="flex justify-between px-3 text-xs font-mono cursor-pointer hover:bg-zinc-800/50 relative group transition-colors">
                                    <div className="absolute right-0 top-0 h-full bg-[#f6465d]/10" style={{width: `${(ask.rawAmount / orderBookData.maxAskVol) * 100}%`}}></div>
                                    <span className="text-[#f6465d] relative z-10 font-medium">{ask.price}</span>
                                    <span className="text-zinc-400 relative z-10">{ask.amount}</span>
                                </div>
                            ))}
                        </div>
                        
                        {/* CURRENT PRICE IN ORDER BOOK */}
                        <div className="py-3 flex flex-col items-center justify-center gap-1 border-y border-zinc-800 bg-[#1e2329]/30 shrink-0">
                            <div className="flex items-center gap-2">
                                <span className={`text-base font-bold ${priceChange >= 0 ? 'text-[#2ebd85]' : 'text-[#f6465d]'}`}>
                                    ${currentPrice.toFixed(3)}
                                </span>
                                {isLoading24h ? (
                                    <div className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded animate-pulse">
                                        ...
                                    </div>
                                ) : (
                                    <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded ${
                                        priceChange24h >= 0 
                                            ? 'text-[#2ebd85] bg-[#2ebd85]/10' 
                                            : 'text-[#f6465d] bg-[#f6465d]/10'
                                    }`}>
                                        {priceChange24h >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        {Math.abs(priceChange24h).toFixed(2)}%
                                    </div>
                                )}
                            </div>
                            <div className="text-[10px] text-zinc-500">Spread: {(currentPrice * 0.0002).toFixed(4)}</div>
                        </div>
                        
                        {/* BIDS (Mua) */}
                        <div className="flex-1 flex flex-col pt-1 gap-0.5">
                            {orderBookData.bids.map((bid, i) => (
                                <div key={i} className="flex justify-between px-3 text-xs font-mono cursor-pointer hover:bg-zinc-800/50 relative group transition-colors">
                                    <div className="absolute right-0 top-0 h-full bg-[#2ebd85]/10" style={{width: `${(bid.rawAmount / orderBookData.maxBidVol) * 100}%`}}></div>
                                    <span className="text-[#2ebd85] relative z-10 font-medium">{bid.price}</span>
                                    <span className="text-zinc-400 relative z-10">{bid.amount}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* TRADE FORM SECTION */}
                <div className="lg:col-span-1 flex flex-col bg-[#09090b] border-l border-zinc-800">
                    <div className="flex border-b border-zinc-800 shrink-0">
                        <button 
                            onClick={() => switchSide('buy')} 
                            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${
                                tradeSide === 'buy' ? 'text-[#2ebd85] border-[#2ebd85] bg-[#2ebd85]/5' : 'text-zinc-500 border-transparent hover:text-zinc-300'
                            }`}
                        >
                            Mua/Long
                        </button>
                        <button 
                            onClick={() => switchSide('sell')} 
                            className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${
                                tradeSide === 'sell' ? 'text-[#f6465d] border-[#f6465d] bg-[#f6465d]/5' : 'text-zinc-500 border-transparent hover:text-zinc-300'
                            }`}
                        >
                            Bán/Short
                        </button>
                    </div>
                    
                    <div className="p-4 flex-1 overflow-y-auto">
                        {/* Order Type Selection */}
                        <div className="flex gap-1 mb-4 p-1 bg-zinc-900 rounded-lg">
                            {['limit', 'market'].map(type => (
                                <button
                                    key={type}
                                    onClick={() => setOrderType(type)}
                                    className={`flex-1 py-2 text-xs font-bold rounded transition-colors ${
                                        orderType === type 
                                            ? 'bg-zinc-700 text-white' 
                                            : 'text-zinc-500 hover:text-zinc-300'
                                    }`}
                                >
                                    {type === 'limit' ? 'Giới hạn' : 'Thị trường'}
                                </button>
                            ))}
                        </div>
                        
                        {orderType === 'limit' && (
                            <TradeInput 
                                label="Giá (USDT)" 
                                value={priceInput} 
                                onChange={(e) => setPriceInput(e.target.value)} 
                                unit="USDT" 
                            />
                        )}
                        
                        <TradeInput 
                            label="Số lượng" 
                            value={amountInput} 
                            onChange={handleAmountChange} 
                            unit={currentSymbol} 
                        />
                        
                        {/* Quick Price Buttons */}
                        {orderType === 'limit' && (
                            <div className="flex gap-2 mb-4">
                                {quickPriceButtons.map(multiplier => (
                                    <button
                                        key={multiplier}
                                        onClick={() => handleQuickPrice(multiplier)}
                                        className="flex-1 py-1 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded transition-colors"
                                    >
                                        {multiplier}%
                                    </button>
                                ))}
                            </div>
                        )}
                        
                        {/* Amount Slider */}
                        <div className="mb-6">
                            <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={sliderValue} 
                                onChange={handleSliderChange} 
                                className={`w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer ${
                                    tradeSide === 'buy' ? 'accent-[#2ebd85]' : 'accent-[#f6465d]'
                                }`} 
                            />
                            <div className="flex justify-between mt-2 text-[10px] text-zinc-500 font-mono">
                                <span>0%</span>
                                <span>25%</span>
                                <span>50%</span>
                                <span>75%</span>
                                <span>100%</span>
                            </div>
                        </div>
                        
                        {/* Trade Info */}
                        <div className="mb-4 space-y-2 p-3 bg-zinc-900/50 rounded-lg">
                            <div className="flex justify-between text-xs">
                                <span className="text-zinc-500">Khả dụng</span>
                                <span className="text-white font-medium">
                                    {tradeSide === 'buy' 
                                        ? `${wallet.usdt.toLocaleString('en-US', {maximumFractionDigits: 2})} USDT` 
                                        : `${(wallet[currentSymbol.toLowerCase()] || 0).toLocaleString('en-US', {maximumFractionDigits: 4})} ${currentSymbol}`
                                    }
                                </span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-zinc-500">Tổng</span>
                                <span className="text-white font-medium">
                                    ${(parseFloat(priceInput || 0) * parseFloat(amountInput || 0)).toFixed(2)} USDT
                                </span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-zinc-500">Phí (0.1%)</span>
                                <span className="text-zinc-400">
                                    ${((parseFloat(priceInput || 0) * parseFloat(amountInput || 0)) * 0.001).toFixed(4)}
                                </span>
                            </div>
                        </div>
                        
                        {/* Trade Button */}
                        {user ? (
                            <button 
                                onClick={handleTrade} 
                                disabled={!amountInput || parseFloat(amountInput) <= 0}
                                className={`w-full py-3 rounded font-bold text-sm text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed ${
                                    tradeSide === 'buy' ? 'bg-[#2ebd85] hover:bg-[#25a873]' : 'bg-[#f6465d] hover:bg-[#e53545]'
                                }`}
                            >
                                {tradeSide === 'buy' ? `Mua ${currentSymbol}` : `Bán ${currentSymbol}`}
                            </button>
                        ) : (
                            <button 
                                onClick={handleLogin} 
                                className="w-full py-3 bg-[#2ebd85] text-white font-bold rounded text-sm hover:bg-[#25a873] transition-colors"
                            >
                                Đăng nhập để giao dịch
                            </button>
                        )}

                        {/* TRADE HISTORY PANEL */}
                        <div className="mt-4">
                            <button 
                                onClick={() => setShowHistory(!showHistory)}
                                className="w-full flex items-center justify-between py-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                                <span className="font-bold">LỊCH SỬ GIAO DỊCH</span>
                                <History className={`w-3 h-3 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {showHistory && (
                                <div className="mt-2 border border-zinc-800 rounded-lg overflow-hidden">
                                    <div className="max-h-48 overflow-y-auto">
                                        {tradeHistory.length > 0 ? (
                                            tradeHistory.slice(0, 10).map(trade => (
                                                <div key={trade.id} className="flex justify-between items-center p-2 text-xs border-b border-zinc-800 last:border-b-0 hover:bg-zinc-800/30 transition-colors">
                                                    <div className={`font-bold ${trade.side === 'BUY' ? 'text-[#2ebd85]' : 'text-[#f6465d]'}`}>
                                                        {trade.side}
                                                    </div>
                                                    <div className="text-zinc-300 text-[11px]">
                                                        {trade.amount} {trade.symbol}
                                                    </div>
                                                    <div className="text-zinc-400 text-[11px]">
                                                        ${trade.price}
                                                    </div>
                                                    <div className="text-zinc-500 text-[10px]">
                                                        {trade.time}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="p-4 text-center text-zinc-500 text-xs">
                                                Chưa có giao dịch nào
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Trading;
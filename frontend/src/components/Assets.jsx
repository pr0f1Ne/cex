import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownLeft, RefreshCw, PieChart, Eye } from 'lucide-react';

const Assets = ({ user, wallet, currentPrice, setPage, openDeposit, openWithdraw }) => {
    const PRICES = { 'USDT': 1, 'APT': currentPrice, 'BTC': 92000, 'ETH': 3200, 'SOL': 145 };
    const assetsList = ['USDT', 'APT', 'BTC', 'ETH', 'SOL'].map(s => ({ symbol: s, balance: parseFloat(wallet[s.toLowerCase()]||0), price: PRICES[s]||0, value: parseFloat(wallet[s.toLowerCase()]||0) * (PRICES[s]||0) }));
    const total = assetsList.reduce((acc, c) => acc + c.value, 0);

    return (
        <div className="flex-1 bg-[#09090b] text-white overflow-y-auto p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-gradient-to-r from-[#1e2329] to-[#161a1e] p-8 rounded-2xl border border-zinc-800 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10"><Wallet className="w-64 h-64 text-white" /></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-zinc-400 mb-2"><span className="text-sm font-bold uppercase">Tổng số dư</span><Eye className="w-4 h-4 cursor-pointer"/></div>
                        <div className="flex items-baseline gap-2 mb-8"><span className="text-5xl font-mono font-bold text-white">{total.toLocaleString('en-US', {minimumFractionDigits: 2})}</span><span className="text-xl text-zinc-500 font-bold">USD</span></div>
                        <div className="flex gap-4">
                            <button onClick={openDeposit} className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg flex items-center gap-2"><ArrowDownLeft className="w-5 h-5"/> Nạp tiền</button>
                            <button onClick={openWithdraw} className="px-8 py-3 bg-zinc-700 hover:bg-zinc-600 text-white font-bold rounded-lg flex items-center gap-2"><ArrowUpRight className="w-5 h-5"/> Rút tiền</button>
                            <button onClick={()=>setPage('swap')} className="px-8 py-3 bg-zinc-700 hover:bg-zinc-600 text-white font-bold rounded-lg flex items-center gap-2"><RefreshCw className="w-5 h-5"/> Chuyển đổi</button>
                        </div>
                    </div>
                </div>
                <div className="bg-[#1e2329] rounded-xl border border-zinc-800 overflow-hidden">
                    <div className="p-6 border-b border-zinc-800"><h3 className="text-xl font-bold flex items-center gap-2"><PieChart className="w-5 h-5 text-zinc-400"/> Danh mục</h3></div>
                    <table className="w-full text-left">
                        <thead className="bg-zinc-900/50 text-zinc-500 text-xs uppercase"><tr><th className="p-4 pl-6">Coin</th><th className="p-4 text-right">Số dư</th><th className="p-4 text-right">Giá</th><th className="p-4 text-right">Giá trị</th><th className="p-4 text-right pr-6">Thao tác</th></tr></thead>
                        <tbody>
                            {assetsList.map(a => (
                                <tr key={a.symbol} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                                    <td className="p-4 pl-6 font-bold">{a.symbol}</td>
                                    <td className="p-4 text-right font-mono font-bold">{a.balance.toLocaleString()}</td>
                                    <td className="p-4 text-right font-mono text-zinc-400">${a.price.toLocaleString()}</td>
                                    <td className="p-4 text-right font-mono font-bold text-white">${a.value.toLocaleString(undefined, {maximumFractionDigits:2})}</td>
                                    <td className="p-4 text-right pr-6"><button onClick={()=>{if(a.symbol==='APT') setPage('trade'); else setPage('swap')}} className="text-yellow-500 hover:text-yellow-400 text-sm font-bold">Trade</button></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
export default Assets;
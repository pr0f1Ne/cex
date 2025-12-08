// src/constants.js

// ĐƯỜNG DẪN API BACKEND (Đảm bảo backend đang chạy ở port 5000)
export const API_URL = "http://localhost:5000/api";

export const TOKENS = [
  { symbol: 'APT', name: 'Aptos' },
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' }
];

export const TIMEFRAMES = [
  { value: '1m', label: '1m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' }
];

export const SWAP_TOKENS = ['USDT', 'APT', 'BTC', 'ETH', 'SOL'];

export const CONTRACT_CONFIG = {
    USDT: "0x5FbDB2315678afecb367f032d93F642f64180aa3", 
    APT:  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"
};

export const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)"
];

export const EARN_PRODUCTS = [
    { symbol: 'APT', name: 'Aptos', apr: 7.5, duration: 5 }, 
    { symbol: 'BTC', name: 'Bitcoin', apr: 1.2, duration: 5 },
    { symbol: 'ETH', name: 'Ethereum', apr: 2.5, duration: 5 },
    { symbol: 'USDT', name: 'Tether', apr: 10.0, duration: 5 }
];

export const getMockPrice = (symbol, currentPrice) => {
    if (symbol === 'USDT') return 1;
    if (symbol === 'APT') return currentPrice || 2.05;
    return 0;
};
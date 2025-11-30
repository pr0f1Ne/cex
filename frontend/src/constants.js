// Token configurations
export const TOKENS = [
  { symbol: 'APT', name: 'Aptos' },
  { symbol: 'BTC', name: 'Bitcoin' },
  { symbol: 'ETH', name: 'Ethereum' },
  { symbol: 'SOL', name: 'Solana' }
];

// Timeframe configurations
export const TIMEFRAMES = [
  { value: '1m', label: '1m' },
  { value: '5m', label: '5m' },
  { value: '15m', label: '15m' },
  { value: '1h', label: '1H' },
  { value: '4h', label: '4H' },
  { value: '1d', label: '1D' },
  { value: '1w', label: '1W' }
];

// Swap tokens
export const SWAP_TOKENS = ['USDT', 'APT', 'BTC', 'ETH', 'SOL'];

// Trading pairs
export const TRADING_PAIRS = [
  'APT/USDT',
  'BTC/USDT', 
  'ETH/USDT',
  'SOL/USDT'
];

// Mock data for development
export const MOCK_PRICES = {
  'APT': 2.05,
  'BTC': 92000,
  'ETH': 3200,
  'SOL': 180,
  'USDT': 1
};
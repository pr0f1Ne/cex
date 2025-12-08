import { ethers } from 'ethers';

export const generateDepositAddress = (userAddress, network) => {
    if (!userAddress) return "Vui lòng kết nối ví";

    // Tạo hash cố định dựa trên user + network
    const hash = ethers.keccak256(ethers.toUtf8Bytes(userAddress + network));

    switch (network) {
        case 'ERC20': // Ethereum / Polygon / Arbitrum
        case 'BEP20': // BSC
            // Lấy 40 ký tự hex cuối làm địa chỉ EVM
            return ethers.getAddress("0x" + hash.substring(26));
        
        case 'APTOS':
            // Aptos dài 64 ký tự hex
            return "0x" + hash.substring(2) + hash.substring(2, 34); 
            
        case 'TRC20': // Tron
            // Bắt đầu bằng T
            return "T" + hash.substring(2, 35).toUpperCase();
            
        case 'BTC': // Bitcoin Segwit
            return "bc1q" + hash.substring(2, 40).toLowerCase();
            
        case 'SOLANA':
            // Giả lập base58 (chỉ lấy hex cho đơn giản demo)
            return hash.substring(2, 46) + "Sol";

        default:
            return userAddress;
    }
};
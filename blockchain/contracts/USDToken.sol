// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19; // Thay đổi từ 0.8.20 thành 0.8.19

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract USDToken is ERC20, Ownable {
    constructor() ERC20("USD Token", "USDT") {
        _mint(msg.sender, 1000000 * 10 ** decimals());
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
    
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
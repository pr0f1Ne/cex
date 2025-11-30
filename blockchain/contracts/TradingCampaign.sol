// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19; // Thay đổi từ 0.8.20 thành 0.8.19

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract TradingCampaign is Ownable {
    uint256 public constant TARGET_VOLUME = 2000 * 10 ** 18; // 2000 USDT
    uint256 public constant REWARD_AMOUNT = 10 * 10 ** 18; // 10 USDT fixed reward
    
    mapping(address => uint256) public userVolume;
    mapping(address => bool) public hasClaimedReward;
    mapping(address => bool) public isCompleted;
    
    IERC20 public usdtToken;
    
    event VolumeAdded(address indexed user, uint256 amount);
    event RewardClaimed(address indexed user, uint256 amount);
    
    constructor(address _usdtToken) {
        usdtToken = IERC20(_usdtToken);
    }
    
    function addVolume(address user, uint256 volumeAmount) external onlyOwner {
        userVolume[user] += volumeAmount;
        
        if (userVolume[user] >= TARGET_VOLUME && !isCompleted[user]) {
            isCompleted[user] = true;
        }
        
        emit VolumeAdded(user, volumeAmount);
    }
    
    function claimReward() external {
        require(userVolume[msg.sender] >= TARGET_VOLUME, "Not enough volume");
        require(!hasClaimedReward[msg.sender], "Reward already claimed");
        
        require(usdtToken.transfer(msg.sender, REWARD_AMOUNT), "Transfer failed");
        hasClaimedReward[msg.sender] = true;
        
        emit RewardClaimed(msg.sender, REWARD_AMOUNT);
    }
    
    function getUserStatus(address user) external view returns (uint256 volume, bool completed, bool claimed) {
        return (userVolume[user], isCompleted[user], hasClaimedReward[user]);
    }
}
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  try {
    // Deploy USDT Token
    console.log("Deploying USDToken...");
    const USDToken = await ethers.getContractFactory("USDToken");
    const usdToken = await USDToken.deploy();
    await usdToken.deployed();
    console.log("USDToken deployed to:", usdToken.address);

    // Deploy APT Token
    console.log("Deploying APTToken...");
    const APTToken = await ethers.getContractFactory("APTToken");
    const aptToken = await APTToken.deploy();
    await aptToken.deployed();
    console.log("APTToken deployed to:", aptToken.address);

    // Deploy Trading Campaign
    console.log("Deploying TradingCampaign...");
    const TradingCampaign = await ethers.getContractFactory("TradingCampaign");
    const tradingCampaign = await TradingCampaign.deploy(usdToken.address);
    await tradingCampaign.deployed();
    console.log("TradingCampaign deployed to:", tradingCampaign.address);

    // Mint initial tokens
    console.log("Setting up initial tokens...");
    await usdToken.mint(deployer.address, ethers.utils.parseEther("10000"));
    await aptToken.mint(deployer.address, ethers.utils.parseEther("1000"));
    await usdToken.mint(tradingCampaign.address, ethers.utils.parseEther("1000"));

    // Save addresses
    const addresses = {
      USDT: usdToken.address,
      APT: aptToken.address,
      TRADING_CAMPAIGN: tradingCampaign.address,
      DEPLOYER: deployer.address
    };

    if (!fs.existsSync("./src")) {
      fs.mkdirSync("./src");
    }

    fs.writeFileSync(
      "./src/contract-addresses.json",
      JSON.stringify(addresses, null, 2)
    );

    console.log("\n=== DEPLOYMENT COMPLETED ===");
    console.log("USDToken:", usdToken.address);
    console.log("APTToken:", aptToken.address);
    console.log("TradingCampaign:", tradingCampaign.address);
    console.log("============================\n");

  } catch (error) {
    console.error("Deployment failed:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
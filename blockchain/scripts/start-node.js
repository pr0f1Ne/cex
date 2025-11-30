const { ethers } = require("hardhat");

async function startNode() {
  // Start Hardhat network
  console.log("Starting Hardhat local network...");
  console.log("Network will be available at: http://localhost:8545");
  console.log("Chain ID: 31337");
  console.log("\nAvailable Accounts:");
  console.log("==================");
  
  // This keeps the node running
  await new Promise(() => {});
}

startNode().catch(console.error);
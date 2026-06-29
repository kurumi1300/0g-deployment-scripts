require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const privateKey = process.env.PRIVATE_KEY;
const rpcUrl = process.env.RPC_URL;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.24",
  networks: {
    hardhat: {
      // Configuration for the local Hardhat Network
    },
    og_testnet_v3: {
      url: rpcUrl || "",
      accounts: privateKey ? [`0x${privateKey}`] : [],
      chainId: 16601, // Updated Chain ID for 0G Testnet V3
    },
  },
  // Optional: Specify etherscan API key if verification is needed later
  // etherscan: {
  //   apiKey: process.env.ETHERSCAN_API_KEY
  // }
};

require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();
const { OG_TESTNET_V3, loadEnv, buildAccounts } = require("../shared/config/network");

const { privateKey, rpcUrl } = loadEnv();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.24",
  networks: {
    hardhat: {
      // Configuration for the local Hardhat Network
    },
    og_testnet_v3: {
      url: rpcUrl || "",
      accounts: buildAccounts(privateKey),
      chainId: OG_TESTNET_V3.chainId,
    },
  },
};

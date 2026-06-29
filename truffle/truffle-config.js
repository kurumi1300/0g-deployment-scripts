require('dotenv').config();
const HDWalletProvider = require('@truffle/hdwallet-provider');
const { OG_TESTNET_V3, DEPLOYMENT_DEFAULTS, loadEnv } = require('../shared/config/network');

const { privateKey, rpcUrl } = loadEnv({ throwOnMissing: false });

module.exports = {
  contracts_directory: "../shared/contracts",

  networks: {
    og_testnet_v3: {
      provider: () => {
        const { privateKey: pk, rpcUrl: url } = loadEnv({ throwOnMissing: true });
        return new HDWalletProvider(pk, url);
      },
      network_id: OG_TESTNET_V3.chainId,
      gas: DEPLOYMENT_DEFAULTS.gas,
      confirmations: DEPLOYMENT_DEFAULTS.confirmations,
      timeoutBlocks: DEPLOYMENT_DEFAULTS.timeoutBlocks,
      skipDryRun: true,
    },
  },

  mocha: {},

  compilers: {
    solc: {
      version: "0.8.21",
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
      },
    },
  },
};

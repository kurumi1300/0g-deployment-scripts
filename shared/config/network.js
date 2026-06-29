/**
 * Shared network configuration and environment validation utilities
 * for the 0G Testnet V3 deployment scripts.
 *
 * NOTE: Each framework config must call require("dotenv").config() before
 * importing this module, since dotenv must resolve relative to the
 * framework's working directory.
 *
 * Usage:
 *   require("dotenv").config();
 *   const { OG_TESTNET_V3, loadEnv } = require('../shared/config/network');
 */

// 0G Testnet V3 network constants
const OG_TESTNET_V3 = {
  name: "0G-Galileo-Testnet",
  chainId: 16601,
  defaultRpcUrl: "https://evmrpc-testnet.0g.ai",
  symbol: "OG",
  explorer: "https://chainscan-galileo.0g.ai/",
};

// Default deployment parameters
const DEPLOYMENT_DEFAULTS = {
  initialSupply: 1_000_000,
  gas: 5500000,
  confirmations: 2,
  timeoutBlocks: 200,
};

/**
 * Load and validate required environment variables for deployment.
 * @param {object} [options]
 * @param {boolean} [options.requireRpcUrl=true] - Whether RPC_URL is required.
 * @param {boolean} [options.requirePrivateKey=true] - Whether PRIVATE_KEY is required.
 * @param {boolean} [options.throwOnMissing=false] - Throw instead of warn on missing vars.
 * @returns {{ privateKey: string|undefined, rpcUrl: string|undefined }}
 */
function loadEnv(options = {}) {
  const {
    requireRpcUrl = true,
    requirePrivateKey = true,
    throwOnMissing = false,
  } = options;

  const privateKey = process.env.PRIVATE_KEY;
  const rpcUrl = process.env.RPC_URL;

  if (requirePrivateKey && !privateKey) {
    const msg = "Please set your PRIVATE_KEY in the .env file";
    if (throwOnMissing) throw new Error(msg);
    console.warn(msg);
  }

  if (requireRpcUrl && !rpcUrl) {
    const msg = "Please set your RPC_URL in the .env file";
    if (throwOnMissing) throw new Error(msg);
    console.warn(msg);
  }

  return { privateKey, rpcUrl };
}

/**
 * Build accounts array for Hardhat-style network config.
 * Adds 0x prefix if not already present.
 * @param {string|undefined} privateKey
 * @returns {string[]}
 */
function buildAccounts(privateKey) {
  if (!privateKey) return [];
  const key = privateKey.startsWith("0x") ? privateKey : `0x${privateKey}`;
  return [key];
}

module.exports = {
  OG_TESTNET_V3,
  DEPLOYMENT_DEFAULTS,
  loadEnv,
  buildAccounts,
};

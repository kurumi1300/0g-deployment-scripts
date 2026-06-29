# Shared Utilities

This directory contains shared code used across all deployment frameworks (Hardhat, Truffle, Foundry).

## Structure

```
shared/
├── contracts/
│   └── MyToken.sol      # Canonical ERC20 token contract (single source of truth)
├── config/
│   └── network.js       # Network constants and env validation for JS frameworks
├── .env.example         # Template environment file for Hardhat/Truffle
└── README.md
```

## contracts/MyToken.sol

The single canonical implementation of the ERC20 token deployed by all frameworks. Changes to the contract only need to be made in one place.

## config/network.js

Exports:

- **`OG_TESTNET_V3`** — Network constants (chain ID, RPC URL, explorer, symbol)
- **`DEPLOYMENT_DEFAULTS`** — Default deployment parameters (initial supply, gas, confirmations)
- **`loadEnv(options)`** — Validates and returns `PRIVATE_KEY` and `RPC_URL` from environment
- **`buildAccounts(privateKey)`** — Formats private key for Hardhat-style account arrays

### Usage

```js
const { OG_TESTNET_V3, DEPLOYMENT_DEFAULTS, loadEnv, buildAccounts } = require('../shared/config/network');

const { privateKey, rpcUrl } = loadEnv();
```

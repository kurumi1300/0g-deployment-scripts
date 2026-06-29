# 0G Testnet V3 Deployment Script Examples

This repository provides example scripts for deploying a simple ERC20 token (`MyToken.sol`) to the 0G Testnet V3 (Chain ID: 16601) using popular development frameworks:

*   **[Truffle](./truffle/README.md)**
*   **[Hardhat](./hardhat/README.md)**
*   **[Foundry](./foundry/README.md)**

Each directory contains a self-contained example with specific setup and deployment instructions in its respective `README.md` file.

## Shared Utilities

Common code is centralized in the [`shared/`](./shared/README.md) directory:

*   **`shared/contracts/MyToken.sol`** — Single canonical contract source used by all frameworks
*   **`shared/config/network.js`** — Network constants (chain ID, RPC URL) and environment validation helpers for JS-based frameworks
*   **`shared/.env.example`** — Template environment variables file

This eliminates duplication and ensures changes to the contract or network configuration only need to be made once.

## Contract

The `MyToken.sol` contract is a basic ERC20 token with an initial supply minted to the deployer, using OpenZeppelin Contracts v5.0.2.

## Network Details

*   **Network Name:** 0G-Galileo-Testnet
*   **RPC URL:** https://evmrpc-testnet.0g.ai
*   **Chain ID:** 16601
*   **Token Symbol:** OG
*   **Explorer:** [Chainscan](https://chainscan-galileo.0g.ai/)

## General Requirements

*   Node.js/npm (for Truffle and Hardhat)
*   Foundry (for the Foundry example)
*   A private key for an account funded with 0G Testnet V3 tokens.

**Important:** Follow the instructions within each framework's directory (`truffle/`, `hardhat/`, `foundry/`) to set up environment variables (`.env` file) with your private key and the RPC URL.

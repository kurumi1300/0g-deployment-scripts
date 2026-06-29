# Hardhat Deployment Example for 0G Testnet V3

This directory contains an example of deploying an ERC20 token (`MyToken.sol`) to the 0G Testnet V3 (Chain ID: 16601) using Hardhat.

The contract source lives in [`../shared/contracts/`](../shared/contracts/) and network configuration uses [`../shared/config/network.js`](../shared/config/network.js).

## Prerequisites

*   Node.js and npm

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Create a `.env` file in this directory (`hardhat/.env`) by copying the shared example:
    ```bash
    cp ../shared/.env.example .env
    ```
3.  Edit the `.env` file and add your private key and the 0G Testnet V3 RPC URL:
    ```dotenv
    PRIVATE_KEY="YOUR_PRIVATE_KEY_HERE_WITHOUT_0x"
    RPC_URL="https://evmrpc-testnet.0g.ai"
    ```
    **Important:**
    *   Ensure the private key corresponds to an account with funds on the 0G Testnet V3.
    *   The private key should **not** have the `0x` prefix.

## Compilation

Compile the contracts:

```bash
npx hardhat compile
```

## Deployment

Deploy the `MyToken` contract to the 0G Testnet V3:

```bash
npx hardhat run scripts/deploy.js --network og_testnet_v3
```

Hardhat will output the transaction hash and the address of the deployed contract.

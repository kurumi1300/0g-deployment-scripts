# Foundry Deployment Example for 0G Testnet V3

This directory contains an example of deploying an ERC20 token (`MyToken.sol`) to the 0G Testnet V3 (Chain ID: 16601) using Foundry.

The contract source lives in [`../shared/contracts/`](../shared/contracts/) and is referenced via `foundry.toml`.

## Prerequisites

*   Foundry (follow installation instructions: https://book.getfoundry.sh/getting-started/installation)

## Setup

1.  **Manual Dependency Installation:**
    Since `forge install` requires a git repository and we initialized this with `--no-git`, dependencies need to be added manually.

    *   **OpenZeppelin Contracts:**
        ```bash
        # Ensure you are in the foundry/ directory
        mkdir -p lib/openzeppelin-contracts
        cd lib/openzeppelin-contracts
        # Download and extract version 5.0.2 (or your desired version)
        curl -L https://github.com/OpenZeppelin/openzeppelin-contracts/archive/refs/tags/v5.0.2.tar.gz | tar -xz --strip-components=1
        cd ../.. # Back to foundry/ directory
        ```

2.  **Environment Variables:**
    Create a `.env` file in this directory (`foundry/.env`) by copying the example:
    ```bash
    cp .env.example .env
    ```
    Edit the `.env` file:
    ```dotenv
    # Private key of the deployment account (WITH 0x prefix)
    PRIVATE_KEY="0xYOUR_PRIVATE_KEY_HERE"
    RPC_URL="https://evmrpc-testnet.0g.ai"
    ```
    **Important:** Ensure the private key corresponds to an account with funds on the 0G Testnet V3.

## Compilation

Compile the contracts and script:

```bash
forge build
```

## Deployment

Deploy the `MyToken` contract to the 0G Testnet V3:

```bash
forge script script/DeployMyToken.s.sol:DeployMyToken --rpc-url $RPC_URL --broadcast --legacy
```

Foundry will output the transaction details, including the deployed contract address.

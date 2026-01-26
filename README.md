# Decentralized Freelancing Platform

A blockchain-based platform connecting clients and freelancers, leveraging Ethereum smart contracts for secure, trustless interactions.

## Project Overview

This DApp addresses the core issues of traditional freelancing platforms:
*   **Trust Deadlock**: Solved by using smart contracts as escrow.
*   **Centralization Risks**: Eliminates single points of failure and central authority control.
*   **Fees**: Reduces transaction costs by removing high-commission intermediaries.

### How it Works

The core logic is implemented in the `FreelancingPlatform.sol` smart contract:
1.  **Offer Creation**: A **Client** creates a task offer and deposits the Ether amount into the contract (Escrow).
2.  **Acceptance**: A **Freelancer** accepts the offer, locking the commitment.
3.  **Submission**: The Freelancer submits the work (e.g., a URL).
4.  **Validation & Payment**: The Client reviews the work. Upon approval (`markAsDone`), the contract *automatically* transfers the locked funds to the Freelancer.
5.  **Dispute**: A basic mechanism allows flagging an offer if something goes wrong.

The **Frontend** (React + Vite) provides a user-friendly interface to interact with this contract via MetaMask.

---

## Deployment Guide

You can run the application either on a local blockchain (fast, free) or on the Sepolia testnet (public, realistic).

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16 or higher)
*   [MetaMask Extension](https://metamask.io/) installed in your browser.

### 1. Installation

Clone the repository and install dependencies for both the smart contract (backend) and the frontend.

**Root Directory (Hardhat & Smart Contracts):**
```bash
npm install
```

**Frontend Directory (React App):**
```bash
cd frontend
npm install
cd ..
```

---

### Option 1: Local Deployment (Recommended for Development)

Run a local blockchain on your machine.

**1. Start Local Node**
Open a terminal and run:
```bash
npx hardhat node
```
*Keep this terminal running.* It will list 20 test accounts with 10000 ETH each.

**2. Deploy Contract**
In a new terminal, deploy to localhost:
```bash
npx hardhat run scripts/deploy.js --network localhost
```

**3. Configure MetaMask**
*   Add a network: `Localhost 8545` (Chain ID: `31337`, RPC: `http://127.0.0.1:8545`).
*   Import an account using a private key from the `npx hardhat node` terminal.

---

### Option 2: Sepolia Testnet

Deploy to a public Ethereum test network.

**1. Prerequisites**
*   **Sepolia ETH**: Get testnet ETH from a [Faucet](https://sepoliafaucet.com/).
*   **RPC Provider**: Get an API Key from Alchemy or Infura.
    > **Why?** To interact with the blockchain (send transactions, read data), you need a node. Instead of running your own full node (which is heavy), services like Alchemy/Infura provide a remote node (RPC URL) that you can connect to.

**2. Configuration**
Create a `.env` file in the root directory:
```env
SEPOLIA_URL="https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY"
PRIVATE_KEY="YOUR_WALLET_PRIVATE_KEY"
```

**3. Deploy Contract**
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

**4. Configure MetaMask**
*   Switch to the **Sepolia** network.
*   Ensure the account used has Sepolia ETH.

---

### Run the Frontend

Once the contract is deployed (locally or on Sepolia), start the frontend:

```bash
cd frontend
npm run dev
```

Open your browser at the URL shown (usually `http://localhost:5173`).

---

## Technical Stack

*   **Smart Contract**: Solidity, Hardhat
*   **Frontend**: React, Vite, TailwindCSS
*   **Interaction**: Ethers.js, MetaMask

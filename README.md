# The Praise Board ☕

A trustless tip jar and supporter wall for Ifeoma, who keeps her city's bus timetables online for thousands of commuters. Commuters connect a wallet, send a small tip with a short note, and watch their name and message go up on a live wall of supporters — no platform, fees, or middleman.

## How it works

- **Smart Contract** (`contracts/PraiseBoard.sol`) accepts tips (`sendTip(string note)`), enforces a maximum note length of 280 bytes on-chain, and emits a `Tipped` event for every contribution.
- **Trustless Wall of Supporters**: Rebuilt directly from on-chain `Tipped` event logs — not a centralized backend or mutable contract array — ensuring Ifeoma and supporters can verify every single entry independently.
- **Admin Control**: Only the contract owner (Ifeoma's wallet) can execute `withdraw()` to claim accumulated funds.

## Stack

- **Smart Contract**: Solidity 0.8.24 + Hardhat
- **Frontend**: Next.js + Tailwind CSS
- **Web3 Integration**: ethers.js v6 + MetaMask
- **Network**: Deployed on Ethereum Sepolia via QuickNode

## Live deployment

- **Contract address:** `0xe694Ca22157dbB4Cf880408A5341CFd046eA8E73`
- **Network:** Ethereum Sepolia Testnet
- **Etherscan:** [View on Etherscan](https://sepolia.etherscan.io/address/0xe694Ca22157dbB4Cf880408A5341CFd046eA8E73)

## Running locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   Create a `.env` file with:
   ```env
   QUICKNODE_URL=your_quicknode_sepolia_url
   PRIVATE_KEY=your_burner_wallet_private_key
   ```

3. **Compile and Deploy**:
   ```bash
   npx hardhat compile
   npx hardhat run scripts/deploy.cjs --network sepolia
   ```

4. **Run Dev Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`, connect a Sepolia-funded wallet, and send a tip.

## Edge cases handled

- **Wrong network**: Prompts user to switch to Ethereum Sepolia.
- **Rejected wallet prompt**: Displays friendly status message when user cancels.
- **Failed transaction / Revert**: Handles revert states gracefully in UI.
- **Note length limit**: Enforced at 280 bytes on both frontend input and Solidity smart contract.
- **No wallet detected**: Prompts user to install MetaMask.

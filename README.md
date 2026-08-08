<img width="1580" height="909" alt="image" src="https://github.com/user-attachments/assets/a6cd70e7-a60b-4235-93b5-a92332f421b6" />


# Buy Ifeoma a Coffee ☕

A trustless tip jar for Ifeoma, who runs a free community bus-timetable site. Commuters connect a wallet, send a small tip with a note, and see it appear instantly on a public wall of supporters — no platform, fees, or middleman.

## How it works

- **Smart contract** (`contracts/BuyMeACoffee.sol`) stores every tip on-chain (sender, name, note, amount, timestamp) and emits a `NewTip` event.
- **Wall of Supporters** reads directly from the contract's `getTips()` — not a backend database — so every entry is verifiably real and Ifeoma doesn't need to trust anyone running the site.
- Only the contract owner (Ifeoma's wallet) can withdraw the accumulated balance.

## Stack

- Solidity + Hardhat
- Next.js + Tailwind CSS
- ethers.js + MetaMask
- Deployed on Ethereum Sepolia via QuickNode

## Live deployment

- **Contract address:** `PASTE_DEPLOYED_ADDRESS_HERE`
- **Network:** Sepolia testnet
- [View on Etherscan](https://sepolia.etherscan.io/address/PASTE_DEPLOYED_ADDRESS_HERE)

## Running locally

```bash
npm install
```

Create a `.env` file:
QUICKNODE_URL=your_quicknode_sepolia_url
PRIVATE_KEY=your_burner_wallet_private_key

Compile and deploy the contract:
```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

Paste the deployed address into `src/lib/contract.js`, then run the app:
```bash
npm run dev
```

Open `http://localhost:3000`, connect a Sepolia-funded wallet, and send a tip.

## Edge cases handled

- Wallet on the wrong network → prompts a switch to Sepolia
- Rejected wallet prompt / failed transaction → shown as a status message
- Note longer than 280 characters → rejected on both frontend and contract
- No wallet installed → prompts to install MetaMask

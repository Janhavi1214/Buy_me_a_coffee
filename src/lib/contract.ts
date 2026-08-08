import deployInfo from "./generated/praiseBoard.json";

// Deployed address + starting block come from env so they can differ per
// network/deploy without touching code. scripts/deploy.cjs prints both.
export const PRAISE_BOARD_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
  deployInfo.address ||
  "") as `0x${string}`;
export const HAS_DEPLOYED_ADDRESS = PRAISE_BOARD_ADDRESS.length === 42;

export const PRAISE_BOARD_DEPLOY_BLOCK = process.env.NEXT_PUBLIC_DEPLOY_BLOCK
  ? BigInt(process.env.NEXT_PUBLIC_DEPLOY_BLOCK)
  : deployInfo.deployBlock
  ? BigInt(deployInfo.deployBlock)
  : BigInt(0);

// Keep in sync with contracts/PraiseBoard.sol's MAX_NOTE_LENGTH.
export const MAX_NOTE_LENGTH = 280;

export const PRAISE_BOARD_ABI = deployInfo.abi;


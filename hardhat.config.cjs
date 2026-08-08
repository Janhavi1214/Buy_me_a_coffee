require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const QUICKNODE_SEPOLIA_URL = process.env.QUICKNODE_SEPOLIA_URL || process.env.QUICKNODE_URL || "";
const DEPLOYER_PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY || process.env.PRIVATE_KEY || "";

/** @type {import("hardhat/config").HardhatUserConfig} */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
    },
  },
  networks: {
    sepolia: {
      url: QUICKNODE_SEPOLIA_URL,
      // Hardhat needs a non-empty array even before you've set a real key,
      // otherwise `hardhat compile` fails just from loading this config.
      accounts: DEPLOYER_PRIVATE_KEY ? [DEPLOYER_PRIVATE_KEY] : [],
    },
  },
};

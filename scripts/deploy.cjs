const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    if (!deployer) {
        throw new Error(
            "No deployer account found — check DEPLOYER_PRIVATE_KEY in .env (must be funded with Sepolia test ETH)."
        );
    }

    console.log("Deploying with account:", deployer.address);
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

    const PraiseBoard = await hre.ethers.getContractFactory("PraiseBoard");
    const contract = await PraiseBoard.deploy();
    await contract.waitForDeployment();

    const address = await contract.getAddress();
    const deployTx = contract.deploymentTransaction();
    const receipt = await deployTx.wait();

    console.log("PraiseBoard deployed to:", address);
    console.log("Deploy block:", receipt.blockNumber);

    // Write the address + ABI + deploy block straight into the frontend so
    // src/lib/contract.ts doesn't need hand-editing after every deploy.
    const artifact = await hre.artifacts.readArtifact("PraiseBoard");
    const out = {
        address,
        deployBlock: receipt.blockNumber,
        network: hre.network.name,
        abi: artifact.abi,
    };

    const outDir = path.join(__dirname, "..", "src", "lib", "generated");
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
        path.join(outDir, "praiseBoard.json"),
        JSON.stringify(out, null, 2)
    );
    console.log("Wrote src/lib/generated/praiseBoard.json for the frontend.");

    console.log("\nAdd this to your README's deployed-address line:");
    console.log(`  ${hre.network.name}: ${address}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});

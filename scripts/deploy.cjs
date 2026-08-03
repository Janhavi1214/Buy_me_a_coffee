const hre = require("hardhat");

async function main() {
    const Factory = await hre.ethers.getContractFactory("BuyMeACoffee");
    const contract = await Factory.deploy();
    await contract.waitForDeployment();
    console.log("Deployed to:", await contract.getAddress());
}

main().catch((e) => { console.error(e); process.exitCode = 1; });
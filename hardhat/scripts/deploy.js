const hre = require("hardhat");
const { DEPLOYMENT_DEFAULTS } = require("../../shared/config/network");

async function main() {
  const initialSupply = hre.ethers.parseUnits(
    String(DEPLOYMENT_DEFAULTS.initialSupply),
    18
  );

  console.log("Deploying MyToken contract...");

  const MyToken = await hre.ethers.getContractFactory("MyToken");
  const myToken = await MyToken.deploy(initialSupply);

  const contractAddress = await myToken.getAddress();
  console.log(`MyToken deployed to: ${contractAddress}`);
  console.log(`Transaction hash: ${myToken.deploymentTransaction().hash}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

const hre = require("hardhat");

async function main() {
  if (!process.env.PRIVATE_KEY) {
    throw new Error("PRIVATE_KEY is not set in the .env file");
  }
  if (!process.env.RPC_URL) {
    throw new Error("RPC_URL is not set in the .env file");
  }

  const initialSupply = hre.ethers.parseUnits("1000000", 18); // 1,000,000 tokens with 18 decimals

  console.log("Deploying MyToken contract...");

  const MyToken = await hre.ethers.getContractFactory("MyToken");
  const myToken = await MyToken.deploy(initialSupply);

  await myToken.waitForDeployment();

  const contractAddress = await myToken.getAddress();
  console.log(`MyToken deployed to: ${contractAddress}`);
  console.log(`Transaction hash: ${myToken.deploymentTransaction().hash}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}); 
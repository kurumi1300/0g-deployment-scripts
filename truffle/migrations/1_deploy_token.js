const MyToken = artifacts.require("MyToken");

module.exports = function (deployer) {
  const initialSupply = 1000000; // Example initial supply
  return deployer.deploy(MyToken, initialSupply);
}; 
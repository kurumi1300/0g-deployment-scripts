const MyToken = artifacts.require("MyToken");
const { DEPLOYMENT_DEFAULTS } = require("../../shared/config/network");

module.exports = function (deployer) {
  deployer.deploy(MyToken, DEPLOYMENT_DEFAULTS.initialSupply);
};

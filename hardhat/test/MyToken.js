const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");
const { expect } = require("chai");

describe("MyToken", function () {
  async function deployMyTokenFixture() {
    const initialSupply = 1000000n; // 1,000,000 tokens (before decimals adjustment)
    const [owner, addr1, addr2] = await ethers.getSigners();

    const MyToken = await ethers.getContractFactory("MyToken");
    const myToken = await MyToken.deploy(initialSupply);

    const decimals = await myToken.decimals();
    const expectedTotalSupply = initialSupply * 10n ** BigInt(decimals);

    return { myToken, initialSupply, expectedTotalSupply, decimals, owner, addr1, addr2 };
  }

  describe("Deployment", function () {
    it("Should set the correct token name", async function () {
      const { myToken } = await loadFixture(deployMyTokenFixture);
      expect(await myToken.name()).to.equal("MyToken");
    });

    it("Should set the correct token symbol", async function () {
      const { myToken } = await loadFixture(deployMyTokenFixture);
      expect(await myToken.symbol()).to.equal("MTK");
    });

    it("Should have 18 decimals", async function () {
      const { myToken } = await loadFixture(deployMyTokenFixture);
      expect(await myToken.decimals()).to.equal(18);
    });

    it("Should mint the total supply to the deployer", async function () {
      const { myToken, expectedTotalSupply, owner } = await loadFixture(deployMyTokenFixture);
      expect(await myToken.balanceOf(owner.address)).to.equal(expectedTotalSupply);
    });

    it("Should set the total supply correctly", async function () {
      const { myToken, expectedTotalSupply } = await loadFixture(deployMyTokenFixture);
      expect(await myToken.totalSupply()).to.equal(expectedTotalSupply);
    });

    it("Should set the deployer as the owner", async function () {
      const { myToken, owner } = await loadFixture(deployMyTokenFixture);
      expect(await myToken.owner()).to.equal(owner.address);
    });
  });

  describe("Minting", function () {
    it("Should allow the owner to mint tokens", async function () {
      const { myToken, addr1 } = await loadFixture(deployMyTokenFixture);
      const mintAmount = ethers.parseUnits("500", 18);

      await myToken.mint(addr1.address, mintAmount);
      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount);
    });

    it("Should increase total supply after minting", async function () {
      const { myToken, expectedTotalSupply, addr1 } = await loadFixture(deployMyTokenFixture);
      const mintAmount = ethers.parseUnits("1000", 18);

      await myToken.mint(addr1.address, mintAmount);
      expect(await myToken.totalSupply()).to.equal(expectedTotalSupply + mintAmount);
    });

    it("Should revert when non-owner tries to mint", async function () {
      const { myToken, addr1, addr2 } = await loadFixture(deployMyTokenFixture);
      const mintAmount = ethers.parseUnits("100", 18);

      await expect(
        myToken.connect(addr1).mint(addr2.address, mintAmount)
      ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
    });

    it("Should allow minting to multiple addresses", async function () {
      const { myToken, addr1, addr2 } = await loadFixture(deployMyTokenFixture);
      const mintAmount1 = ethers.parseUnits("100", 18);
      const mintAmount2 = ethers.parseUnits("200", 18);

      await myToken.mint(addr1.address, mintAmount1);
      await myToken.mint(addr2.address, mintAmount2);

      expect(await myToken.balanceOf(addr1.address)).to.equal(mintAmount1);
      expect(await myToken.balanceOf(addr2.address)).to.equal(mintAmount2);
    });

    it("Should emit Transfer event on mint", async function () {
      const { myToken, addr1 } = await loadFixture(deployMyTokenFixture);
      const mintAmount = ethers.parseUnits("100", 18);

      await expect(myToken.mint(addr1.address, mintAmount))
        .to.emit(myToken, "Transfer")
        .withArgs(ethers.ZeroAddress, addr1.address, mintAmount);
    });
  });

  describe("ERC20 Transfers", function () {
    it("Should transfer tokens between accounts", async function () {
      const { myToken, owner, addr1 } = await loadFixture(deployMyTokenFixture);
      const transferAmount = ethers.parseUnits("100", 18);

      await myToken.transfer(addr1.address, transferAmount);
      expect(await myToken.balanceOf(addr1.address)).to.equal(transferAmount);
    });

    it("Should emit Transfer event", async function () {
      const { myToken, owner, addr1 } = await loadFixture(deployMyTokenFixture);
      const transferAmount = ethers.parseUnits("50", 18);

      await expect(myToken.transfer(addr1.address, transferAmount))
        .to.emit(myToken, "Transfer")
        .withArgs(owner.address, addr1.address, transferAmount);
    });

    it("Should fail if sender doesn't have enough tokens", async function () {
      const { myToken, addr1, addr2 } = await loadFixture(deployMyTokenFixture);
      const transferAmount = ethers.parseUnits("1", 18);

      await expect(
        myToken.connect(addr1).transfer(addr2.address, transferAmount)
      ).to.be.revertedWithCustomError(myToken, "ERC20InsufficientBalance");
    });

    it("Should update balances after transfers", async function () {
      const { myToken, owner, addr1, addr2, expectedTotalSupply } = await loadFixture(
        deployMyTokenFixture
      );
      const amount1 = ethers.parseUnits("100", 18);
      const amount2 = ethers.parseUnits("50", 18);

      await myToken.transfer(addr1.address, amount1);
      await myToken.connect(addr1).transfer(addr2.address, amount2);

      expect(await myToken.balanceOf(owner.address)).to.equal(expectedTotalSupply - amount1);
      expect(await myToken.balanceOf(addr1.address)).to.equal(amount1 - amount2);
      expect(await myToken.balanceOf(addr2.address)).to.equal(amount2);
    });
  });

  describe("Allowances", function () {
    it("Should approve tokens for delegated transfer", async function () {
      const { myToken, owner, addr1 } = await loadFixture(deployMyTokenFixture);
      const approveAmount = ethers.parseUnits("100", 18);

      await myToken.approve(addr1.address, approveAmount);
      expect(await myToken.allowance(owner.address, addr1.address)).to.equal(approveAmount);
    });

    it("Should emit Approval event", async function () {
      const { myToken, owner, addr1 } = await loadFixture(deployMyTokenFixture);
      const approveAmount = ethers.parseUnits("100", 18);

      await expect(myToken.approve(addr1.address, approveAmount))
        .to.emit(myToken, "Approval")
        .withArgs(owner.address, addr1.address, approveAmount);
    });

    it("Should handle transferFrom correctly", async function () {
      const { myToken, owner, addr1, addr2 } = await loadFixture(deployMyTokenFixture);
      const approveAmount = ethers.parseUnits("100", 18);
      const transferAmount = ethers.parseUnits("60", 18);

      await myToken.approve(addr1.address, approveAmount);
      await myToken.connect(addr1).transferFrom(owner.address, addr2.address, transferAmount);

      expect(await myToken.balanceOf(addr2.address)).to.equal(transferAmount);
      expect(await myToken.allowance(owner.address, addr1.address)).to.equal(
        approveAmount - transferAmount
      );
    });

    it("Should fail transferFrom if allowance is exceeded", async function () {
      const { myToken, owner, addr1, addr2 } = await loadFixture(deployMyTokenFixture);
      const approveAmount = ethers.parseUnits("50", 18);
      const transferAmount = ethers.parseUnits("100", 18);

      await myToken.approve(addr1.address, approveAmount);

      await expect(
        myToken.connect(addr1).transferFrom(owner.address, addr2.address, transferAmount)
      ).to.be.revertedWithCustomError(myToken, "ERC20InsufficientAllowance");
    });
  });

  describe("Ownership", function () {
    it("Should allow owner to transfer ownership", async function () {
      const { myToken, owner, addr1 } = await loadFixture(deployMyTokenFixture);

      await myToken.transferOwnership(addr1.address);
      expect(await myToken.owner()).to.equal(addr1.address);
    });

    it("Should prevent non-owners from transferring ownership", async function () {
      const { myToken, addr1, addr2 } = await loadFixture(deployMyTokenFixture);

      await expect(
        myToken.connect(addr1).transferOwnership(addr2.address)
      ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
    });

    it("Should allow owner to renounce ownership", async function () {
      const { myToken } = await loadFixture(deployMyTokenFixture);

      await myToken.renounceOwnership();
      expect(await myToken.owner()).to.equal(ethers.ZeroAddress);
    });

    it("Should prevent minting after ownership is renounced", async function () {
      const { myToken, addr1 } = await loadFixture(deployMyTokenFixture);
      const mintAmount = ethers.parseUnits("100", 18);

      await myToken.renounceOwnership();

      await expect(
        myToken.mint(addr1.address, mintAmount)
      ).to.be.revertedWithCustomError(myToken, "OwnableUnauthorizedAccount");
    });

    it("Should allow new owner to mint after ownership transfer", async function () {
      const { myToken, addr1, addr2 } = await loadFixture(deployMyTokenFixture);
      const mintAmount = ethers.parseUnits("100", 18);

      await myToken.transferOwnership(addr1.address);
      await myToken.connect(addr1).mint(addr2.address, mintAmount);

      expect(await myToken.balanceOf(addr2.address)).to.equal(mintAmount);
    });

    it("Should emit OwnershipTransferred event", async function () {
      const { myToken, owner, addr1 } = await loadFixture(deployMyTokenFixture);

      await expect(myToken.transferOwnership(addr1.address))
        .to.emit(myToken, "OwnershipTransferred")
        .withArgs(owner.address, addr1.address);
    });
  });
});

const MyToken = artifacts.require("MyToken");
const { BN, expectEvent, expectRevert } = require("@openzeppelin/test-helpers");
const { expect } = require("chai");

contract("MyToken", function (accounts) {
  const [owner, addr1, addr2] = accounts;
  const INITIAL_SUPPLY = new BN("1000000");
  const DECIMALS = new BN("18");
  const EXPECTED_TOTAL_SUPPLY = INITIAL_SUPPLY.mul(new BN("10").pow(DECIMALS));

  let token;

  beforeEach(async function () {
    token = await MyToken.new(INITIAL_SUPPLY, { from: owner });
  });

  describe("Deployment", function () {
    it("should set the correct token name", async function () {
      expect(await token.name()).to.equal("MyToken");
    });

    it("should set the correct token symbol", async function () {
      expect(await token.symbol()).to.equal("MTK");
    });

    it("should have 18 decimals", async function () {
      const decimals = await token.decimals();
      expect(decimals).to.be.bignumber.equal(DECIMALS);
    });

    it("should mint the total supply to the deployer", async function () {
      const balance = await token.balanceOf(owner);
      expect(balance).to.be.bignumber.equal(EXPECTED_TOTAL_SUPPLY);
    });

    it("should set the total supply correctly", async function () {
      const totalSupply = await token.totalSupply();
      expect(totalSupply).to.be.bignumber.equal(EXPECTED_TOTAL_SUPPLY);
    });

    it("should set the deployer as the owner", async function () {
      expect(await token.owner()).to.equal(owner);
    });
  });

  describe("Minting", function () {
    const mintAmount = new BN("500").mul(new BN("10").pow(DECIMALS));

    it("should allow the owner to mint tokens", async function () {
      await token.mint(addr1, mintAmount, { from: owner });
      const balance = await token.balanceOf(addr1);
      expect(balance).to.be.bignumber.equal(mintAmount);
    });

    it("should increase total supply after minting", async function () {
      await token.mint(addr1, mintAmount, { from: owner });
      const totalSupply = await token.totalSupply();
      expect(totalSupply).to.be.bignumber.equal(EXPECTED_TOTAL_SUPPLY.add(mintAmount));
    });

    it("should revert when non-owner tries to mint", async function () {
      await expectRevert(
        token.mint(addr2, mintAmount, { from: addr1 }),
        "Ownable: caller is not the owner"
      );
    });

    it("should allow minting to multiple addresses", async function () {
      const mintAmount1 = new BN("100").mul(new BN("10").pow(DECIMALS));
      const mintAmount2 = new BN("200").mul(new BN("10").pow(DECIMALS));

      await token.mint(addr1, mintAmount1, { from: owner });
      await token.mint(addr2, mintAmount2, { from: owner });

      expect(await token.balanceOf(addr1)).to.be.bignumber.equal(mintAmount1);
      expect(await token.balanceOf(addr2)).to.be.bignumber.equal(mintAmount2);
    });

    it("should emit Transfer event on mint", async function () {
      const receipt = await token.mint(addr1, mintAmount, { from: owner });
      expectEvent(receipt, "Transfer", {
        from: "0x0000000000000000000000000000000000000000",
        to: addr1,
        value: mintAmount,
      });
    });
  });

  describe("ERC20 Transfers", function () {
    const transferAmount = new BN("100").mul(new BN("10").pow(DECIMALS));

    it("should transfer tokens between accounts", async function () {
      await token.transfer(addr1, transferAmount, { from: owner });
      expect(await token.balanceOf(addr1)).to.be.bignumber.equal(transferAmount);
    });

    it("should emit Transfer event", async function () {
      const receipt = await token.transfer(addr1, transferAmount, { from: owner });
      expectEvent(receipt, "Transfer", {
        from: owner,
        to: addr1,
        value: transferAmount,
      });
    });

    it("should fail if sender doesn't have enough tokens", async function () {
      await expectRevert(
        token.transfer(addr2, transferAmount, { from: addr1 }),
        "ERC20: transfer amount exceeds balance"
      );
    });

    it("should update balances after transfers", async function () {
      const amount1 = new BN("100").mul(new BN("10").pow(DECIMALS));
      const amount2 = new BN("50").mul(new BN("10").pow(DECIMALS));

      await token.transfer(addr1, amount1, { from: owner });
      await token.transfer(addr2, amount2, { from: addr1 });

      expect(await token.balanceOf(owner)).to.be.bignumber.equal(
        EXPECTED_TOTAL_SUPPLY.sub(amount1)
      );
      expect(await token.balanceOf(addr1)).to.be.bignumber.equal(amount1.sub(amount2));
      expect(await token.balanceOf(addr2)).to.be.bignumber.equal(amount2);
    });
  });

  describe("Allowances", function () {
    const approveAmount = new BN("100").mul(new BN("10").pow(DECIMALS));

    it("should approve tokens for delegated transfer", async function () {
      await token.approve(addr1, approveAmount, { from: owner });
      expect(await token.allowance(owner, addr1)).to.be.bignumber.equal(approveAmount);
    });

    it("should emit Approval event", async function () {
      const receipt = await token.approve(addr1, approveAmount, { from: owner });
      expectEvent(receipt, "Approval", {
        owner: owner,
        spender: addr1,
        value: approveAmount,
      });
    });

    it("should handle transferFrom correctly", async function () {
      const transferAmount = new BN("60").mul(new BN("10").pow(DECIMALS));

      await token.approve(addr1, approveAmount, { from: owner });
      await token.transferFrom(owner, addr2, transferAmount, { from: addr1 });

      expect(await token.balanceOf(addr2)).to.be.bignumber.equal(transferAmount);
      expect(await token.allowance(owner, addr1)).to.be.bignumber.equal(
        approveAmount.sub(transferAmount)
      );
    });

    it("should fail transferFrom if allowance is exceeded", async function () {
      const transferAmount = new BN("200").mul(new BN("10").pow(DECIMALS));

      await token.approve(addr1, approveAmount, { from: owner });

      await expectRevert(
        token.transferFrom(owner, addr2, transferAmount, { from: addr1 }),
        "ERC20: insufficient allowance"
      );
    });
  });

  describe("Ownership", function () {
    it("should allow owner to transfer ownership", async function () {
      await token.transferOwnership(addr1, { from: owner });
      expect(await token.owner()).to.equal(addr1);
    });

    it("should prevent non-owners from transferring ownership", async function () {
      await expectRevert(
        token.transferOwnership(addr2, { from: addr1 }),
        "Ownable: caller is not the owner"
      );
    });

    it("should allow owner to renounce ownership", async function () {
      await token.renounceOwnership({ from: owner });
      expect(await token.owner()).to.equal("0x0000000000000000000000000000000000000000");
    });

    it("should prevent minting after ownership is renounced", async function () {
      const mintAmount = new BN("100").mul(new BN("10").pow(DECIMALS));
      await token.renounceOwnership({ from: owner });

      await expectRevert(
        token.mint(addr1, mintAmount, { from: owner }),
        "Ownable: caller is not the owner"
      );
    });

    it("should allow new owner to mint after ownership transfer", async function () {
      const mintAmount = new BN("100").mul(new BN("10").pow(DECIMALS));
      await token.transferOwnership(addr1, { from: owner });
      await token.mint(addr2, mintAmount, { from: addr1 });

      expect(await token.balanceOf(addr2)).to.be.bignumber.equal(mintAmount);
    });

    it("should emit OwnershipTransferred event", async function () {
      const receipt = await token.transferOwnership(addr1, { from: owner });
      expectEvent(receipt, "OwnershipTransferred", {
        previousOwner: owner,
        newOwner: addr1,
      });
    });
  });
});

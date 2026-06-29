// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/MyToken.sol";

contract MyTokenTest is Test {
    MyToken public token;
    address public owner;
    address public addr1;
    address public addr2;

    uint256 constant INITIAL_SUPPLY = 1_000_000;
    uint256 public expectedTotalSupply;

    function setUp() public {
        owner = address(this);
        addr1 = makeAddr("addr1");
        addr2 = makeAddr("addr2");

        token = new MyToken(INITIAL_SUPPLY);
        expectedTotalSupply = INITIAL_SUPPLY * 10 ** token.decimals();
    }

    // --- Deployment Tests ---

    function test_Name() public view {
        assertEq(token.name(), "MyToken");
    }

    function test_Symbol() public view {
        assertEq(token.symbol(), "MTK");
    }

    function test_Decimals() public view {
        assertEq(token.decimals(), 18);
    }

    function test_InitialSupplyMintedToDeployer() public view {
        assertEq(token.balanceOf(owner), expectedTotalSupply);
    }

    function test_TotalSupply() public view {
        assertEq(token.totalSupply(), expectedTotalSupply);
    }

    function test_OwnerIsDeployer() public view {
        assertEq(token.owner(), owner);
    }

    // --- Minting Tests ---

    function test_OwnerCanMint() public {
        uint256 mintAmount = 500 * 10 ** 18;
        token.mint(addr1, mintAmount);
        assertEq(token.balanceOf(addr1), mintAmount);
    }

    function test_MintIncreasesTotalSupply() public {
        uint256 mintAmount = 1000 * 10 ** 18;
        token.mint(addr1, mintAmount);
        assertEq(token.totalSupply(), expectedTotalSupply + mintAmount);
    }

    function test_NonOwnerCannotMint() public {
        uint256 mintAmount = 100 * 10 ** 18;
        vm.prank(addr1);
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("OwnableUnauthorizedAccount(address)")),
                addr1
            )
        );
        token.mint(addr2, mintAmount);
    }

    function test_MintToMultipleAddresses() public {
        uint256 mintAmount1 = 100 * 10 ** 18;
        uint256 mintAmount2 = 200 * 10 ** 18;

        token.mint(addr1, mintAmount1);
        token.mint(addr2, mintAmount2);

        assertEq(token.balanceOf(addr1), mintAmount1);
        assertEq(token.balanceOf(addr2), mintAmount2);
    }

    function test_MintEmitsTransferEvent() public {
        uint256 mintAmount = 100 * 10 ** 18;

        vm.expectEmit(true, true, false, true);
        emit IERC20.Transfer(address(0), addr1, mintAmount);
        token.mint(addr1, mintAmount);
    }

    // --- Transfer Tests ---

    function test_Transfer() public {
        uint256 transferAmount = 100 * 10 ** 18;
        token.transfer(addr1, transferAmount);
        assertEq(token.balanceOf(addr1), transferAmount);
    }

    function test_TransferEmitsEvent() public {
        uint256 transferAmount = 50 * 10 ** 18;

        vm.expectEmit(true, true, false, true);
        emit IERC20.Transfer(owner, addr1, transferAmount);
        token.transfer(addr1, transferAmount);
    }

    function test_TransferFailsWithInsufficientBalance() public {
        uint256 transferAmount = 1 * 10 ** 18;
        vm.prank(addr1);
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("ERC20InsufficientBalance(address,uint256,uint256)")),
                addr1,
                0,
                transferAmount
            )
        );
        token.transfer(addr2, transferAmount);
    }

    function test_TransferUpdatesBalances() public {
        uint256 amount1 = 100 * 10 ** 18;
        uint256 amount2 = 50 * 10 ** 18;

        token.transfer(addr1, amount1);

        vm.prank(addr1);
        token.transfer(addr2, amount2);

        assertEq(token.balanceOf(owner), expectedTotalSupply - amount1);
        assertEq(token.balanceOf(addr1), amount1 - amount2);
        assertEq(token.balanceOf(addr2), amount2);
    }

    // --- Allowance Tests ---

    function test_Approve() public {
        uint256 approveAmount = 100 * 10 ** 18;
        token.approve(addr1, approveAmount);
        assertEq(token.allowance(owner, addr1), approveAmount);
    }

    function test_ApproveEmitsEvent() public {
        uint256 approveAmount = 100 * 10 ** 18;

        vm.expectEmit(true, true, false, true);
        emit IERC20.Approval(owner, addr1, approveAmount);
        token.approve(addr1, approveAmount);
    }

    function test_TransferFrom() public {
        uint256 approveAmount = 100 * 10 ** 18;
        uint256 transferAmount = 60 * 10 ** 18;

        token.approve(addr1, approveAmount);

        vm.prank(addr1);
        token.transferFrom(owner, addr2, transferAmount);

        assertEq(token.balanceOf(addr2), transferAmount);
        assertEq(token.allowance(owner, addr1), approveAmount - transferAmount);
    }

    function test_TransferFromFailsWithInsufficientAllowance() public {
        uint256 approveAmount = 50 * 10 ** 18;
        uint256 transferAmount = 100 * 10 ** 18;

        token.approve(addr1, approveAmount);

        vm.prank(addr1);
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("ERC20InsufficientAllowance(address,uint256,uint256)")),
                addr1,
                approveAmount,
                transferAmount
            )
        );
        token.transferFrom(owner, addr2, transferAmount);
    }

    // --- Ownership Tests ---

    function test_TransferOwnership() public {
        token.transferOwnership(addr1);
        assertEq(token.owner(), addr1);
    }

    function test_NonOwnerCannotTransferOwnership() public {
        vm.prank(addr1);
        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("OwnableUnauthorizedAccount(address)")),
                addr1
            )
        );
        token.transferOwnership(addr2);
    }

    function test_RenounceOwnership() public {
        token.renounceOwnership();
        assertEq(token.owner(), address(0));
    }

    function test_CannotMintAfterRenounce() public {
        uint256 mintAmount = 100 * 10 ** 18;
        token.renounceOwnership();

        vm.expectRevert(
            abi.encodeWithSelector(
                bytes4(keccak256("OwnableUnauthorizedAccount(address)")),
                owner
            )
        );
        token.mint(addr1, mintAmount);
    }

    function test_NewOwnerCanMint() public {
        uint256 mintAmount = 100 * 10 ** 18;
        token.transferOwnership(addr1);

        vm.prank(addr1);
        token.mint(addr2, mintAmount);
        assertEq(token.balanceOf(addr2), mintAmount);
    }

    function test_OwnershipTransferredEvent() public {
        vm.expectEmit(true, true, false, false);
        emit Ownable.OwnershipTransferred(owner, addr1);
        token.transferOwnership(addr1);
    }

    // --- Fuzz Tests ---

    function testFuzz_Mint(uint256 amount) public {
        amount = bound(amount, 0, type(uint256).max - expectedTotalSupply);
        token.mint(addr1, amount);
        assertEq(token.balanceOf(addr1), amount);
        assertEq(token.totalSupply(), expectedTotalSupply + amount);
    }

    function testFuzz_Transfer(uint256 amount) public {
        amount = bound(amount, 0, expectedTotalSupply);
        token.transfer(addr1, amount);
        assertEq(token.balanceOf(addr1), amount);
        assertEq(token.balanceOf(owner), expectedTotalSupply - amount);
    }
}

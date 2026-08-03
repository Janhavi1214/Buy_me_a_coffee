// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract BuyMeACoffee {
    struct Tip {
        address from;
        string name;
        string message;
        uint256 amount;
        uint256 timestamp;
    }

    Tip[] private tips;
    address public immutable owner;
    uint256 public constant MAX_MESSAGE_LENGTH = 280;

    event NewTip(address indexed from, string name, string message, uint256 amount, uint256 timestamp);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function tip(string calldata name, string calldata message) external payable {
        require(msg.value > 0, "Tip must be > 0");
        require(bytes(name).length > 0, "Name required");
        require(bytes(message).length <= MAX_MESSAGE_LENGTH, "Message too long");

        tips.push(Tip(msg.sender, name, message, msg.value, block.timestamp));
        emit NewTip(msg.sender, name, message, msg.value, block.timestamp);
    }

    function getTips() external view returns (Tip[] memory) {
        return tips;
    }

    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "Nothing to withdraw");
        (bool sent, ) = owner.call{value: balance}("");
        require(sent, "Withdraw failed");
    }
}
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title PraiseBoard
/// @notice Lets anyone send Ifeoma a tip with a short note. The supporter
/// wall is meant to be rebuilt entirely from the Tipped events this
/// contract emits — nothing here is meant to be trusted as a getter for
/// display data; the event log IS the record.
contract PraiseBoard {
    /// @notice Deployer / recipient. Fixed at deploy time, never reassignable.
    address public immutable owner;

    /// @notice Notes longer than this are rejected on-chain, not just in the UI.
    uint256 public constant MAX_NOTE_LENGTH = 280;

    /// @dev Reentrancy lock for withdraw().
    bool private locked;

    event Tipped(address indexed from, uint256 amount, string note, uint256 timestamp);
    event Withdrawn(address indexed to, uint256 amount);

    error NotOwner();
    error Reentrant();
    error ZeroTip();
    error NoteTooLong();
    error NothingToWithdraw();
    error TransferFailed();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier nonReentrant() {
        if (locked) revert Reentrant();
        locked = true;
        _;
        locked = false;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Send a tip with a short note. Reverts if no value is sent
    /// or the note exceeds MAX_NOTE_LENGTH bytes.
    function sendTip(string calldata note) external payable {
        if (msg.value == 0) revert ZeroTip();
        if (bytes(note).length > MAX_NOTE_LENGTH) revert NoteTooLong();

        // msg.sender / msg.value are read directly into the event — neither
        // is caller-suppliable, so the log can be trusted as the record.
        emit Tipped(msg.sender, msg.value, note, block.timestamp);
    }

    /// @notice Owner-only withdrawal of the full contract balance.
    /// State (the reentrancy lock) is set before the external call, and the
    /// balance is re-read fresh each time so nothing can be drained twice.
    function withdraw() external onlyOwner nonReentrant {
        uint256 amount = address(this).balance;
        if (amount == 0) revert NothingToWithdraw();

        (bool success, ) = payable(owner).call{value: amount}("");
        if (!success) revert TransferFailed();

        emit Withdrawn(owner, amount);
    }

    /// @notice Lets the contract receive plain ETH transfers too (not
    /// required by the spec, but avoids stranding funds sent without
    /// calling sendTip).
    receive() external payable {}
}

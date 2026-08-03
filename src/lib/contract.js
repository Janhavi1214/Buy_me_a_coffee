export const CONTRACT_ADDRESS = "0xd30D34586750270FA6d37008f6AfDE2672a70C43";
export const CONTRACT_ABI = [
    "function tip(string name, string message) external payable",
    "function getTips() external view returns (tuple(address from, string name, string message, uint256 amount, uint256 timestamp)[])",
    "function owner() external view returns (address)",
    "function withdraw() external",
];
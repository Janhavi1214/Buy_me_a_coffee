"use client";
import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../lib/contract";

const SEPOLIA_CHAIN_ID = "0xaa36a7";

export default function Home() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("0.001");
  const [tips, setTips] = useState([]);
  const [status, setStatus] = useState("");
  const [isOwner, setIsOwner] = useState(false);

  const getContract = useCallback(async (needSigner) => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signerOrProvider = needSigner ? await provider.getSigner() : provider;
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signerOrProvider);
  }, []);

  const loadTips = useCallback(async () => {
    try {
      const contract = await getContract(false);
      const raw = await contract.getTips();
      setTips(raw.map((t) => ({
        from: t.from, name: t.name, message: t.message,
        amount: ethers.formatEther(t.amount), timestamp: Number(t.timestamp),
      })).reverse());
    } catch (e) { console.error(e); }
  }, [getContract]);

  const checkOwner = useCallback(async (addr) => {
    try {
      const contract = await getContract(false);
      const owner = await contract.owner();
      setIsOwner(owner.toLowerCase() === addr.toLowerCase());
    } catch (e) { }
  }, [getContract]);

  useEffect(() => {
    loadTips();
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (a) => setAccount(a[0] || null));
      window.ethereum.on("chainChanged", (id) => setChainId(id));
    }
  }, [loadTips]);

  useEffect(() => { if (account) checkOwner(account); }, [account, checkOwner]);

  async function connectWallet() {
    if (!window.ethereum) return setStatus("Install MetaMask first");
    try {
      const accs = await window.ethereum.request({ method: "eth_requestAccounts" });
      const id = await window.ethereum.request({ method: "eth_chainId" });
      setAccount(accs[0]); setChainId(id);
    } catch (e) {
      setStatus(e.code === 4001 ? "Connection rejected" : "Failed to connect");
    }
  }

  async function switchNetwork() {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
    } catch (e) { setStatus("Switch to Sepolia manually in your wallet"); }
  }

  async function sendTip(e) {
    e.preventDefault();
    setStatus("");
    if (!account) return setStatus("Connect wallet first");
    if (chainId !== SEPOLIA_CHAIN_ID) return setStatus("Switch to Sepolia first");
    if (!name.trim()) return setStatus("Name required");
    if (message.length > 280) return setStatus("Message too long (max 280 chars)");
    if (!amount || Number(amount) <= 0) return setStatus("Enter a valid amount");

    try {
      setStatus("Waiting for confirmation in wallet...");
      const contract = await getContract(true);
      const tx = await contract.tip(name, message, { value: ethers.parseEther(amount) });
      setStatus("Transaction pending...");
      await tx.wait();
      setStatus("Tip confirmed!");
      setName(""); setMessage("");
      loadTips();
    } catch (e) {
      if (e.code === 4001) setStatus("Transaction rejected");
      else setStatus("Transaction failed");
    }
  }

  async function withdraw() {
    try {
      setStatus("Withdrawing...");
      const contract = await getContract(true);
      const tx = await contract.withdraw();
      await tx.wait();
      setStatus("Withdrawn!");
    } catch (e) { setStatus("Withdraw failed"); }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 to-orange-100 flex justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <span className="text-4xl">☕</span>
          <h1 className="text-3xl font-bold text-gray-800 mt-2">Buy Ifeoma a Coffee</h1>
          <p className="text-gray-500 text-sm mt-1">Support her bus timetable site — no middleman.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
          {!account ? (
            <button onClick={connectWallet} className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-lg transition">
              Connect Wallet
            </button>
          ) : (
            <p className="text-sm text-gray-600 mb-2">
              Connected: <span className="font-mono">{account.slice(0, 6)}...{account.slice(-4)}</span>
            </p>
          )}

          {account && chainId !== SEPOLIA_CHAIN_ID && (
            <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm mb-2">Wrong network. Please switch to Sepolia.</p>
              <button onClick={switchNetwork} className="text-sm bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-md">
                Switch to Sepolia
              </button>
            </div>
          )}

          {isOwner && (
            <button onClick={withdraw} className="w-full mt-3 bg-gray-800 hover:bg-gray-900 text-white text-sm font-medium py-2 rounded-lg">
              Withdraw balance (owner only)
            </button>
          )}

          <form onSubmit={sendTip} className="flex flex-col gap-3 mt-4">
            <input
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <textarea
              placeholder="A short note"
              maxLength={280}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <div className="flex items-center gap-2">
              <span className="text-gray-500 text-sm">ETH</span>
              <input
                type="number"
                step="0.0001"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
            <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-lg transition">
              Send Tip ☕
            </button>
          </form>

          {status && <p className="text-sm text-gray-600 mt-3 text-center">{status}</p>}
        </div>

        <h2 className="text-lg font-semibold text-gray-800 mb-3">Wall of Supporters</h2>
        <div className="space-y-3">
          {tips.length === 0 && <p className="text-gray-400 text-sm">No tips yet.</p>}
          {tips.map((t, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex justify-between items-baseline">
                <span className="font-semibold text-gray-800">{t.name}</span>
                <span className="text-amber-600 text-sm font-medium">{t.amount} ETH</span>
              </div>
              <p className="text-gray-600 text-sm mt-1">{t.message}</p>
              <p className="text-gray-400 text-xs mt-2">
                {t.from.slice(0, 6)}...{t.from.slice(-4)} — {new Date(t.timestamp * 1000).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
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
    <main style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Buy Ifeoma a Coffee ☕</h1>

      {!account ? (
        <button onClick={connectWallet}>Connect Wallet</button>
      ) : (
        <p>Connected: {account.slice(0, 6)}...{account.slice(-4)}</p>
      )}

      {account && chainId !== SEPOLIA_CHAIN_ID && (
        <div>
          <p>Wrong network. Please switch to Sepolia.</p>
          <button onClick={switchNetwork}>Switch to Sepolia</button>
        </div>
      )}

      {isOwner && <button onClick={withdraw}>Withdraw balance (owner only)</button>}

      <form onSubmit={sendTip} style={{ display: "flex", flexDirection: "column", gap: 8, margin: "20px 0" }}>
        <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
        <textarea placeholder="A short note" maxLength={280} value={message} onChange={(e) => setMessage(e.target.value)} />
        <input type="number" step="0.0001" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <button type="submit">Send Tip</button>
      </form>

      {status && <p>{status}</p>}

      <h2>Wall of Supporters</h2>
      {tips.length === 0 && <p>No tips yet.</p>}
      {tips.map((t, i) => (
        <div key={i} style={{ borderBottom: "1px solid #ddd", padding: "8px 0" }}>
          <strong>{t.name}</strong> tipped {t.amount} ETH
          <p>{t.message}</p>
          <small>{t.from.slice(0, 6)}...{t.from.slice(-4)} — {new Date(t.timestamp * 1000).toLocaleString()}</small>
        </div>
      ))}
    </main>
  );
}
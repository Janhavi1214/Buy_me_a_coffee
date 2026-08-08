"use client";

import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import {
  PRAISE_BOARD_ADDRESS,
  PRAISE_BOARD_ABI,
  PRAISE_BOARD_DEPLOY_BLOCK,
  HAS_DEPLOYED_ADDRESS,
  MAX_NOTE_LENGTH,
} from "../lib/contract";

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
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [activePreset, setActivePreset] = useState("1"); // "1", "3", "5", "custom"

  // Helper to instantiate contract instance
  const getContract = useCallback(async (needSigner) => {
    if (!window.ethereum) throw new Error("MetaMask is not installed");
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signerOrProvider = needSigner ? await provider.getSigner() : provider;
    return new ethers.Contract(PRAISE_BOARD_ADDRESS, PRAISE_BOARD_ABI, signerOrProvider);
  }, []);

  // Parse a tipped event log
  const parseTipLog = useCallback((logArgs, txHash) => {
    const [from, amountBig, note, timestampBig] = logArgs;
    return {
      from,
      amount: ethers.formatEther(amountBig),
      note,
      timestamp: Number(timestampBig),
      txHash,
    };
  }, []);

  // Load tips historical events
  const loadTipsFromLogs = useCallback(async () => {
    if (!HAS_DEPLOYED_ADDRESS) return;
    try {
      setIsLoadingLogs(true);
      const contract = await getContract(false);
      const filter = contract.filters.Tipped();
      const events = await contract.queryFilter(filter, PRAISE_BOARD_DEPLOY_BLOCK, "latest");
      
      const loaded = events.map((event) => {
        return parseTipLog(event.args, event.transactionHash);
      });
      
      // Sort newest first
      loaded.sort((a, b) => b.timestamp - a.timestamp);
      setTips(loaded);
    } catch (e) {
      console.error("Failed to load historical tips:", e);
    } finally {
      setIsLoadingLogs(false);
    }
  }, [getContract, parseTipLog]);

  // Check if connected address is the contract owner
  const checkOwner = useCallback(async (addr) => {
    if (!HAS_DEPLOYED_ADDRESS) return;
    try {
      const contract = await getContract(false);
      const owner = await contract.owner();
      setIsOwner(owner.toLowerCase() === addr.toLowerCase());
    } catch (e) {
      console.error("Failed to check owner:", e);
    }
  }, [getContract]);

  // Set up live event listeners
  useEffect(() => {
    if (!window.ethereum || !HAS_DEPLOYED_ADDRESS) return;

    let contractInstance;
    let active = true;

    async function setupSubscription() {
      try {
        contractInstance = await getContract(false);
        
        contractInstance.on("Tipped", (from, amount, note, timestamp, event) => {
          if (!active) return;
          const txHash = event.log?.transactionHash || event.transactionHash || "";
          
          setTips((prev) => {
            if (prev.some((t) => t.txHash === txHash)) return prev;
            const newTip = {
              from,
              amount: ethers.formatEther(amount),
              note,
              timestamp: Number(timestamp),
              txHash,
            };
            return [newTip, ...prev].sort((a, b) => b.timestamp - a.timestamp);
          });
        });
      } catch (err) {
        console.error("Subscription setup failed:", err);
      }
    }

    setupSubscription();

    return () => {
      active = false;
      if (contractInstance) {
        contractInstance.removeAllListeners("Tipped");
      }
    };
  }, [getContract]);

  // Initialize and load historical tips
  useEffect(() => {
    loadTipsFromLogs();
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (a) => setAccount(a[0] || null));
      window.ethereum.on("chainChanged", (id) => setChainId(id));
      
      // Get initial account and chainId
      window.ethereum.request({ method: "eth_accounts" }).then((a) => {
        if (a && a[0]) setAccount(a[0]);
      });
      window.ethereum.request({ method: "eth_chainId" }).then((id) => {
        setChainId(id);
      });
    }
  }, [loadTipsFromLogs]);

  // Check owner status when account changes
  useEffect(() => {
    if (account) {
      checkOwner(account);
    } else {
      setIsOwner(false);
    }
  }, [account, checkOwner]);

  // Preset button trigger
  const handlePresetSelect = (preset) => {
    setActivePreset(preset);
    if (preset === "1") setAmount("0.001");
    else if (preset === "3") setAmount("0.003");
    else if (preset === "5") setAmount("0.005");
  };

  async function connectWallet() {
    if (!window.ethereum) return setStatus("Install MetaMask first");
    try {
      setStatus("");
      const accs = await window.ethereum.request({ method: "eth_requestAccounts" });
      const id = await window.ethereum.request({ method: "eth_chainId" });
      setAccount(accs[0]);
      setChainId(id);
    } catch (e) {
      console.error("Connection failed:", e);
      if (e.code === 4001 || e.message?.includes("rejected")) {
        setStatus("Connection rejected by user.");
      } else {
        setStatus("Failed to connect wallet.");
      }
    }
  }

  async function switchNetwork() {
    try {
      setStatus("");
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: SEPOLIA_CHAIN_ID }],
      });
    } catch (e) {
      console.error("Switch network failed:", e);
      setStatus("Please switch to Sepolia manually in your wallet.");
    }
  }

  async function sendTip(e) {
    e.preventDefault();
    setStatus("");
    if (!account) return setStatus("Connect wallet first");
    if (chainId !== SEPOLIA_CHAIN_ID) return setStatus("Switch to Sepolia first");
    
    // Validate inputs
    const trimmedMsg = message.trim();
    const trimmedName = name.trim();
    const finalNote = trimmedName ? `${trimmedName}: ${trimmedMsg}` : trimmedMsg;

    if (!finalNote) return setStatus("Message or name is required");
    if (new Blob([finalNote]).size > MAX_NOTE_LENGTH) {
      return setStatus(`Note too long (max ${MAX_NOTE_LENGTH} bytes)`);
    }
    if (!amount || Number(amount) <= 0) return setStatus("Enter a valid amount of ETH");

    try {
      setStatus("Waiting for confirmation in wallet...");
      const contract = await getContract(true);
      
      const tx = await contract.sendTip(finalNote, {
        value: ethers.parseEther(amount),
      });

      setStatus("Transaction pending on-chain...");
      const receipt = await tx.wait();

      // Explicitly inspect status field of the transaction receipt (Test Case 9)
      if (!receipt || receipt.status !== 1) {
        throw new Error("Transaction reverted on-chain");
      }

      setStatus("Tip confirmed! Thank you.");
      setName("");
      setMessage("");

      // Reconcile immediately using decoded logs from receipt (Test Case 1)
      if (receipt.logs) {
        for (const log of receipt.logs) {
          try {
            const parsedLog = contract.interface.parseLog({
              topics: [...log.topics],
              data: log.data,
            });
            if (parsedLog && parsedLog.name === "Tipped") {
              const parsed = parseTipLog(parsedLog.args, receipt.hash || log.transactionHash);
              setTips((prev) => {
                if (prev.some((t) => t.txHash === parsed.txHash)) return prev;
                return [parsed, ...prev].sort((a, b) => b.timestamp - a.timestamp);
              });
            }
          } catch (err) {
            // Log might belong to another event/contract
          }
        }
      }
    } catch (e) {
      console.error("Tip execution failed:", e);
      // Explicitly separate rejected wallet prompt from other errors (Test Case 8)
      if (
        e.code === 4001 ||
        e.code === "ACTION_REJECTED" ||
        e.message?.toLowerCase().includes("rejected") ||
        e.message?.toLowerCase().includes("user denied")
      ) {
        setStatus("Transaction rejected by user.");
      } else if (e.message === "Transaction reverted on-chain") {
        setStatus("Transaction reverted on-chain. Tip was not sent.");
      } else {
        setStatus(`Transaction failed: ${e.reason || e.message || "Unknown error"}`);
      }
    }
  }

  async function withdraw() {
    try {
      setStatus("Withdrawing...");
      const contract = await getContract(true);
      const tx = await contract.withdraw();
      
      setStatus("Withdraw transaction pending...");
      const receipt = await tx.wait();

      if (!receipt || receipt.status !== 1) {
        throw new Error("Transaction reverted on-chain");
      }

      setStatus("Contract balance withdrawn successfully!");
    } catch (e) {
      console.error("Withdrawal failed:", e);
      if (
        e.code === 4001 ||
        e.code === "ACTION_REJECTED" ||
        e.message?.toLowerCase().includes("rejected")
      ) {
        setStatus("Withdraw rejected by user.");
      } else if (e.message === "Transaction reverted on-chain") {
        setStatus("Withdraw transaction reverted on-chain.");
      } else {
        setStatus(`Withdraw failed: ${e.reason || e.message || "Unknown error"}`);
      }
    }
  }

  // Parse event note to separate name and message if applicable
  function getDisplayContent(note) {
    if (!note) return { displayName: "Supporter", displayMsg: "" };
    const match = note.match(/^([^:]+):\s*(.*)$/);
    if (match) {
      return { displayName: match[1], displayMsg: match[2] };
    }
    return { displayName: "Supporter", displayMsg: note };
  }

  // Generates unique, soft-colored avatar background based on sender address
  function getAvatarColor(address) {
    const colors = [
      "bg-amber-500/10 text-[#FFDD57] border-[#FFDD57]/20",
      "bg-orange-500/10 text-orange-400 border-orange-400/20",
      "bg-emerald-500/10 text-emerald-400 border-emerald-400/20",
      "bg-rose-500/10 text-rose-400 border-rose-400/20",
      "bg-purple-500/10 text-purple-400 border-purple-400/20",
      "bg-cyan-500/10 text-cyan-400 border-cyan-400/20",
    ];
    if (!address) return colors[0];
    const index = parseInt(address.slice(2, 6), 16) % colors.length;
    return colors[index];
  }

  return (
    <main className="min-h-screen bg-[#0C0705] text-[#FFF8F0] relative overflow-hidden font-sans pb-24 selection:bg-[#FFDD57]/30 selection:text-white">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-gradient-to-tr from-[#3D2214]/40 to-transparent rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-15%] w-[500px] h-[500px] bg-gradient-to-bl from-[#FFDD57]/10 to-transparent rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-xl mx-auto px-4 pt-12 md:pt-20 relative z-10">
        {/* Header Hero */}
        <div className="text-center mb-12 flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 bg-[#FFDD57]/10 border border-[#FFDD57]/20 rounded-full px-3.5 py-1 text-xs font-bold text-[#FFDD57] uppercase tracking-wider mb-6 animate-pulse">
            ⚡ Decentralized Tips
          </div>
          
          <div className="w-20 h-20 bg-gradient-to-b from-[#3D2214] to-[#1A0E08] rounded-[2rem] shadow-2xl border border-[#FFDD57]/20 flex items-center justify-center text-4xl mb-5 hover:rotate-6 transition-transform duration-300 cursor-default">
            ☕
          </div>
          
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#FFDD57] via-[#FFF4D5] to-[#FFA247]">
            The Praise Board
          </h1>
          <p className="text-[#8B7355] text-sm md:text-base mt-3 max-w-md leading-relaxed font-semibold">
            Buy Ifeoma a coffee and post a message of appreciation on her live wall. No fees, no middlemen.
          </p>
        </div>

        {/* Connection & Actions Box */}
        <div className="bg-white/[0.02] backdrop-blur-xl rounded-[2rem] border border-white/[0.05] p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] transition-all hover:border-white/[0.08] hover:shadow-[0_25px_60px_rgba(0,0,0,0.4)]">
          <div className="flex flex-col gap-4">
            {!account ? (
              <button
                onClick={connectWallet}
                className="w-full bg-gradient-to-r from-[#FFDD57] to-[#FFB347] hover:shadow-[0_0_20px_rgba(255,221,87,0.3)] active:scale-[0.98] text-[#3D2C1E] font-extrabold py-4 px-6 rounded-2xl transition duration-200 cursor-pointer text-center text-sm md:text-base"
              >
                🔌 Connect Wallet
              </button>
            ) : (
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white/[0.02] border border-white/[0.04] p-4 rounded-2xl">
                <div>
                  <p className="text-[10px] text-[#8B7355] font-bold uppercase tracking-wider">
                    Connected Wallet
                  </p>
                  <p className="text-sm font-mono font-bold text-[#FFDD57] mt-0.5">
                    {account.slice(0, 8)}...{account.slice(-6)}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Connected
                </span>
              </div>
            )}

            {account && chainId !== SEPOLIA_CHAIN_ID && (
              <div className="bg-rose-500/10 border border-rose-500/20 rounded-2xl p-4 flex flex-col gap-2">
                <p className="text-rose-400 text-xs md:text-sm font-semibold">
                  Wrong network detected. Please connect to Ethereum Sepolia to proceed.
                </p>
                <button
                  onClick={switchNetwork}
                  className="bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition duration-200 cursor-pointer shadow-sm w-fit"
                >
                  Switch to Sepolia Network
                </button>
              </div>
            )}

            {isOwner && (
              <button
                onClick={withdraw}
                className="w-full bg-[#FFF8F0] hover:bg-white active:scale-[0.98] text-[#3D2C1E] font-bold py-3.5 rounded-2xl transition duration-200 shadow-md cursor-pointer text-sm"
              >
                👑 Withdraw Tips (Admin Console)
              </button>
            )}
          </div>

          {/* Form */}
          {account && chainId === SEPOLIA_CHAIN_ID && (
            <form onSubmit={sendTip} className="flex flex-col gap-5 mt-6">
              <div className="h-px bg-white/[0.05] w-full"></div>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[#8B7355] uppercase tracking-wider">
                  Your Handle / Name
                </label>
                <input
                  type="text"
                  placeholder="Anonymous Supporter"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/[0.02] border border-white/[0.07] focus:border-[#FFDD57] focus:bg-white/[0.04] rounded-xl px-4 py-3 text-sm focus:outline-none font-medium text-[#FFF8F0] transition duration-200"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-[#8B7355] uppercase tracking-wider">
                  Short Appreciation Note
                </label>
                <textarea
                  placeholder="Thank you for providing the online timetables! You save us so much time every morning."
                  maxLength={MAX_NOTE_LENGTH}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                  className="w-full bg-white/[0.02] border border-white/[0.07] focus:border-[#FFDD57] focus:bg-white/[0.04] rounded-xl px-4 py-3 text-sm focus:outline-none resize-none font-medium text-[#FFF8F0] transition duration-200"
                />
                <span className="text-[9px] text-[#8B7355] text-right font-semibold">
                  {MAX_NOTE_LENGTH - new Blob([name.trim() ? `${name.trim()}: ${message.trim()}` : message.trim()]).size} bytes remaining
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-[#8B7355] uppercase tracking-wider">
                  Tip Amount (ETH)
                </label>
                
                {/* Preset Options */}
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[
                    { key: "1", label: "☕ ×1", eth: "0.001" },
                    { key: "3", label: "☕ ×3", eth: "0.003" },
                    { key: "5", label: "☕ ×5", eth: "0.005" },
                  ].map((p) => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => handlePresetSelect(p.key)}
                      className={`py-3 rounded-xl text-xs font-bold border transition duration-200 cursor-pointer ${
                        activePreset === p.key
                          ? "bg-[#FFDD57]/10 border-[#FFDD57] text-[#FFDD57] shadow-[0_0_15px_rgba(255,221,87,0.1)]"
                          : "bg-white/[0.02] border-white/[0.06] text-[#8B7355] hover:border-[#FFDD57]/30 hover:text-white"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => handlePresetSelect("custom")}
                    className={`py-3 rounded-xl text-xs font-bold border transition duration-200 cursor-pointer ${
                      activePreset === "custom"
                        ? "bg-[#FFDD57]/10 border-[#FFDD57] text-[#FFDD57] shadow-[0_0_15px_rgba(255,221,87,0.1)]"
                        : "bg-white/[0.02] border-white/[0.06] text-[#8B7355] hover:border-[#FFDD57]/30 hover:text-white"
                    }`}
                  >
                    ✏️ Custom
                  </button>
                </div>

                {/* Number Input (only editable if custom is selected) */}
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-[#8B7355] font-bold text-xs">
                    ETH
                  </span>
                  <input
                    type="number"
                    step="0.0001"
                    min="0.0001"
                    disabled={activePreset !== "custom"}
                    placeholder="0.001"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`w-full bg-white/[0.02] border border-white/[0.07] focus:border-[#FFDD57] rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none font-bold text-[#FFF8F0] transition duration-200 ${
                      activePreset !== "custom" ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-gradient-to-r from-[#FFDD57] to-[#FFB347] hover:shadow-[0_0_25px_rgba(255,221,87,0.3)] active:scale-[0.98] text-[#3D2C1E] font-extrabold py-4 rounded-2xl transition duration-200 cursor-pointer text-sm mt-3"
              >
                Send Tip & Post Note ☕
              </button>
            </form>
          )}

          {status && (
            <div className="mt-5 p-3.5 bg-[#FFDD57]/5 border border-[#FFDD57]/10 rounded-2xl flex items-center justify-center">
              <p className="text-xs font-semibold text-[#FFDD57] text-center tracking-wide leading-relaxed">
                {status}
              </p>
            </div>
          )}
        </div>

        {/* Supporters Wall Header */}
        <div className="flex items-center justify-between mb-6 mt-12 px-2">
          <h2 className="text-xl font-bold tracking-wide text-[#FFF8F0] flex items-center gap-2">
            <span>❤️</span> Wall of Supporters
          </h2>
          <span className="text-xs bg-white/[0.03] border border-white/[0.08] text-[#8B7355] font-extrabold px-3 py-1.5 rounded-full shadow-sm">
            {tips.length} {tips.length === 1 ? "Supporter" : "Supporters"}
          </span>
        </div>

        {/* Cards list */}
        <div className="space-y-4">
          {isLoadingLogs ? (
            <div className="bg-white/[0.02] rounded-2xl p-10 border border-dashed border-white/[0.07] text-center text-[#8B7355] font-bold text-xs uppercase tracking-wider">
              ⏳ Querying Ethereum Event Logs...
            </div>
          ) : tips.length === 0 ? (
            <div className="bg-white/[0.02] rounded-2xl p-10 border border-dashed border-white/[0.07] text-center text-[#8B7355] font-semibold text-sm">
              Be the first supporter! Send a tip and post your note above.
            </div>
          ) : (
            tips.map((t) => {
              const { displayName, displayMsg } = getDisplayContent(t.note);
              return (
                <div
                  key={t.txHash}
                  className="bg-white/[0.02] rounded-2xl border border-white/[0.05] p-5 hover:border-white/[0.09] hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)] hover:scale-[1.01] transition-all duration-200 flex gap-4"
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 uppercase tracking-widest border ${getAvatarColor(
                      t.from
                    )}`}
                  >
                    {displayName.slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-[#FFF8F0] text-sm truncate">
                        {displayName}
                      </h3>
                      <span className="text-xs bg-[#FFDD57]/10 border border-[#FFDD57]/20 text-[#FFDD57] px-2.5 py-0.5 rounded-full font-bold">
                        ☕ {t.amount} ETH
                      </span>
                    </div>

                    {displayMsg && (
                      <p className="text-sm text-[#8B7355] mt-2 font-medium leading-relaxed bg-[#FFF8F0]/[0.01] p-3 rounded-xl border border-white/[0.02] italic">
                        "{displayMsg}"
                      </p>
                    )}

                    <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-white/[0.04]">
                      <a
                        href={`https://sepolia.etherscan.io/tx/${t.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] font-mono text-[#8B7355] hover:text-[#FFDD57] transition flex items-center gap-1.5 truncate max-w-[220px]"
                      >
                        <span>🔗</span> Etherscan: {t.txHash.slice(0, 10)}...{t.txHash.slice(-8)}
                      </a>
                      <span className="text-[9px] text-[#8B7355] font-semibold">
                        {new Date(t.timestamp * 1000).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
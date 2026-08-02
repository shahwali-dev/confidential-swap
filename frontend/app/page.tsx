"use client";

import { useState, useEffect } from "react";
import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";
import { createEthersHandleClient } from "@iexec-nox/handle";
import { BrowserProvider, ethers } from "ethers";

// ERC-7984 ABI
const CONTRACT_ABI = [
  {
    inputs: [],
    name: "name",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "symbol",
    outputs: [{ type: "string" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "paused",
    outputs: [{ type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "to", type: "address" },
      { name: "encryptedAmount", type: "bytes" },
      { name: "inputProof", type: "bytes" },
    ],
    name: "mint",
    outputs: [{ name: "", type: "bytes32" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "from", type: "address" },
      { name: "encryptedAmount", type: "bytes" },
      { name: "inputProof", type: "bytes" },
    ],
    name: "burn",
    outputs: [{ name: "", type: "bytes32" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "pause",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "unpause",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

interface Transaction {
  hash: string;
  type: "mint" | "burn" | "pause" | "unpause";
  status: "pending" | "confirmed" | "failed";
  timestamp: number;
}

export default function Home() {
  // State
  const [account, setAccount] = useState<string>("");
  const [contractAddress, setContractAddress] = useState<string>("");
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [txStatus, setTxStatus] = useState<{
    type: "success" | "error" | "info" | null;
    message: string;
  }>({ type: null, message: "" });

  const [tokenName, setTokenName] = useState<string>("");
  const [tokenSymbol, setTokenSymbol] = useState<string>("");
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [tokenBalance, setTokenBalance] = useState<string>("");

  const [handleClient, setHandleClient] = useState<any>(null);
  const [signer, setSigner] = useState<any>(null);

  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Toast Notification
  const showToast = (type: "success" | "error" | "info", message: string) => {
    setTxStatus({ type, message });
    setTimeout(() => setTxStatus({ type: null, message: "" }), 5000);
  };

  // Initialize Nox Client
  const initNoxClient = async () => {
    if (!window.ethereum) {
      setTxStatus({ type: "error", message: "Please install MetaMask!" });
      return;
    }

    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      setSigner(signer);

      // ✅ Sepolia Gateway Config
      const client = await createEthersHandleClient(
        signer,
        {
          gatewayUrl: "https://gateway.sepolia.noxprotocol.io",
          smartContractAddress: "0x24Ef36Ec5b626D7DCD09a98F3083c2758F0F77bF",
          subgraphUrl: "https://api.sepolia.noxprotocol.io/subgraph"
        }
      );

      setHandleClient(client);
      setTxStatus({ type: "success", message: "Nox client ready!" });
    } catch {
      setTxStatus({ type: "error", message: "Failed to initialize Nox" });
    }
  };

  // Connect Wallet
  const connectWallet = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        setLoading(true);
        const accounts = await window.ethereum.request({
          method: "eth_requestAccounts",
        });
        setAccount(accounts[0]);
        setIsConnected(true);
        await initNoxClient();
        showToast("success", "Wallet connected!");
      } catch {
        showToast("error", "Failed to connect wallet");
      } finally {
        setLoading(false);
      }
    } else {
      showToast("error", "Please install MetaMask!");
    }
  };

  // Load Contract
  const loadContract = async () => {
    try {
      setLoading(true);

      const apiKey = process.env.NEXT_PUBLIC_INFURA_API_KEY;
      if (!apiKey) {
        showToast("error", "API Key not configured");
        return;
      }

      const address = contractAddress || process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
      if (!address) {
        showToast("error", "Contract address not configured");
        return;
      }

      const publicClient = createPublicClient({
        chain: sepolia,
        transport: http(`https://sepolia.infura.io/v3/${apiKey}`),
      });

      const [name, symbol, paused] = await Promise.all([
        publicClient.readContract({
          address: address as `0x${string}`,
          abi: CONTRACT_ABI,
          functionName: "name",
        }),
        publicClient.readContract({
          address: address as `0x${string}`,
          abi: CONTRACT_ABI,
          functionName: "symbol",
        }),
        publicClient.readContract({
          address: address as `0x${string}`,
          abi: CONTRACT_ABI,
          functionName: "paused",
        }),
      ]);

      setTokenName(name as string);
      setTokenSymbol(symbol as string);
      setIsPaused(paused as boolean);

      if (contractAddress !== address) {
        setContractAddress(address);
      }

      showToast("success", "Contract loaded!");
    } catch (error) {
      console.error("Load Contract Error:", error);
      showToast("error", "Failed to load contract");
    } finally {
      setLoading(false);
    }
  };

  // Mint Tokens
  const mintToken = async () => {
    if (!handleClient || !contractAddress) {
      showToast("error", "Connect wallet and load contract first");
      return;
    }

    setTxLoading(true);
    const txHash = `0x${Math.random().toString(16).slice(2, 10)}`;
    const newTx: Transaction = {
      hash: txHash,
      type: "mint",
      status: "pending",
      timestamp: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    try {
      const amount = BigInt(100);

      const { handle, handleProof } = await handleClient.encryptInput(
        amount,
        "uint256",
        contractAddress
      );

      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
      const tx = await contract.mint(account, handle, handleProof);
      await tx.wait();

      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "confirmed" } : t
        )
      );
      showToast("success", "Minted 100 tokens confidentially!");
      await loadContract();
    } catch (error) {
      console.error("Mint Error:", error);
      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "failed" } : t
        )
      );
      showToast("error", "Mint failed");
    } finally {
      setTxLoading(false);
    }
  };

  // Burn Tokens
  const burnToken = async () => {
    if (!handleClient || !contractAddress) {
      showToast("error", "Connect wallet and load contract first");
      return;
    }

    setTxLoading(true);
    const txHash = `0x${Math.random().toString(16).slice(2, 10)}`;
    const newTx: Transaction = {
      hash: txHash,
      type: "burn",
      status: "pending",
      timestamp: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    try {
      const amount = BigInt(50);

      const { handle, handleProof } = await handleClient.encryptInput(
        amount,
        "uint256",
        contractAddress
      );

      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
      const tx = await contract.burn(account, handle, handleProof);
      await tx.wait();

      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "confirmed" } : t
        )
      );
      showToast("success", "Burned 50 tokens confidentially!");
      await loadContract();
    } catch (error) {
      console.error("Burn Error:", error);
      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "failed" } : t
        )
      );
      showToast("error", "Burn failed");
    } finally {
      setTxLoading(false);
    }
  };

  // Pause
  const pauseContract = async () => {
    setTxLoading(true);
    const txHash = `0x${Math.random().toString(16).slice(2, 10)}`;
    const newTx: Transaction = {
      hash: txHash,
      type: "pause",
      status: "pending",
      timestamp: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    try {
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
      const tx = await contract.pause();
      await tx.wait();

      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "confirmed" } : t
        )
      );
      showToast("success", "Contract paused!");
      await loadContract();
    } catch (error) {
      console.error("Pause Error:", error);
      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "failed" } : t
        )
      );
      showToast("error", "Pause failed");
    } finally {
      setTxLoading(false);
    }
  };

  // Unpause
  const unpauseContract = async () => {
    setTxLoading(true);
    const txHash = `0x${Math.random().toString(16).slice(2, 10)}`;
    const newTx: Transaction = {
      hash: txHash,
      type: "unpause",
      status: "pending",
      timestamp: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);

    try {
      const contract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
      const tx = await contract.unpause();
      await tx.wait();

      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "confirmed" } : t
        )
      );
      showToast("success", "Contract unpaused!");
      await loadContract();
    } catch (error) {
      console.error("Unpause Error:", error);
      setTransactions((prev) =>
        prev.map((t) =>
          t.hash === txHash ? { ...t, status: "failed" } : t
        )
      );
      showToast("error", "Unpause failed");
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
            🔐 ConfidentialSwap
          </h1>
          <p className="text-gray-400 mt-3 text-lg">
            Confidential token built with{" "}
            <span className="text-blue-400 font-semibold">iExec Nox</span>
          </p>
          <p className="text-gray-500 text-sm mt-1">
            WTF Hackathon - Write The Future
          </p>
        </div>

        {/* Toast Notification */}
        {txStatus.type && (
          <div
            className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border ${txStatus.type === "success"
              ? "bg-green-500/90 border-green-400 text-white"
              : txStatus.type === "error"
                ? "bg-red-500/90 border-red-400 text-white"
                : "bg-blue-500/90 border-blue-400 text-white"
              }`}
          >
            {txStatus.message}
          </div>
        )}

        {/* Wallet Connect */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">Wallet</h2>
              <p className="text-gray-400 text-sm">
                {isConnected
                  ? `${account.slice(0, 6)}...${account.slice(-4)}`
                  : "Not connected"}
              </p>
            </div>
            <button
              onClick={connectWallet}
              disabled={loading}
              className={`px-8 py-3 rounded-xl font-semibold transition-all duration-300 ${isConnected
                ? "bg-green-500/20 text-green-400 border border-green-500/50"
                : "bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:scale-105"
                } disabled:opacity-50`}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Connecting...
                </span>
              ) : isConnected ? (
                "Connected"
              ) : (
                "Connect Wallet"
              )}
            </button>
          </div>
        </div>

        {/* Contract Address */}
        <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 mb-6">
          <h2 className="text-xl font-semibold text-white mb-3">
            Contract Address
          </h2>
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              placeholder="0x..."
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              className="flex-1 px-4 py-3 bg-black/50 rounded-xl border border-gray-700 text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none transition"
            />
            <button
              onClick={loadContract}
              disabled={loading}
              className="px-6 py-3 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/50 hover:bg-blue-500/30 transition disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
                  Loading...
                </span>
              ) : (
                "Load Contract"
              )}
            </button>
          </div>
        </div>

        {/* Contract Info */}
        {tokenName && (
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              Contract Info
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-gray-400 text-sm">Name</p>
                <p className="text-white font-medium">{tokenName}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Symbol</p>
                <p className="text-white font-medium">{tokenSymbol}</p>
              </div>
              <div>
                <p className="text-gray-400 text-sm">Status</p>
                <p
                  className={`font-medium ${isPaused ? "text-yellow-400" : "text-green-400"
                    }`}
                >
                  {isPaused ? "⏸️ Paused" : "▶️ Active"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <button
            onClick={mintToken}
            disabled={txLoading || !isConnected || !contractAddress || isPaused}
            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-4 rounded-xl font-semibold hover:scale-105 transition-all disabled:opacity-50"
          >
            {txLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Minting...
              </span>
            ) : (
              "🔐 Mint Tokens"
            )}
          </button>
          <button
            onClick={burnToken}
            disabled={txLoading || !isConnected || !contractAddress || isPaused}
            className="bg-gradient-to-r from-red-500 to-rose-600 text-white p-4 rounded-xl font-semibold hover:scale-105 transition-all disabled:opacity-50"
          >
            {txLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Burning...
              </span>
            ) : (
              "🔥 Burn Tokens"
            )}
          </button>
          <button
            onClick={pauseContract}
            disabled={txLoading || !isConnected || !contractAddress || isPaused}
            className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white p-4 rounded-xl font-semibold hover:scale-105 transition-all disabled:opacity-50"
          >
            {txLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Pausing...
              </span>
            ) : (
              "⏸️ Pause"
            )}
          </button>
          <button
            onClick={unpauseContract}
            disabled={txLoading || !isConnected || !contractAddress || !isPaused}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white p-4 rounded-xl font-semibold hover:scale-105 transition-all disabled:opacity-50"
          >
            {txLoading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Unpausing...
              </span>
            ) : (
              "▶️ Unpause"
            )}
          </button>
        </div>

        {/* Transaction History */}
        {transactions.length > 0 && (
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              📜 Transaction History
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {transactions.map((tx, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-black/30 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-medium ${tx.type === "mint"
                        ? "text-green-400"
                        : tx.type === "burn"
                          ? "text-red-400"
                          : tx.type === "pause"
                            ? "text-yellow-400"
                            : "text-cyan-400"
                        }`}
                    >
                      {tx.type === "mint"
                        ? "🔐 Mint"
                        : tx.type === "burn"
                          ? "🔥 Burn"
                          : tx.type === "pause"
                            ? "⏸️ Pause"
                            : "▶️ Unpause"}
                    </span>
                    <span className="text-gray-400 text-xs font-mono">
                      {tx.hash.slice(0, 10)}...
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {tx.status === "pending" && (
                      <span className="text-yellow-400 text-xs flex items-center gap-1">
                        <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" />
                        Pending
                      </span>
                    )}
                    {tx.status === "confirmed" && (
                      <span className="text-green-400 text-xs">✅ Confirmed</span>
                    )}
                    {tx.status === "failed" && (
                      <span className="text-red-400 text-xs">❌ Failed</span>
                    )}
                    <span className="text-gray-500 text-xs">
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 text-center">
            <span className="text-3xl block mb-2">🔐</span>
            <h4 className="text-white font-semibold">Confidential Mint</h4>
            <p className="text-gray-400 text-sm">Encrypted amounts</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 text-center">
            <span className="text-3xl block mb-2">🔥</span>
            <h4 className="text-white font-semibold">Confidential Burn</h4>
            <p className="text-gray-400 text-sm">Private burning</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 text-center">
            <span className="text-3xl block mb-2">⏸️</span>
            <h4 className="text-white font-semibold">Pausable</h4>
            <p className="text-gray-400 text-sm">Emergency stop</p>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-4 border border-white/10 text-center">
            <span className="text-3xl block mb-2">👑</span>
            <h4 className="text-white font-semibold">Ownable</h4>
            <p className="text-gray-400 text-sm">Owner only</p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-10 text-gray-500 text-sm border-t border-white/5 pt-6">
          Built for iExec WTF Hackathon | ConfidentialSwap
        </div>
      </div>
    </main>
  );
}
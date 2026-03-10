import Web3 from 'web3';

// 1. Setup Constants from Environment
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const SEPOLIA_RPC = import.meta.env.VITE_SEPOLIA_RPC || 'https://rpc.sepolia.org';

export const COUNTER_ABI = [
  {
    "inputs": [
      { "name": "_startCount", "type": "uint256" },
      { "name": "_stepSize", "type": "uint256" }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "name": "by", "type": "address" },
      { "indexed": false, "name": "newCount", "type": "uint256" }
    ],
    "name": "CountIncremented",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [{ "indexed": true, "name": "by", "type": "address" }],
    "name": "CountReset",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [{ "indexed": false, "name": "count", "type": "uint256" }],
    "name": "Milestone",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "count",
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{ "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "stepSize",
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "increment",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "reset",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_newStep", "type": "uint256" }],
    "name": "setStepSize",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_target", "type": "uint256" }],
    "name": "hasReachedTarget",
    "outputs": [{ "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  }
];

// 2. Instances (Defined only ONCE)
export const web3 = new Web3(SEPOLIA_RPC);
export const counterContract = new web3.eth.Contract(COUNTER_ABI, CONTRACT_ADDRESS);

// 3. Wallet Connection
export async function connectWallet() {
  if (!window.ethereum) throw new Error("MetaMask not installed.");
  
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  const account = accounts[0];
  const mmWeb3 = new Web3(window.ethereum);

  const chainId = await mmWeb3.eth.getChainId();
  if (chainId !== 11155111n) {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0xAA36A7" }],
    });
  }
  return { mmWeb3, account };
}

// 4. Write Instance Helper
export function getWriteContract(mmWeb3) {
  return new mmWeb3.eth.Contract(COUNTER_ABI, CONTRACT_ADDRESS);
}

// 5. Fetch Events
export async function fetchEvents() {
  try {
    const events = await counterContract.getPastEvents(
      "CountIncremented",
      { fromBlock: 0, toBlock: 'latest' }
    );

    return events.map(e => ({
      by: e.returnValues.by,
      newCount: e.returnValues.newCount.toString(),
      block: e.blockNumber.toString(),
    }));
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
}
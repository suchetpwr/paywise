import { createPublicClient, createWalletClient, custom, http, parseAbi, parseAbiItem } from "viem";

const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 11155111);
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL!;

export const publicClient = createPublicClient({
  chain: { id: CHAIN_ID, name: "Sepolia", nativeCurrency: { name:"Ether", symbol:"ETH", decimals:18 }, rpcUrls:{ default:{ http:[RPC_URL] }}},
  transport: http(RPC_URL),
});

export const makeWalletClient = () =>
  createWalletClient({
    chain: { id: CHAIN_ID, name: "Sepolia", nativeCurrency: { name:"Ether", symbol:"ETH", decimals:18 }, rpcUrls:{ default:{ http:[RPC_URL] }}},
    transport: custom((window as any).ethereum),
  });

export const erc20Abi = parseAbi([
  "function transfer(address to, uint256 value) external returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "event Transfer(address indexed from, address indexed to, uint256 value)"
]);

export const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_ADDRESS as `0x${string}`;
export const RECEIVER = process.env.RECEIVER_ADDRESS as `0x${string}`;
export const REQUIRED_CONF = Number(process.env.REQUIRED_CONFIRMATIONS || 2);
export const transferEvent = parseAbiItem(
  "event Transfer(address indexed from, address indexed to, uint256 value)"
);
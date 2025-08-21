"use client";
import { useEffect, useState } from "react";
import { makeWalletClient, erc20Abi, USDC_ADDRESS } from "@/lib/chain";

type Invoice = { id:string; amountMicros:string; status:string; receiver:string };

const toUsd = (micros: bigint) => (Number(micros) / 1_000_000).toFixed(2);

export default function Pay({ params }: { params:{ id:string } }) {
  const [inv, setInv] = useState<Invoice | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  const load = async () => setInv(await fetch(`/api/invoices/${params.id}`).then(r=>r.json()));
  useEffect(() => { void load(); }, []);

  const ensureSepolia = async () => {
    const chainIdHex = "0x" + Number(process.env.NEXT_PUBLIC_CHAIN_ID || 11155111).toString(16);
    try {
      await (window as any).ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHex }],
      });
    } catch {
      await (window as any).ethereum.request({
        method: "wallet_addEthereumChain",
        params: [{
          chainId: chainIdHex,
          chainName: "Sepolia",
          nativeCurrency: { name:"Ether", symbol:"ETH", decimals:18 },
          rpcUrls: [process.env.NEXT_PUBLIC_RPC_URL!],
        }],
      });
    }
  };

  const pay = async () => {
    if (!inv) return;
    await ensureSepolia();
    const wallet = makeWalletClient();
    const [account] = await wallet.requestAddresses();

    const hash = await wallet.writeContract({
      address: USDC_ADDRESS,
      abi: erc20Abi,
      functionName: "transfer",
      args: [inv.receiver as `0x${string}`, BigInt(inv.amountMicros)],
      account,
    });
    setTxHash(hash);
  };

  useEffect(() => {
    if (!inv) return;
    if (inv.status === "PAID") return;
    const t = setInterval(async () => {
      const updated = await fetch(`/api/invoices/${params.id}/check`, { method:"POST" }).then(r=>r.json());
      setInv(updated);
      if (updated?.status === "PAID") clearInterval(t);
    }, 4000);
    return () => clearInterval(t);
  }, [txHash, inv?.status]);

  if (!inv) return <main className="p-6">Loading…</main>;
  return (
    <main className="max-w-md mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Invoice</h1>
      <div className="border rounded p-3">
        <div>Amount: <b>${toUsd(BigInt(inv.amountMicros))} USDC</b></div>
        <div>Status: <b>{inv.status}</b></div>
      </div>
      {inv.status !== "PAID" ? (
        <button className="px-4 py-2 rounded bg-green-600 text-white" onClick={pay}>
          Pay with USDC
        </button>
      ) : (
        <div className="text-green-700">✅ Paid</div>
      )}
      {txHash && <div className="text-xs break-all opacity-70">Tx: {txHash}</div>}
    </main>
  );
}

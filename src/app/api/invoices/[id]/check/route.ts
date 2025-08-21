import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { publicClient, USDC_ADDRESS, RECEIVER, REQUIRED_CONF, erc20Abi, transferEvent } from "@/lib/chain";
import { decodeEventLog } from "viem";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const inv = await prisma.invoice.findUnique({ where: { id: params.id } });
  if (!inv) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (inv.status !== "PENDING") return NextResponse.json(inv);

  const token = (inv.tokenAddress || USDC_ADDRESS) as `0x${string}`;
  const toAddr = (inv.receiver || RECEIVER) as `0x${string}`;
  const fromBlock = inv.startBlock as bigint;
  const toBlock = await publicClient.getBlockNumber();

  // ✅ viem v2 style: use `event` + `args` (no `topics`)
  const rawLogs = await publicClient.getLogs({
    address: token,
    event: transferEvent,          // event: "Transfer(address,address,uint256)"
    args: { to: toAddr },          // filter by receiver
    fromBlock,
    toBlock,
  });

  // ✅ Re-decode with full ABI so `.args` is guaranteed and typed
  const decoded = rawLogs.map((log) =>
    decodeEventLog({
      abi: erc20Abi,
      data: log.data,
      topics: log.topics,
    })
  );

  // Match exact amount (inv.amountMicros is BigInt)
  const matches = decoded.filter((d) => (d.args as any)?.value === inv.amountMicros);
  if (matches.length === 0) return NextResponse.json({ ok: true, found: 0 });

  // Pick the latest match and align indices back to rawLogs
  const last = matches[matches.length - 1];
  const idx = decoded.lastIndexOf(last);
  const bestRaw = rawLogs[idx];

  const txHash = bestRaw.transactionHash;
  const blockNumber = bestRaw.blockNumber!;
  const current = await publicClient.getBlockNumber();
  const conf = Number(current - blockNumber);

  await prisma.onchainReceipt.upsert({
    where: { txHash },
    create: {
      invoiceId: inv.id,
      txHash,
      blockNumber,
      fromAddr: (last.args as any).from,
      toAddr: (last.args as any).to,
      amountMicros: inv.amountMicros,
      confirmations: conf,
      confirmed: conf >= REQUIRED_CONF,
    },
    update: {
      confirmations: conf,
      confirmed: conf >= REQUIRED_CONF,
    },
  });

  if (conf >= REQUIRED_CONF) {
    await prisma.invoice.update({
      where: { id: inv.id },
      data: { status: "PAID", paidAt: new Date() },
    });
  }

  const updated = await prisma.invoice.findUnique({
    where: { id: inv.id },
    include: { receipts: true },
  });
  return NextResponse.json(updated);
}

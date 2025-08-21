import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { publicClient } from "@/lib/chain";

export async function GET() {
  const rows = await prisma.invoice.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { userId, amountUsd } = await req.json();
  if (!userId || !amountUsd) {
    return NextResponse.json({ error: "userId & amountUsd required" }, { status: 400 });
  }

  const amountMicros = BigInt(Math.round(Number(amountUsd) * 1_000_000));
  const startBlock = await publicClient.getBlockNumber();

  const inv = await prisma.invoice.create({
    data: {
      userId: Number(userId),
      amountMicros,
      chainId: Number(process.env.NEXT_PUBLIC_CHAIN_ID),
      tokenAddress: process.env.NEXT_PUBLIC_USDC_ADDRESS!,
      receiver: process.env.RECEIVER_ADDRESS!,
      startBlock,
    },
  });

  return NextResponse.json(inv, { status: 201 });
}

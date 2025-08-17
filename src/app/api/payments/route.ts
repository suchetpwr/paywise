import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { PaymentStatus } from "@prisma/client";

export async function GET() {
  const rows = await prisma.payment.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const { userId, amountCents, currency, status } = await req.json();
  if (!userId || !amountCents) return NextResponse.json({ error: "userId & amountCents required" }, { status: 400 });
  const p = await prisma.payment.create({
    data: {
      userId: Number(userId),
      amountCents: Number(amountCents),
      currency: currency ?? "USD",
      status: status ?? PaymentStatus.PENDING,
    },
  });
  return NextResponse.json(p, { status: 201 });
}

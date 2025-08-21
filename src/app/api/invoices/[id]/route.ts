import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const inv = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: { receipts: true, user: true },
  });
  if (!inv) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(inv);
}

"use client";
import { useEffect, useState } from "react";
type Payment = { id: number; amountCents: number; currency: string; status: string; createdAt: string; user: { id: number; name: string } };
type User = { id: number; name: string };

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState<number | "">("");
  const [amountCents, setAmountCents] = useState("");

  const load = async () => {
    setUsers(await fetch("/api/users").then(r => r.json()));
    setPayments(await fetch("/api/payments").then(r => r.json()));
  };
  useEffect(() => { void load(); }, []);

  const create = async () => {
    if (!userId || !amountCents) return;
    await fetch("/api/payments", { method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify({ userId, amountCents: Number(amountCents) }) });
    setAmountCents(""); await load();
  };

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Payments</h1>
      <div className="grid grid-cols-3 gap-2">
        <select className="border p-2 rounded" value={userId} onChange={e=>setUserId(Number(e.target.value))}>
          <option value="">Select user</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <input className="border p-2 rounded" placeholder="Amount (cents)" value={amountCents} onChange={e=>setAmountCents(e.target.value)} />
        <button className="px-4 py-2 rounded bg-blue-600 text-white" onClick={create}>Add</button>
      </div>
      <ul className="space-y-2">
        {payments.map(p => (
          <li key={p.id} className="border rounded p-3 flex justify-between">
            <div>
              <div className="font-medium">${(p.amountCents/100).toFixed(2)} {p.currency}</div>
              <div className="text-sm opacity-70">By {p.user?.name ?? "?"}</div>
            </div>
            <div className="text-sm">{p.status}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
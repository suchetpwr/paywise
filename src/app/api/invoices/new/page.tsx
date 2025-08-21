"use client";
import { useEffect, useState } from "react";

type User = { id:number; name:string };

export default function NewInvoice() {
  const [users, setUsers] = useState<User[]>([]);
  const [userId, setUserId] = useState<number | "">("");
  const [amountUsd, setAmountUsd] = useState("5.00");
  const [link, setLink] = useState("");

  useEffect(() => { fetch("/api/users").then(r=>r.json()).then(setUsers); }, []);

  const create = async () => {
    const r = await fetch("/api/invoices", {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ userId, amountUsd }),
    });
    const inv = await r.json();
    setLink(`${location.origin}/i/${inv.id}`);
  };

  return (
    <main className="max-w-md mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">New Invoice</h1>
      <select className="border p-2 rounded w-full" value={userId} onChange={e=>setUserId(Number(e.target.value))}>
        <option value="">Select receiver (user)</option>
        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
      </select>
      <input className="border p-2 rounded w-full" placeholder="Amount (USD)" value={amountUsd} onChange={e=>setAmountUsd(e.target.value)} />
      <button className="px-4 py-2 rounded bg-blue-600 text-white" onClick={create}>Create</button>
      {link && <div className="mt-3"><div className="text-sm opacity-70">Share this link:</div><a className="text-blue-600 underline" href={link}>{link}</a></div>}
    </main>
  );
}

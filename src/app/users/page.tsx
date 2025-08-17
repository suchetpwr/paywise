"use client";
import { useEffect, useState } from "react";
type User = { id: number; name: string; email: string; createdAt: string };

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState(""); const [email, setEmail] = useState("");

  const load = async () => setUsers(await fetch("/api/users").then(r => r.json()));
  useEffect(() => { void load(); }, []);

  const create = async () => {
    await fetch("/api/users", { method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify({ name, email }) });
    setName(""); setEmail(""); await load();
  };

  return (
    <main className="max-w-xl mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-bold">Users</h1>
      <div className="flex gap-2">
        <input className="border p-2 rounded flex-1" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="border p-2 rounded flex-1" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <button className="px-4 py-2 rounded bg-blue-600 text-white" onClick={create}>Add</button>
      </div>
      <ul className="space-y-2">
        {users.map(u => (
          <li key={u.id} className="border rounded p-3">
            <div className="font-medium">{u.name}</div>
            <div className="text-sm opacity-70">{u.email}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}

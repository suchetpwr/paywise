export default function Home() {
  return (
    <main className="max-w-2xl mx-auto p-10 space-y-4">
      <h1 className="text-3xl font-bold">PayWise</h1>
      <p className="text-gray-600">Parental controls for USDC spending.</p>

      <div className="flex gap-3">
        <a href="/users" className="px-4 py-2 rounded bg-blue-600 text-white">Users</a>
        <a href="/payments" className="px-4 py-2 rounded bg-gray-800 text-white">Payments</a>
        <a href="/invoices/new" className="px-3 py-2 rounded bg-blue-600 text-white">New Invoice</a>
      </div>

    </main>
  );
}

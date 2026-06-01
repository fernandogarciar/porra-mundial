"use client";

import { useEffect, useState } from "react";

export default function AdminBets() {
  const [bets, setBets] = useState<any[]>([]);

  const load = async () => {
    const res = await fetch("/api/admin/bets");
    const data = await res.json();
    setBets(data);
  };

  const markPaid = async (id: string) => {
    await fetch(`/api/admin/bets/${id}/pay`, {
      method: "POST",
    });

    load();
  };

  const cancel = async (id: string) => {
    await fetch(`/api/admin/bets/${id}`, {
      method: "DELETE",
    });

    load();
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-xl font-bold mb-4">
        Admin Bets
      </h1>

      <div className="space-y-2">
        {bets.map((b) => (
          <div
            key={b.id}
            className="border p-2 rounded flex justify-between"
          >
            <div>
              <div>{b.user?.email}</div>

              <div>
                Status: {b.status}
              </div>

              <div>
                Points: {b.totalPoints}
              </div>
            </div>

            <div className="flex gap-2">
              {b.status === "PENDING" && (
                <button
                  className="bg-green-500 text-white px-2 py-1 rounded"
                  onClick={() => markPaid(b.id)}
                >
                  Mark Paid
                </button>
              )}

              <button
                className="bg-red-500 text-white px-2 py-1 rounded"
                onClick={() => cancel(b.id)}
              >
                Cancel
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
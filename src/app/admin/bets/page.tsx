"use client";

import { useEffect, useState } from "react";

type Bet = {
  id: string;
  status: string;
  totalPoints: number;
  user?: {
    email: string;
  };
};

export default function AdminBets() {
  const [bets, setBets] = useState<Bet[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function loadBets() {
    try {
      setLoading(true);

      const res = await fetch("/api/admin/bets", {
        cache: "no-store",
      });

      const data = await res.json();

      console.log("BET DATA:", data);

      setBets(Array.isArray(data) ? data : [data]);
    } catch (err) {
      console.error("LOAD BETS ERROR:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBets();
  }, []);

  async function markPaid(id: string) {
    try {
      setActionLoading(id);

      await fetch(`/api/admin/bets/${id}/pay`, {
        method: "POST",
      });

      await loadBets();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  }

  async function cancelBet(id: string) {
    try {
      setActionLoading(id);

      await fetch(`/api/admin/bets/${id}/cancel`, {
        method: "POST",
      });

      await loadBets();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  }

  if (loading) {
    return <div className="p-6">Loading bets...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Bets</h1>

      {bets.length === 0 ? (
        <div>No bets found</div>
      ) : (
        <div className="space-y-4">
          {bets.map((bet) => (
            <div key={bet.id} className="border rounded p-4">
              <div>
                <strong>User:</strong> {bet.user?.email ?? "unknown"}
              </div>

              <div>
                <strong>Status:</strong> {bet.status}
              </div>

              <div>
                <strong>Points:</strong> {bet.totalPoints}
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  disabled={actionLoading === bet.id}
                  onClick={() => markPaid(bet.id)}
                  className="border px-3 py-1 rounded disabled:opacity-50"
                >
                  {actionLoading === bet.id ? "Processing..." : "Mark Paid"}
                </button>

                <button
                  disabled={actionLoading === bet.id}
                  onClick={() => cancelBet(bet.id)}
                  className="border px-3 py-1 rounded disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
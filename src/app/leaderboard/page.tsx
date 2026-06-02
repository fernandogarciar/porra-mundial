"use client";

import { useEffect, useState } from "react";

type LeaderboardEntry = {
  userId: string;
  email: string;
  totalPoints: number;
  position: number;
};

export default function LeaderboardPage() {
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadLeaderboard() {
    try {
      const res = await fetch("/api/leaderboard", {
        cache: "no-store",
      });

      const json = await res.json();
      setData(Array.isArray(json) ? json : []);
    } catch (err) {
      console.error("LEADERBOARD ERROR:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeaderboard();
  }, []);

  if (loading) {
    return <div className="p-6">Loading leaderboard...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        🏆 Leaderboard
      </h1>

      {data.length === 0 ? (
        <div>No data yet</div>
      ) : (
        <div className="space-y-3">
          {data.map((user) => (
            <div
              key={user.userId}
              className="border rounded p-4 flex justify-between items-center"
            >
              {/* LEFT */}
              <div className="flex items-center gap-3">
                <div className="font-bold w-8">
                  #{user.position}
                </div>

                <div>
                  <div className="font-semibold">
                    {user.email}
                  </div>
                  <div className="text-sm text-gray-500">
                    User ID: {user.userId}
                  </div>
                </div>
              </div>

              {/* RIGHT */}
              <div className="text-xl font-bold">
                {user.totalPoints} pts
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
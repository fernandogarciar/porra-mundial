"use client";

import { useEffect, useState } from "react";

type Team = {
  id: string;
  name: string;
  code: string;
};

type Match = {
  id: string;
  stage: string;
  matchNumber: number;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeTeam?: Team | null;
  awayTeam?: Team | null;
};

const STAGES = [
  "ROUND_OF_16",
  "QUARTER_FINAL",
  "SEMI_FINAL",
  "FINAL",
];

export default function AdminKnockoutPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [mRes, tRes] = await Promise.all([
        fetch("/api/admin/knockout/matches"),
        fetch("/api/admin/teams"),
      ]);

      const mData = await mRes.json();
      const tData = await tRes.json();

      console.log("MATCHES:", mData);
      console.log("TEAMS:", tData);

      setMatches(mData);
      setTeams(tData);
    } catch (err) {
      console.error("LOAD ERROR:", err);
    } finally {
      setLoading(false);
    }
  }

  async function updateMatch(
    matchId: string,
    field: "home" | "away",
    teamId: string
  ) {
    await fetch("/api/admin/knockout/set-match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        matchId,
        homeTeamId: field === "home" ? teamId : undefined,
        awayTeamId: field === "away" ? teamId : undefined,
      }),
    });

    loadData();
  }

  // 🔥 IMPORTANTE: evitar duplicados por stage
  function getUsedTeams(stage: string) {
    const used = new Set<string>();

    matches
      .filter((m) => m.stage === stage)
      .forEach((m) => {
        if (m.homeTeamId) used.add(m.homeTeamId);
        if (m.awayTeamId) used.add(m.awayTeamId);
      });

    return used;
  }

  function getMatchesByStage(stage: string) {
    return matches.filter((m) => m.stage === stage);
  }

  if (loading) {
    return <div className="p-6">Loading bracket...</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Knockout Bracket
      </h1>

      <div className="grid grid-cols-4 gap-6">
        {STAGES.map((stage) => (
          <div key={stage}>
            <h2 className="font-bold mb-3 text-center">
              {stage.replaceAll("_", " ")}
            </h2>

            <div className="space-y-4">
              {getMatchesByStage(stage).map((match) => (
                <div
                  key={match.id}
                  className="border rounded p-3 text-sm"
                >
                  {/* HOME */}
                  <select
                    className="w-full mb-2"
                    value={match.homeTeamId ?? ""}
                    onChange={(e) =>
                      updateMatch(
                        match.id,
                        "home",
                        e.target.value
                      )
                    }
                  >
                    <option value="">HOME</option>

                    {teams
                      .filter(
                        (t) =>
                          !getUsedTeams(match.stage).has(t.id) ||
                          t.id === match.homeTeamId
                      )
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>

                  <div className="text-center text-xs text-gray-500">
                    VS
                  </div>

                  {/* AWAY */}
                  <select
                    className="w-full mt-2"
                    value={match.awayTeamId ?? ""}
                    onChange={(e) =>
                      updateMatch(
                        match.id,
                        "away",
                        e.target.value
                      )
                    }
                  >
                    <option value="">AWAY</option>

                    {teams
                      .filter(
                        (t) =>
                          !getUsedTeams(match.stage).has(t.id) ||
                          t.id === match.awayTeamId
                      )
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
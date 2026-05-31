"use client";

import { useEffect, useRef, useState } from "react";

type Match = {
  id: string;
  matchNumber: number;
  homeTeam?: { name: string };
  awayTeam?: { name: string };
  homeScore?: number;
  awayScore?: number;
};

type Tree = {
  ROUND_OF_16: Match[];
  QUARTER_FINAL: Match[];
  SEMI_FINAL: Match[];
  FINAL: Match[];
};

export default function KnockoutPage() {
  const [tree, setTree] = useState<Tree | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<
    { x1: number; y1: number; x2: number; y2: number }[]
  >([]);

  useEffect(() => {
    fetch("/api/knockout/tree")
      .then((r) => r.json())
      .then((data) => setTree(data.tree));
  }, []);

  useEffect(() => {
    if (!tree) return;

    const calculateLines = () => {
      const container = containerRef.current;
      if (!container) return;

      const elements = container.querySelectorAll("[data-match-id]");

      const newLines: any[] = [];

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const parentRect = container.getBoundingClientRect();

        newLines.push({
          x1: rect.right - parentRect.left,
          y1: rect.top + rect.height / 2 - parentRect.top,
          x2: rect.right - parentRect.left + 80,
          y2: rect.top + rect.height / 2 - parentRect.top,
        });
      });

      setLines(newLines);
    };

    const timeout = setTimeout(calculateLines, 300);
    return () => clearTimeout(timeout);
  }, [tree]);

  if (!tree) return <p className="p-4">Loading...</p>;

  return (
    <div ref={containerRef} className="p-6 relative overflow-x-auto">
      <div className="flex gap-16 relative z-10">

        <Column title="ROUND OF 16" matches={tree.ROUND_OF_16} />
        <Column title="QUARTERS" matches={tree.QUARTER_FINAL} />
        <Column title="SEMI FINAL" matches={tree.SEMI_FINAL} />
        <Column title="FINAL" matches={tree.FINAL} />

      </div>

      <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
        {lines.map((l, i) => (
          <line
            key={i}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke="gray"
          />
        ))}
      </svg>
    </div>
  );
}

function Column({
  title,
  matches,
}: {
  title: string;
  matches: Match[];
}) {
  return (
    <div className="min-w-[260px]">
      <h2 className="font-bold mb-6 text-center">{title}</h2>

      <div className="flex flex-col gap-10">
        {matches.map((m) => (
          <div
            key={m.id}
            data-match-id={m.id}
            className="border rounded p-3 bg-white shadow-sm"
          >
            <div className="text-sm font-medium">
              {m.homeTeam?.name ?? "TBD"} vs {m.awayTeam?.name ?? "TBD"}
            </div>

            <div className="text-xs mt-1 text-gray-600">
              {m.homeScore ?? "-"} - {m.awayScore ?? "-"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
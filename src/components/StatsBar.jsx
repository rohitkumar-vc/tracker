import React from "react";
import { motion } from "framer-motion";
import { Heart, Star, Coins } from "lucide-react";
import { useGame } from "../context/GameContext.jsx";

export function StatsBar() {
  const { stats } = useGame();

  const level = stats?.level ?? 1;
  const hp = stats?.hp ?? 50;
  const maxHp = stats?.maxHp ?? 50;
  const xp = stats?.xp ?? 0;
  const gold = stats?.gold ?? 0;

  const hpPercent = Math.max(0, Math.min(100, (hp / (maxHp || 1)) * 100));
  const xpThreshold = level * 1000 || 1000;
  const xpPercent = Math.max(0, Math.min(100, (xp / xpThreshold) * 100));

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <Star className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] text-slate-500">Current level</p>
            <p className="text-sm font-semibold text-slate-900">Level {level}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="inline-flex items-center gap-1 text-rose-600">
            <Heart className="h-3 w-3" /> {hp}/{maxHp}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-600">
            <Coins className="h-3 w-3" /> {gold}
          </span>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span>HP</span>
          <span>
            {hp}/{maxHp}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full bg-gradient-to-r from-rose-500 to-rose-400"
            initial={{ width: 0 }}
            animate={{ width: `${hpPercent}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
          />
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] text-slate-500">
          <span>XP</span>
          <span>
            {xp} / {xpThreshold}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-400 to-amber-300"
            initial={{ width: 0 }}
            animate={{ width: `${xpPercent}%` }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
          />
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Modal } from "../components/ui/Modal.jsx";
import { Button } from "../components/ui/Button.jsx";
import { useGame } from "../context/GameContext.jsx";

export function LevelUpModal() {
  const { levelUpInfo, clearLevelUpInfo } = useGame();

  if (!levelUpInfo) return null;

  const { newLevel, xp, gold, hp, maxHp } = levelUpInfo;

  return (
    <Modal
      isOpen={!!levelUpInfo}
      onClose={clearLevelUpInfo}
      title="Level Up!"
      description="Your efforts have paid off. Your stats have increased."
    >
      <div className="space-y-4 text-sm text-slate-200">
        <motion.div
          className="flex items-center justify-center gap-3 rounded-xl bg-violet-500/10 p-4 text-violet-100"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <Sparkles className="h-6 w-6 text-amber-300" />
          <div className="text-center">
            <p className="text-xs uppercase tracking-wide text-violet-200">
              New level reached
            </p>
            <p className="text-2xl font-semibold text-white">Level {newLevel}</p>
          </div>
          <Sparkles className="h-6 w-6 text-amber-300" />
        </motion.div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg bg-slate-900/70 p-3">
            <p className="text-slate-400">XP</p>
            <p className="text-lg font-semibold text-amber-300">{xp}</p>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-3">
            <p className="text-slate-400">Gold</p>
            <p className="text-lg font-semibold text-amber-300">{gold}</p>
          </div>
          <div className="rounded-lg bg-slate-900/70 p-3">
            <p className="text-slate-400">HP</p>
            <p className="text-lg font-semibold text-rose-300">
              {hp} / {maxHp}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button size="sm" variant="primary" onClick={clearLevelUpInfo}>
            Continue questing
          </Button>
        </div>
      </div>
    </Modal>
  );
}

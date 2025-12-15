import React from "react";
import { Flame, ShieldOff } from "lucide-react";
import { Modal } from "../components/ui/Modal.jsx";
import { Button } from "../components/ui/Button.jsx";
import { useGame } from "../context/GameContext.jsx";

export function DaySummaryModal() {
  const { daySummary, clearDaySummary } = useGame();

  if (!daySummary) return null;

  const {
    totalDamage,
    missedDailies,
    completedDailies,
    died,
    lostLevels,
    date
  } = daySummary;

  return (
    <Modal
      isOpen={!!daySummary}
      onClose={clearDaySummary}
      title="A new day dawns..."
      description={`Summary for ${date}`}
    >
      <div className="space-y-4 text-sm text-slate-200">
        {totalDamage > 0 ? (
          <p className="inline-flex items-center gap-2 rounded-lg bg-rose-500/10 px-3 py-2 text-rose-200">
            <ShieldOff className="h-4 w-4" /> You took
            <span className="font-semibold">{totalDamage} damage</span> from
            missed dailies.
          </p>
        ) : (
          <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-emerald-200">
            <Flame className="h-4 w-4" />
            No damage taken. Your discipline is strong.
          </p>
        )}

        {missedDailies.length > 0 && (
          <div className="space-y-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-rose-300">
              Missed dailies
            </h3>
            <ul className="space-y-1 text-xs text-slate-300">
              {missedDailies.map((task) => (
                <li key={task.id} className="flex items-center justify-between">
                  <span>{task.title}</span>
                  <span className="text-rose-400">
                    -{task.damage} HP
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {completedDailies.length > 0 && (
          <div className="space-y-1">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-300">
              Completed dailies
            </h3>
            <ul className="space-y-1 text-xs text-slate-300">
              {completedDailies.map((task) => (
                <li key={task.id} className="flex items-center justify-between">
                  <span>{task.title}</span>
                  <span className="text-amber-300">
                    Streak {task.newStreak}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {died && (
          <p className="rounded-lg bg-slate-900/80 px-3 py-2 text-xs text-slate-300">
            You fell in battle overnight and lost {lostLevels} level.
            Your gold has been reset, but a new day is a new chance.
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button size="sm" variant="primary" onClick={clearDaySummary}>
            Begin the new day
          </Button>
        </div>
      </div>
    </Modal>
  );
}

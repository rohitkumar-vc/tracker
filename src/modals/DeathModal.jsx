import React from "react";
import { Skull } from "lucide-react";
import { Modal } from "../components/ui/Modal.jsx";
import { Button } from "../components/ui/Button.jsx";
import { useGame } from "../context/GameContext.jsx";

export function DeathModal() {
  const { deathInfo, clearDeathInfo } = useGame();

  if (!deathInfo) return null;

  const { source, lostLevels } = deathInfo;

  return (
    <Modal
      isOpen={!!deathInfo}
      onClose={clearDeathInfo}
      title="You have fallen"
      description="Your HP dropped to zero. But every hero can rise again."
    >
      <div className="space-y-4 text-sm text-slate-200">
        <div className="flex items-center gap-3 rounded-xl bg-slate-900/80 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/20 text-rose-300">
            <Skull className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-rose-100">
              You died.
            </p>
            <p className="text-xs text-slate-400">
              Cause: {source || "Unknown"}. You lost {lostLevels} level and all
              your gold.
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Treat this as a soft reset. Adjust your quests, reduce difficulty, or
          tighten your routines so you can stay alive longer in the next run.
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button size="sm" variant="primary" onClick={clearDeathInfo}>
            Rise again
          </Button>
        </div>
      </div>
    </Modal>
  );
}

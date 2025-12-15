import React from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Minus,
  ArrowUpRight,
  Droplet
} from "lucide-react";

const difficultyColors = {
  trivial: "bg-slate-100 text-slate-700 border border-slate-200",
  easy: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  medium: "bg-amber-50 text-amber-700 border border-amber-200",
  hard: "bg-rose-50 text-rose-700 border border-rose-200"
};

export function TaskCard({
  task,
  onToggle,
  onHabitGood,
  onHabitBad,
  onOpenEdit
}) {
  const difficultyKey = task.difficulty || "easy";
  const difficultyClass = difficultyColors[difficultyKey] || difficultyColors.easy;
  const isDaily = task.type === "daily";
  const isHabit = task.type === "habit";
  const isTodo = task.type === "todo";

  const completed = !!task.completed && (isDaily || isTodo);

  const typeLabel = isHabit ? "Habit" : isDaily ? "Daily" : "Todo";
  const difficultyLabel = difficultyKey.toUpperCase();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      whileHover={{ y: -2, boxShadow: "0 18px 40px rgba(15,23,42,0.10)" }}
      className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <button
        type="button"
        onClick={() => onOpenEdit?.(task)}
        className="absolute inset-0 cursor-pointer"
      >
        <span className="sr-only">Open task</span>
      </button>

      <div className="relative space-y-4">
        {/* Top badges + controls */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide ${difficultyClass}`}
            >
              {difficultyLabel}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-medium text-indigo-700">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
              <span>{typeLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {(isDaily || isTodo) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggle?.(task);
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-500 hover:border-indigo-500 hover:text-indigo-500 cursor-pointer"
              >
                {completed ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Circle className="h-4 w-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenEdit?.(task);
              }}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Title + tags */}
        <div className="space-y-2 text-left">
          <h3 className="text-base font-semibold text-slate-900">
            {task.title}
          </h3>
          {task.tags && task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                >
                  <Droplet className="h-3 w-3 text-indigo-400" />
                  <span>{tag}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Habit actions */}
        {isHabit && (
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onHabitGood?.(task);
              }}
              className="flex items-center justify-center rounded-2xl border border-emerald-300 bg-emerald-50/40 px-3 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 cursor-pointer"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Good
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onHabitBad?.(task);
              }}
              className="flex items-center justify-center rounded-2xl border border-rose-300 bg-rose-50/40 px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Minus className="mr-1.5 h-4 w-4" />
              Bad
            </button>
          </div>
        )}

        {/* Bottom streak / status */}
        {(isHabit || isDaily) && (
          <div className="border-t border-slate-100 pt-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
              <span>{isHabit ? "Habit streak" : "Daily streak"}</span>
              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                <Flame className="h-3 w-3 text-amber-500" />
                <span>{task.streak || 0} days</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-500"
                style={{ width: `${Math.max(6, Math.min(100, ((task.streak || 0) / 10) * 100))}%` }}
              />
            </div>
          </div>
        )}

        {isTodo && (
          <div className="border-t border-slate-100 pt-3 text-[11px] text-slate-500 flex items-center justify-between">
            <span>{completed ? "Todo completed" : "Todo not done yet"}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggle?.(task);
              }}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              {completed ? "Undo" : "Mark done"}
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

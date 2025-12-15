import React, { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { ArrowRight, BarChart3, CheckCircle2, ListTodo, Repeat, Sunrise } from "lucide-react";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { useGame } from "../context/GameContext.jsx";
import { StatsBar } from "./StatsBar.jsx";
import { Button } from "./ui/Button.jsx";

export function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const { stats } = useGame();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const tasksRef = collection(db, "users", user.uid, "tasks");
    const unsubscribe = onSnapshot(tasksRef, (snapshot) => {
      setTasks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsubscribe();
  }, [user]);

  const summary = useMemo(() => {
    const habits = tasks.filter((t) => t.type === "habit");
    const dailies = tasks.filter((t) => t.type === "daily");
    const todos = tasks.filter((t) => t.type === "todo");

    const difficulties = {
      trivial: 0,
      easy: 0,
      medium: 0,
      hard: 0
    };

    tasks.forEach((t) => {
      const key = t.difficulty || "easy";
      if (difficulties[key] !== undefined) difficulties[key] += 1;
    });

    return {
      habits,
      dailies,
      todos,
      difficulties
    };
  }, [tasks]);

  const totalTasks = tasks.length || 1; // avoid divide-by-zero

  const quickCards = [
    {
      title: "Habits",
      description: "Build repeatable actions you want every day.",
      count: summary.habits.length,
      icon: Repeat,
      target: "habits"
    },
    {
      title: "Dailies",
      description: "Tasks you aim to complete once per day.",
      count: summary.dailies.length,
      icon: Sunrise,
      target: "dailies"
    },
    {
      title: "Todos",
      description: "One-off quests to clear your backlog.",
      count: summary.todos.length,
      icon: ListTodo,
      target: "todos"
    }
  ];

  const difficultyEntries = Object.entries(summary.difficulties);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] items-start">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <StatsBar />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600 space-y-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-500" />
            <p className="font-medium text-slate-900">Today's snapshot</p>
          </div>
          <p>
            You have <span className="font-semibold text-slate-900">{tasks.length}</span> active quests
            (Habits, Dailies, and Todos) in your LifeQuest.
          </p>
          <p>
            Level <span className="font-semibold text-slate-900">{stats?.level ?? 1}</span> with
            <span className="font-semibold text-slate-900"> {stats?.xp ?? 0}</span> XP and
            <span className="font-semibold text-slate-900"> {stats?.gold ?? 0}</span> gold.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {quickCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate?.(card.target)}
              className="group flex flex-col items-stretch rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {card.title}
                  </p>
                  <p className="text-[11px] text-slate-500">{card.description}</p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                  {card.count} active
                </span>
                <span className="inline-flex items-center gap-1 text-indigo-600 group-hover:translate-x-0.5 group-hover:text-indigo-700">
                  Open
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Quest types
          </h3>
          <div className="space-y-2">
            {["habit", "daily", "todo"].map((type) => {
              const count =
                type === "habit"
                  ? summary.habits.length
                  : type === "daily"
                  ? summary.dailies.length
                  : summary.todos.length;
              const label =
                type === "habit" ? "Habits" : type === "daily" ? "Dailies" : "Todos";
              const percent = Math.round((count / totalTasks) * 100);

              return (
                <div key={type} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-slate-900 font-medium">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Difficulty mix
          </h3>
          <div className="space-y-2">
            {difficultyEntries.map(([difficulty, count]) => {
              const max = Math.max(...difficultyEntries.map(([, c]) => c || 0), 1);
              const percent = Math.round(((count || 0) / max) * 100);

              return (
                <div key={difficulty} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="capitalize text-slate-500">{difficulty}</span>
                    <span className="text-slate-900 font-medium">{count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

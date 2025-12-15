import React, { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  query,
  updateDoc
} from "firebase/firestore";
import toast from "react-hot-toast";
import { PlusCircle } from "lucide-react";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { useGame } from "../context/GameContext.jsx";
import { TaskCard } from "./TaskCard.jsx";
import { Button } from "./ui/Button.jsx";
import { CreateTaskModal } from "../modals/CreateTaskModal.jsx";
import { EditTaskModal } from "../modals/EditTaskModal.jsx";

const DAMAGE_VALUES = {
  trivial: 2,
  easy: 5,
  medium: 10,
  hard: 15
};

export function TaskList({ view = "all" }) {
  const { user } = useAuth();
  const { applyReward, applyDamage } = useGame();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    const tasksRef = collection(db, "users", user.uid, "tasks");
    const q = query(tasksRef);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nextTasks = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        setTasks(nextTasks);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const habits = useMemo(
    () => tasks.filter((t) => t.type === "habit"),
    [tasks]
  );
  const dailies = useMemo(
    () => tasks.filter((t) => t.type === "daily"),
    [tasks]
  );
  const todos = useMemo(
    () => tasks.filter((t) => t.type === "todo"),
    [tasks]
  );

  const handleToggle = async (task) => {
    if (!user) return;

    const isDailyOrTodo = task.type === "daily" || task.type === "todo";
    if (!isDailyOrTodo) return;

    const taskRef = doc(db, "users", user.uid, "tasks", task.id);

    if (task.completed) {
      await updateDoc(taskRef, {
        completed: false
      });
      toast("Marked as incomplete", {
        style: { background: "#020617", color: "#e5e7eb" }
      });
    } else {
      await applyReward({ ...task });
    }
  };

  const handleHabitGood = async (task) => {
    await applyReward({ ...task });
  };

  const handleHabitBad = async (task) => {
    const difficulty = task.difficulty || "easy";
    const damage = DAMAGE_VALUES[difficulty] ?? 5;
    await applyDamage(damage, "habit-negative");
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-500 shadow-sm">
        Loading quests...
      </div>
    );
  }

  const renderSection = (title, items, type) => {
    const listClassName =
      view === "all"
        ? "space-y-2"
        : "grid gap-3 sm:grid-cols-2 xl:grid-cols-3";

    return (
      <section className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </h3>
        <div className={listClassName}>
          {items.length === 0 && (
            <p className="text-xs text-slate-500">
              {type === "habit" && "No habits yet. Create a quest to build consistent actions."}
              {type === "daily" && "No dailies yet. Create daily quests you want to keep."}
              {type === "todo" && "No todos yet. Add one-off tasks you want to conquer."}
            </p>
          )}
          {items.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onHabitGood={type === "habit" ? handleHabitGood : undefined}
              onHabitBad={type === "habit" ? handleHabitBad : undefined}
              onToggle={type !== "habit" ? handleToggle : undefined}
              onOpenEdit={handleOpenEdit}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Quests</h2>
          <p className="text-xs text-slate-500">
            Track your habits, dailies, and todos to earn rewards.
          </p>
        </div>
        <Button
          size="sm"
          variant="primary"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-1"
        >
          <PlusCircle className="h-4 w-4" />
          New Quest
        </Button>
      </div>

      {view === "all" && (
        <div className="grid gap-4 md:grid-cols-3">
          {renderSection("Habits", habits, "habit")}
          {renderSection("Dailies", dailies, "daily")}
          {renderSection("Todos", todos, "todo")}
        </div>
      )}

      {view === "habits" && <div className="space-y-3">{renderSection("Habits", habits, "habit")}</div>}
      {view === "dailies" && <div className="space-y-3">{renderSection("Dailies", dailies, "daily")}</div>}
      {view === "todos" && <div className="space-y-3">{renderSection("Todos", todos, "todo")}</div>}

      <CreateTaskModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
      <EditTaskModal
        isOpen={!!editingTask}
        task={editingTask}
        onClose={() => setEditingTask(null)}
      />
    </div>
  );
}

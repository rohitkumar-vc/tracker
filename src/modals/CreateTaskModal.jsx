import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { Modal } from "../components/ui/Modal.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Button } from "../components/ui/Button.jsx";

export function CreateTaskModal({ isOpen, onClose }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [type, setType] = useState("habit");
  const [difficulty, setDifficulty] = useState("easy");
  const [tagsInput, setTagsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!user || submitting) return;

    if (!title.trim()) {
      toast.error("Title is required", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
      return;
    }

    setSubmitting(true);

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const tasksRef = collection(db, "users", user.uid, "tasks");

    try {
      await addDoc(tasksRef, {
        title: title.trim(),
        type,
        difficulty,
        tags,
        completed: false,
        streak: 0,
        history: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast.success("Quest created", {
        style: { background: "#ecfdf3", color: "#166534" }
      });

      setTitle("");
      setType("habit");
      setDifficulty("easy");
      setTagsInput("");
      onClose?.();
    } catch (error) {
      toast.error("Failed to create quest", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Quest"
      description="Create a new habit, daily, or todo to track in your LifeQuest."
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        <Input
          label="Title"
          placeholder="Drink water, deep work, workout..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1 text-left">
            <label className="block text-xs font-medium text-slate-600">
              Type
            </label>
            <select
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="habit">Habit</option>
              <option value="daily">Daily</option>
              <option value="todo">Todo</option>
            </select>
          </div>

          <div className="space-y-1 text-left">
            <label className="block text-xs font-medium text-slate-600">
              Difficulty
            </label>
            <select
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="trivial">Trivial</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <Input
          label="Tags"
          placeholder="Health, Work, Focus (comma separated)"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={submitting}>
            {submitting ? "Creating..." : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

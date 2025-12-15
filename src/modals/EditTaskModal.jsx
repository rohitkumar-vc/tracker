import React, { useEffect, useState } from "react";
import { deleteDoc, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { Modal } from "../components/ui/Modal.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Button } from "../components/ui/Button.jsx";

export function EditTaskModal({ isOpen, onClose, task }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState("easy");
  const [tagsInput, setTagsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!task) {
      setTitle("");
      setDifficulty("easy");
      setTagsInput("");
      return;
    }

    setTitle(task.title || "");
    setDifficulty(task.difficulty || "easy");
    setTagsInput((task.tags || []).join(", "));
  }, [task]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!user || !task || submitting) return;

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

    try {
      const taskRef = doc(db, "users", user.uid, "tasks", task.id);
      await updateDoc(taskRef, {
        title: title.trim(),
        difficulty,
        tags,
        updatedAt: serverTimestamp()
      });

      toast.success("Quest updated", {
        style: { background: "#ecfdf3", color: "#166534" }
      });

      onClose?.();
    } catch (error) {
      toast.error("Failed to update quest", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !task || submitting) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this quest? This cannot be undone."
    );
    if (!confirmed) return;

    setSubmitting(true);

    try {
      const taskRef = doc(db, "users", user.uid, "tasks", task.id);
      await deleteDoc(taskRef);

      toast.success("Quest deleted", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });

      onClose?.();
    } catch (error) {
      toast.error("Failed to delete quest", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!task) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Quest"
      description="Update the details of your quest or delete it if it's no longer needed."
    >
      <form onSubmit={handleSave} className="space-y-4 text-left">
        <Input
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1 text-left">
            <label className="block text-xs font-medium text-slate-600">
              Type
            </label>
            <input
              value={task.type}
              disabled
              className="w-full cursor-not-allowed rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500"
            />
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
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
        />

        <div className="flex items-center justify-between gap-3 pt-3">
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleDelete}
            disabled={submitting}
          >
            Delete Quest
          </Button>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={submitting}>
              {submitting ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

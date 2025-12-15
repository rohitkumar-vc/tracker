import React, { useEffect, useState } from "react";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import toast from "react-hot-toast";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { Button } from "./ui/Button.jsx";
import { Input } from "./ui/Input.jsx";

export function ProfileSection() {
  const { user, userDoc, setUserDoc } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [tagline, setTagline] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const profile = userDoc?.profile || {};
    setDisplayName(profile.displayName || "");
    setTagline(profile.tagline || "");
    setAvatarEmoji(profile.avatarEmoji || "");
  }, [userDoc]);

  if (!user) {
    return null;
  }

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const userRef = doc(db, "users", user.uid);
      const profile = {
        displayName: displayName.trim() || null,
        tagline: tagline.trim() || null,
        avatarEmoji: avatarEmoji.trim() || null
      };

      await updateDoc(userRef, {
        profile,
        updatedAt: serverTimestamp()
      });

      setUserDoc?.({
        ...(userDoc || {}),
        profile
      });

      toast.success("Profile updated", {
        style: { background: "#ecfdf3", color: "#166534" }
      });
    } catch (error) {
      toast.error("Failed to update profile", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="mt-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] items-start">
      <div className="space-y-3">
        <Input
          label="Display name"
          placeholder="Adventurer, Productivity Mage..."
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
        <Input
          label="Tagline"
          placeholder="Leveling up my real life one quest at a time."
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
        />
        <Input
          label="Avatar emoji"
          placeholder="⚔️"
          value={avatarEmoji}
          onChange={(e) => setAvatarEmoji(e.target.value)}
        />
        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Preview
        </p>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-xl">
            {avatarEmoji || "🧙"}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {displayName || (user.email ? user.email.split("@")[0] : "Adventurer")}
            </p>
            <p className="text-[11px] text-slate-500">
              {tagline || "Welcome back to your LifeQuest."}
            </p>
          </div>
        </div>
        <div className="mt-3 grid gap-2 text-[11px] md:grid-cols-2">
          <div className="rounded-lg bg-white p-3">
            <p className="text-slate-400">Email</p>
            <p className="font-medium text-slate-800 break-all">{user.email || "Guest"}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-slate-400">Difficulty multiplier</p>
            <p className="font-medium text-slate-800">
              {userDoc?.settings?.difficultyMultiplier ?? 1}x
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

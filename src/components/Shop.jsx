import React, { useEffect, useState } from "react";
import { collection, addDoc, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { Coins, ShoppingBag, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext.jsx";
import { useGame } from "../context/GameContext.jsx";
import { Button } from "./ui/Button.jsx";
import { Input } from "./ui/Input.jsx";

export function Shop() {
  const { user } = useAuth();
  const { stats } = useGame();
  const [rewards, setRewards] = useState([]);
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("");
  const [icon, setIcon] = useState("");

  useEffect(() => {
    if (!user) {
      setRewards([]);
      return;
    }

    const rewardsRef = collection(db, "users", user.uid, "rewards");
    const unsubscribe = onSnapshot(rewardsRef, (snapshot) => {
      setRewards(
        snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data()
        }))
      );
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreateReward = async (event) => {
    event.preventDefault();
    if (!user) return;

    const parsedCost = Number(cost);
    if (!title || !Number.isFinite(parsedCost) || parsedCost <= 0) {
      toast.error("Enter a valid title and positive cost", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
      return;
    }

    const rewardsRef = collection(db, "users", user.uid, "rewards");
    await addDoc(rewardsRef, {
      title,
      cost: parsedCost,
      icon: icon || "🎁",
      createdAt: serverTimestamp()
    });

    setTitle("");
    setCost("");
    setIcon("");

    toast.success("Reward added", {
      style: { background: "#ecfdf3", color: "#166534" }
    });
  };

  const handlePurchase = async (reward) => {
    if (!user || !stats) return;

    const currentGold = stats.gold ?? 0;
    if (currentGold < reward.cost) {
      toast.error("Not enough gold", {
        style: { background: "#fef2f2", color: "#b91c1c" }
      });
      return;
    }

    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, {
      stats: {
        ...stats,
        gold: currentGold - reward.cost
      },
      updatedAt: serverTimestamp()
    });

    toast("-" + reward.cost + " Gold", {
      style: { background: "#fffbeb", color: "#92400e" }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShoppingBag className="h-4 w-4 text-amber-400" />
            Reward Shop
          </h2>
          <p className="text-xs text-slate-500">
            Spend your hard-earned gold on custom rewards.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-700 border border-amber-200">
          <Coins className="h-3 w-3" />
          <span>{stats?.gold ?? 0} Gold</span>
        </div>
      </div>

      <form
        onSubmit={handleCreateReward}
        className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-100 p-4 md:grid-cols-[1.5fr_0.8fr_0.7fr_auto] md:items-end"
      >
        <Input
          label="Reward"
          placeholder="Watch an episode, buy a treat..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <Input
          label="Cost (Gold)"
          type="number"
          min="1"
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
        <Input
          label="Icon"
          placeholder="🎁"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
        />
        <Button
          type="submit"
          size="md"
          variant="primary"
          className="mt-2 inline-flex items-center gap-1 md:mt-0"
        >
          <PlusCircle className="h-4 w-4" />
          Add
        </Button>
      </form>

      <div className="grid gap-3 md:grid-cols-3">
        {rewards.length === 0 && (
          <p className="col-span-full text-xs text-slate-500">
            No rewards yet. Create something fun to spend your gold on.
          </p>
        )}
        {rewards.map((reward) => (
          <div
            key={reward.id}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-800 shadow-sm"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-base">
                    {reward.icon || "🎁"}
                  </div>
                  <div className="font-medium leading-tight">
                    {reward.title}
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 text-xs text-amber-700">
                  <Coins className="h-3 w-3" />
                  <span>{reward.cost}</span>
                </div>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="mt-4 w-full border-amber-200 text-amber-700 hover:bg-amber-50"
              onClick={() => handlePurchase(reward)}
            >
              Redeem
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

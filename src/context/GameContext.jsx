import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch
} from "firebase/firestore";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { db } from "../firebase";
import { useAuth } from "./AuthContext";

const XP_GOLD_VALUES = {
  trivial: { xp: 5, gold: 1 },
  easy: { xp: 10, gold: 2 },
  medium: { xp: 20, gold: 5 },
  hard: { xp: 40, gold: 10 }
};

const DAMAGE_VALUES = {
  trivial: 2,
  easy: 5,
  medium: 10,
  hard: 15
};

const GameContext = createContext(null);

export const GameProvider = ({ children }) => {
  const { user, userLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [gameLoading, setGameLoading] = useState(true);
  const [daySummary, setDaySummary] = useState(null);
  const [levelUpInfo, setLevelUpInfo] = useState(null);
  const [deathInfo, setDeathInfo] = useState(null);
  const newDayCheckedRef = useRef(false);

  useEffect(() => {
    if (!user) {
      setStats(null);
      setSettings(null);
      setGameLoading(false);
      newDayCheckedRef.current = false;
      return;
    }

    const fallbackStats = {
      level: 1,
      xp: 0,
      hp: 50,
      maxHp: 50,
      gold: 0
    };
    const fallbackSettings = {
      theme: "dark",
      difficultyMultiplier: 1
    };

    const userRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (data.stats) setStats(data.stats);
          if (data.settings) setSettings(data.settings);
        } else {
          setStats((prev) => prev || fallbackStats);
          setSettings((prev) => prev || fallbackSettings);
        }
        setGameLoading(false);
      },
      (error) => {
        console.error("Failed to subscribe to user document", error);
        setStats((prev) => prev || fallbackStats);
        setSettings((prev) => prev || fallbackSettings);
        setGameLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const ensureNewDayCheck = useCallback(async () => {
    if (!user || userLoading || newDayCheckedRef.current) return;
    newDayCheckedRef.current = true;

    try {
      const uid = user.uid;
      const userRef = doc(db, "users", uid);
      const snapshot = await getDoc(userRef);
      if (!snapshot.exists()) return;

      const data = snapshot.data();
      const today = format(new Date(), "yyyy-MM-dd");
      const lastLoginDate = data.lastLoginDate || today;

      if (lastLoginDate === today) {
        if (!data.lastLoginDate) {
          await updateDoc(userRef, {
            lastLoginDate: today,
            updatedAt: serverTimestamp()
          });
        }
        return;
      }

      const tasksRef = collection(db, "users", uid, "tasks");
      const q = query(tasksRef, where("type", "==", "daily"));
      const tasksSnapshot = await getDocs(q);

      if (tasksSnapshot.empty) {
        await updateDoc(userRef, {
          lastLoginDate: today,
          updatedAt: serverTimestamp()
        });
        return;
      }

      const batch = writeBatch(db);
      const missedDailies = [];
      const completedDailies = [];
      let totalDamage = 0;

      tasksSnapshot.forEach((docSnap) => {
        const task = docSnap.data();
        const difficulty = task.difficulty || "easy";
        const damage = DAMAGE_VALUES[difficulty] ?? 5;

        if (!task.completed) {
          missedDailies.push({ id: docSnap.id, ...task, damage });
          totalDamage += damage;
          batch.update(docSnap.ref, {
            completed: false,
            streak: 0
          });
        } else {
          const newStreak = (task.streak || 0) + 1;
          completedDailies.push({ id: docSnap.id, ...task, newStreak });
          batch.update(docSnap.ref, {
            completed: false,
            streak: newStreak
          });
        }
      });

      let currentStats =
        data.stats ||
        {
          level: 1,
          xp: 0,
          hp: 50,
          maxHp: 50,
          gold: 0
        };

      let newHp = currentStats.hp - totalDamage;
      let newGold = currentStats.gold;
      let newLevel = currentStats.level;
      let died = false;
      let lostLevels = 0;

      if (newHp <= 0) {
        died = true;
        lostLevels = newLevel > 1 ? 1 : 0;
        newLevel = Math.max(1, newLevel - 1);
        newGold = 0;
        newHp = 50;
      }

      currentStats = {
        ...currentStats,
        hp: newHp,
        gold: newGold,
        level: newLevel
      };

      batch.update(userRef, {
        stats: currentStats,
        lastLoginDate: today,
        updatedAt: serverTimestamp()
      });

      await batch.commit();

      if (totalDamage > 0 || missedDailies.length > 0 || completedDailies.length > 0) {
        setDaySummary({
          totalDamage,
          missedDailies,
          completedDailies,
          died,
          lostLevels,
          date: today
        });

        if (totalDamage > 0) {
          toast.error(`-${totalDamage} HP`, {
            style: { background: "#0f172a", color: "#fca5a5" }
          });
        }
      }
    } catch (error) {
      console.error("New day check failed", error);
    }
  }, [user, userLoading]);

  useEffect(() => {
    ensureNewDayCheck();
  }, [ensureNewDayCheck]);

  const applyReward = useCallback(
    async (task, options = {}) => {
      if (!user || !stats) return;

      const difficultyKey = task.difficulty && XP_GOLD_VALUES[task.difficulty] ? task.difficulty : "easy";
      const base = XP_GOLD_VALUES[difficultyKey];
      let xpGain = base.xp;
      let goldGain = base.gold;
      const isCritical = Math.random() < 0.05;

      if (isCritical) {
        xpGain *= 2;
        goldGain *= 2;
      }

      let newXp = stats.xp + xpGain;
      let newGold = stats.gold + goldGain;
      let newHp = stats.hp;
      let newLevel = stats.level;
      let newMaxHp = stats.maxHp;
      let leveledUp = false;

      const threshold = (level) => level * 1000;

      while (newXp >= threshold(newLevel)) {
        newXp -= threshold(newLevel);
        newLevel += 1;
        newHp = newMaxHp;
        leveledUp = true;
      }

      const userRef = doc(db, "users", user.uid);
      const updates = {
        stats: {
          ...stats,
          xp: newXp,
          gold: newGold,
          hp: newHp,
          level: newLevel,
          maxHp: newMaxHp
        },
        updatedAt: serverTimestamp()
      };

      await updateDoc(userRef, updates);

      if (task.id) {
        const taskRef = doc(db, "users", user.uid, "tasks", task.id);
        await updateDoc(taskRef, {
          completed: task.type === "habit" ? task.completed ?? false : true,
          history: [...(task.history || []), new Date().toISOString()]
        });
      }

      setStats((prev) =>
        prev
          ? {
              ...prev,
              xp: newXp,
              gold: newGold,
              hp: newHp,
              level: newLevel,
              maxHp: newMaxHp
            }
          : prev
      );

      toast.success(`+${xpGain} XP`, {
        style: { background: "#0f172a", color: "#facc15" }
      });

      if (goldGain > 0) {
        toast.success(`+${goldGain} Gold`, {
          style: { background: "#0f172a", color: "#fbbf24" }
        });
      }

      if (isCritical) {
        toast.success("CRITICAL HIT!", {
          style: { background: "#0f172a", color: "#f97316", fontWeight: 700 }
        });
      }

      if (leveledUp) {
        setLevelUpInfo({
          newLevel,
          xp: newXp,
          gold: newGold,
          hp: newHp,
          maxHp: newMaxHp
        });
      }
    },
    [user, stats]
  );

  const applyDamage = useCallback(
    async (amount, source) => {
      if (!user || !stats || amount <= 0) return;

      let newHp = stats.hp - amount;
      let newGold = stats.gold;
      let newLevel = stats.level;
      let died = false;
      let lostLevels = 0;

      if (newHp <= 0) {
        died = true;
        lostLevels = newLevel > 1 ? 1 : 0;
        newLevel = Math.max(1, newLevel - 1);
        newGold = 0;
        newHp = 50;
      }

      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        stats: {
          ...stats,
          hp: newHp,
          gold: newGold,
          level: newLevel
        },
        updatedAt: serverTimestamp()
      });

      setStats((prev) =>
        prev
          ? {
              ...prev,
              hp: newHp,
              gold: newGold,
              level: newLevel
            }
          : prev
      );

      toast.error(`-${amount} HP`, {
        style: { background: "#0f172a", color: "#fca5a5" }
      });

      if (died) {
        setDeathInfo({
          source,
          lostLevels
        });
      }
    },
    [user, stats]
  );

  const value = {
    stats,
    settings,
    gameLoading,
    daySummary,
    levelUpInfo,
    deathInfo,
    clearDaySummary: () => setDaySummary(null),
    clearLevelUpInfo: () => setLevelUpInfo(null),
    clearDeathInfo: () => setDeathInfo(null),
    applyReward,
    applyDamage,
    runNewDayCheck: ensureNewDayCheck
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
};

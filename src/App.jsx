import { useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import { useGame } from "./context/GameContext.jsx";
import { TaskList } from "./components/TaskList.jsx";
import { Shop } from "./components/Shop.jsx";
import { Dashboard } from "./components/Dashboard.jsx";
import { ProfileSection } from "./components/ProfileSection.jsx";
import { DaySummaryModal } from "./modals/DaySummaryModal.jsx";
import { LevelUpModal } from "./modals/LevelUpModal.jsx";
import { DeathModal } from "./modals/DeathModal.jsx";
import { Moon, Sun } from "lucide-react";

function App() {
  const { user, userDoc, userLoading } = useAuth();
  const { gameLoading, stats, settings } = useGame();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [theme, setTheme] = useState("light");

  const displayName =
    userDoc?.profile?.displayName ||
    (user?.email ? user.email.split("@")[0] : null) ||
    "Adventurer";

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("lifequest-theme");
      if (stored === "light" || stored === "dark") {
        setTheme(stored);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("lifequest-theme", theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  if (userLoading || gameLoading) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex items-center justify-center">
        <div className="text-sm text-slate-500">Loading LifeQuest OS...</div>
      </div>
    );
  }

  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900"
      }`}
    >
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur ${
          isDark ? "border-slate-800 bg-slate-900/90" : "border-slate-200 bg-white/90"
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-base font-semibold tracking-tight">
              LifeQuest OS
            </div>
            <div className="text-xs text-slate-500">
              Level {stats?.level ?? 1} | {stats?.xp ?? 0} XP | {stats?.gold ?? 0} Gold
            </div>
          </div>
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/80 px-2.5 py-1 text-[11px] font-medium text-slate-700 shadow-sm cursor-pointer hover:bg-slate-100"
            >
              {isDark ? (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-slate-600" />
              )}
              <span>{isDark ? "Light" : "Dark"} mode</span>
            </button>
            <div className="text-left text-[11px] leading-tight text-slate-500 sm:text-right">
              <div className="font-medium text-slate-700">Welcome, {displayName}</div>
              <div>{user?.isAnonymous ? "Guest session" : user?.email || ""}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-4 text-base">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-slate-200 p-1">
            {["dashboard", "habits", "dailies", "todos", "shop", "profile"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-full px-3 py-1 capitalize cursor-pointer ${
                  activeTab === tab
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-500">
            Theme: {settings?.theme ?? "light"} · Difficulty: {settings?.difficultyMultiplier ?? 1}x
          </span>
        </div>

        {activeTab === "dashboard" && (
          <Dashboard onNavigate={setActiveTab} />
        )}

        {activeTab === "habits" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <TaskList view="habits" />
          </div>
        )}

        {activeTab === "dailies" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <TaskList view="dailies" />
          </div>
        )}

        {activeTab === "todos" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <TaskList view="todos" />
          </div>
        )}

        {activeTab === "shop" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <Shop />
          </div>
        )}

        {activeTab === "profile" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-700">
            <h2 className="text-base font-semibold text-slate-900">Profile</h2>
            <p className="mt-1 text-xs text-slate-500">
              Update how LifeQuest greets you and see basic account details.
            </p>
            <ProfileSection />
          </div>
        )}
      </main>

      <DaySummaryModal />
      <LevelUpModal />
      <DeathModal />
    </div>
  );
}

export default App;

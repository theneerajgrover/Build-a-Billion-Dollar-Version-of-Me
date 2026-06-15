import { useState, useRef, useEffect, FormEvent } from "react";
import { 
  AnalysisResponse, 
  UserProfile, 
  RPGSystemState, 
  RPGQuest, 
  MentorMessage, 
  SimulatedVersion, 
  RoadmapMilestone, 
  ParallelUniversePath
} from "../types";
import { 
  Award, 
  Flame, 
  User, 
  Compass, 
  MessageSquare, 
  ChevronRight, 
  CheckSquare, 
  Square, 
  Cpu, 
  TrendingUp, 
  Briefcase, 
  ShieldAlert, 
  Terminal, 
  GitCommit, 
  Layers, 
  X, 
  Send, 
  Eye, 
  ArrowRight, 
  Lock, 
  Database, 
  Code, 
  Share2, 
  Info 
} from "lucide-react";

interface DashboardScreenProps {
  data: AnalysisResponse;
  onReset: () => void;
}

export default function DashboardScreen({ data: initialData, onReset }: DashboardScreenProps) {
  // Main RPG system and roadmap states
  const [rpgState, setRpgState] = useState<RPGSystemState>(initialData.rpg);
  const [roadmap, setRoadmap] = useState(initialData.roadmap);
  const [profile] = useState<UserProfile>(initialData.profile);
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // AI Mentor state
  const [isMentorOpen, setIsMentorOpen] = useState(false);
  const [mentorMessages, setMentorMessages] = useState<MentorMessage[]>([
    {
      id: "initial-msg",
      sender: "mentor",
      text: `Welcome, ${initialData.profile.name}. I am your Strategic AI Mentor. By initiating this diagnostic, you have formally rejected the lazy path. I have locked your current level and calculated your 10x, Millionaire, and Billionaire blueprints. Which milestone should we dissect first? Ask me anything.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isMentorTyping, setIsMentorTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Level Up overlay triggers
  const [showLevelUpAlert, setShowLevelUpAlert] = useState(false);
  const [leveledUpTo, setLeveledUpTo] = useState(1);

  // Custom scrolling inside active chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mentorMessages]);

  // RPG task completions
  const handleToggleQuest = (id: string, listType: "quests" | "weeklyMissions" | "bossChallenges") => {
    let xpReward = 0;
    
    const updateList = (list: any[]) => {
      return list.map((item) => {
        if (item.id === id) {
          const updatedStatus = !item.completed;
          xpReward = updatedStatus ? item.xpReward : -item.xpReward;
          return { ...item, completed: updatedStatus };
        }
        return item;
      });
    };

    let updatedQuests = [...rpgState.quests];
    let updatedWeekly = [...rpgState.weeklyMissions];
    let updatedBosses = [...rpgState.bossChallenges];

    if (listType === "quests") {
      updatedQuests = updateList(rpgState.quests);
    } else if (listType === "weeklyMissions") {
      updatedWeekly = updateList(rpgState.weeklyMissions);
    } else if (listType === "bossChallenges") {
      updatedBosses = updateList(rpgState.bossChallenges);
    }

    // Process XP gains and level-up checks
    let newXp = rpgState.xp + xpReward;
    let newLevel = rpgState.level;
    const xpCap = rpgState.xpToNextLevel;

    if (newXp >= xpCap) {
      newXp = newXp - xpCap;
      newLevel += 1;
      setLeveledUpTo(newLevel);
      setShowLevelUpAlert(true);
      setTimeout(() => setShowLevelUpAlert(false), 4000);
    } else if (newXp < 0) {
      newXp = 0;
    }

    setRpgState(prev => ({
      ...prev,
      xp: newXp,
      level: newLevel,
      quests: updatedQuests,
      weeklyMissions: updatedWeekly,
      bossChallenges: updatedBosses
    }));
  };

  // Complete a roadmap checkpoint
  const handleToggleRoadmapStep = (planKey: keyof typeof roadmap, milestoneIndex: number, stepIndex: number) => {
    const planCopy = JSON.parse(JSON.stringify(roadmap));
    const stepCompleted = planCopy[planKey][milestoneIndex].steps[stepIndex];
    
    // Toggle completion status representing interactive milestones checking
    planCopy[planKey][milestoneIndex].completed = !planCopy[planKey][milestoneIndex].completed;
    
    // Grant bonus XP on completing Milestones!
    if (planCopy[planKey][milestoneIndex].completed) {
      let updatedXp = rpgState.xp + 100;
      let updatedLevel = rpgState.level;
      if (updatedXp >= rpgState.xpToNextLevel) {
        updatedXp -= rpgState.xpToNextLevel;
        updatedLevel += 1;
        setLeveledUpTo(updatedLevel);
        setShowLevelUpAlert(true);
        setTimeout(() => setShowLevelUpAlert(false), 4000);
      }
      setRpgState(prev => ({
        ...prev,
        xp: updatedXp,
        level: updatedLevel
      }));
    }

    setRoadmap(planCopy);
  };

  // Send message to AI Mentor
  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: MentorMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: inputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMentorMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsMentorTyping(true);

    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          history: [...mentorMessages, userMsg],
          message: userMsg.text
        })
      });

      const resJson = await response.json();
      const mentorMsg: MentorMessage = {
        id: `mentor-${Date.now()}`,
        sender: "mentor",
        text: resJson.text || "My digital links were temporarily saturated. Focus on the quests; I am analyzing your trajectory in the background.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMentorMessages(prev => [...prev, mentorMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: MentorMessage = {
        id: `mentor-err-${Date.now()}`,
        sender: "mentor",
        text: "My neural grids are operating at edge boundaries, but my core guidance holds: strip down immediate micro distractions, lock down sleep, and ship your daily codes.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMentorMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsMentorTyping(false);
    }
  };

  // Compute capability percentage score for visual meters
  const averageSubScore = Math.round(
    initialData.personality.reportCard.reduce((sum, item) => sum + item.score, 0) / 6
  );

  return (
    <div className="relative w-full max-w-7xl mx-auto space-y-6">
      {/* Absolute Level Up Cinematic Pop-up overlay */}
      {showLevelUpAlert && (
        <div id="levelup-overlay" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="text-center space-y-4 max-w-md p-8 rounded-3xl border border-emerald-500/30 bg-black/90 shadow-[0_0_60px_-10px_rgba(16,185,129,0.3)]">
            <div className="inline-flex items-center justify-center p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full animate-bounce">
              <Award className="w-12 h-12" />
            </div>
            <h1 className="text-4xl font-display font-bold text-white tracking-tight uppercase">LEVEL UP!</h1>
            <p className="text-gray-400 text-sm font-sans">
              Your systemic daily outputs have triggered a neural crystallization. You have transitioned to next cognitive node.
            </p>
            <div className="text-5xl font-mono text-emerald-400 font-bold">Lvl {leveledUpTo}</div>
            <p className="text-[10px] font-mono text-emerald-500/60 tracking-wider">RE-CALCULATING CAPABILITY INDEX</p>
            <button
              onClick={() => setShowLevelUpAlert(false)}
              className="mt-4 px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold uppercase transition-all"
            >
              Resume Blueprints
            </button>
          </div>
        </div>
      )}

      {/* Modern Cupertino Premium Header Stats Box */}
      <div className="relative overflow-hidden w-full flex flex-col md:flex-row items-center gap-6 p-6 md:p-8 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl shadow-2xl">
        {/* Ambient top lines */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />
        
        {/* User identification */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-red-600 via-orange-500 to-amber-400 text-white font-display text-2xl font-bold border border-white/10 select-none shadow-[0_0_20px_rgba(239,68,68,0.25)]">
            {profile.name.charAt(0)}
            <div className="absolute -bottom-1 -right-1 flex items-center justify-center w-6 h-6 rounded-full bg-black border border-white/10 text-orange-400 text-[10px] font-mono font-bold">
              v1
            </div>
          </div>
          <div>
            <div className="text-xl font-display font-medium text-white flex items-center gap-2">
              {profile.name}
              <span className="text-[10px] font-mono text-orange-400 bg-orange-950/20 px-2 py-0.5 rounded border border-orange-500/20 uppercase tracking-widest font-bold">
                Level {rpgState.level}
              </span>
            </div>
            <p className="text-gray-400 text-xs font-mono">
              Age {profile.age} • Strategy Session Alpha
            </p>
          </div>
        </div>

        {/* Real-time progression tracking bar info (XP System) */}
        <div className="flex-1 w-full flex flex-col gap-2">
          <div className="flex justify-between text-xs font-mono text-gray-400">
            <span>EXP PERFECTION METRIC</span>
            <span className="text-white font-medium">{rpgState.xp} / {rpgState.xpToNextLevel} XP</span>
          </div>
          <div className="relative w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <div 
              className="h-full bg-gradient-to-r from-red-500 via-orange-500 to-amber-400 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(239, 68, 68, 0.4)]"
              style={{ width: `${(rpgState.xp / rpgState.xpToNextLevel) * 100}%` }}
            />
          </div>
        </div>

        {/* Level, Streaks, Overall score meters */}
        <div className="grid grid-cols-3 gap-4 w-full md:w-auto text-center divide-x divide-white/10">
          <div className="px-2">
            <span className="block text-[9px] font-mono text-gray-500 uppercase tracking-widest">OUTPUT STREAK</span>
            <span className="text-xl font-mono text-orange-400 font-bold flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 text-orange-500 animate-pulse fill-orange-500" />
              {rpgState.streak}d
            </span>
          </div>
          <div className="px-4">
            <span className="block text-[9px] font-mono text-gray-500 uppercase tracking-widest text-center">RPG CAPABILITY INDEX</span>
            <span className="text-2xl font-mono text-white font-bold tracking-tighter">
              {averageSubScore}
            </span>
          </div>
          <div className="px-4 flex flex-col justify-center items-center">
            <button
              id="ai-mentor-nav-btn"
              onClick={() => setIsMentorOpen(true)}
              className="relative flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-500/20 bg-teal-950/20 text-teal-300 font-mono text-[10px] font-bold tracking-wider uppercase hover:bg-teal-900/40 hover:border-teal-500/40 transition-all select-none shadow-[0_0_15px_rgba(20,184,166,0.1)]"
            >
              <MessageSquare className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
              AI MENTOR
            </button>
          </div>
        </div>
      </div>

      {/* Main Feature Menu Tabs */}
      <div className="flex overflow-x-auto gap-1 pb-1 bg-white/5 p-1 rounded-2xl border border-white/5 custom-scrollbar select-none">
        {[
          { id: "dashboard", label: "Dashboard & RPG", icon: Compass },
          { id: "personality", label: "Personality Report", icon: User },
          { id: "simulator", label: "Future Simulator", icon: Cpu },
          { id: "roadmap", label: "Billion-Dollar Roadmap", icon: GitCommit },
          { id: "universes", label: "Parallel Universes", icon: Layers },
          { id: "pitch", label: "Unicorn Pitch Deck", icon: Terminal }
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide whitespace-nowrap transition-all ${
                isActive
                  ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-600/10"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <IconComp className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
        <div className="flex-1" />
        <button
          onClick={onReset}
          className="text-xs font-mono font-bold tracking-widest text-red-400 bg-red-950/10 hover:bg-red-950/20 border border-red-900/20 px-4 py-2 rounded-xl transition-all"
        >
          RESET PROFILE
        </button>
      </div>

      {/* Tab Area Renderings */}

      {/* 1. Life RPG & Dashboard screen */}
      {activeTab === "dashboard" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Left panel: Custom Dynamic level scores graph charting & achievements */}
          <div className="lg:col-span-1 space-y-6">
            {/* Visual Spider Core dimensions graph utilizing raw responsive SVGs */}
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-sm font-mono tracking-widest text-gray-400 uppercase mb-4 flex items-center justify-between">
                <span>Rhythm Radar Balance</span>
                <span className="text-[10px] text-orange-400">Lvl {rpgState.level}</span>
              </h3>
              
              <div className="relative w-full aspect-square flex items-center justify-center p-2">
                {/* SVG radar structure mimicking futuristic analytical grid */}
                <svg viewBox="-100 -100 200 200" className="w-full max-w-[220px]">
                  {/* Outer boundaries rings */}
                  {[20, 40, 60, 80, 100].map((radius) => (
                    <circle
                      key={radius}
                      r={radius}
                      fill="none"
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth="0.8"
                    />
                  ))}
                  
                  {/* Dimension lines */}
                  {Array.from({ length: 6 }).map((_, i) => {
                    const angle = (i * Math.PI) / 3;
                    return (
                      <line
                        key={i}
                        x1="0"
                        y1="0"
                        x2={100 * Math.sin(angle)}
                        y2={-100 * Math.cos(angle)}
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="0.8"
                      />
                    );
                  })}

                  {/* Dynamic capability area polygon mapping standard scores */}
                  {(() => {
                    const points = initialData.personality.reportCard.map((item, i) => {
                      const angle = (i * Math.PI) / 3;
                      const rad = item.score;
                      return `${rad * Math.sin(angle)},${-rad * Math.cos(angle)}`;
                    }).join(" ");

                    return (
                      <>
                        <polygon
                          points={points}
                          fill="rgba(239,68,68,0.15)"
                          stroke="rgb(239,68,68)"
                          strokeWidth="1.5"
                          className="animate-pulse"
                        />
                        {/* Point nodes */}
                        {initialData.personality.reportCard.map((item, i) => {
                          const angle = (i * Math.PI) / 3;
                          const rad = item.score;
                          return (
                            <circle
                              key={i}
                              cx={rad * Math.sin(angle)}
                              cy={-rad * Math.cos(angle)}
                              r="3.5"
                              fill="#EF4444"
                              stroke="#000"
                              strokeWidth="1"
                            />
                          );
                        })}
                      </>
                    );
                  })()}

                  {/* Labels on SVG space */}
                  {initialData.personality.reportCard.map((item, i) => {
                    const angle = (i * Math.PI) / 3;
                    const x = 115 * Math.sin(angle);
                    const y = -115 * Math.cos(angle);
                    return (
                      <text
                        key={i}
                        x={x}
                        y={y + 3}
                        textAnchor="middle"
                        fill="rgba(255,255,255,0.4)"
                        fontSize="10"
                        fontFamily="monospace"
                        className="tracking-tighter select-none font-medium"
                      >
                        {item.category.slice(0, 4).toUpperCase()}
                      </text>
                    );
                  })}
                </svg>
              </div>

              {/* Dynamic Legend listing report categories */}
              <div className="grid grid-cols-2 gap-2.5 mt-4 font-mono select-none">
                {initialData.personality.reportCard.map((item, index) => (
                  <div key={index} className="flex flex-col p-2 bg-white/5 rounded-xl border border-white/5">
                    <span className="text-[9px] text-gray-500 uppercase tracking-widest">{item.category}</span>
                    <span className="text-sm font-semibold text-white mt-0.5">{item.score}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RPG Achievements collection card */}
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-sm font-mono tracking-widest text-gray-400 uppercase mb-4 flex items-center justify-between">
                <span>Unlockable Badges</span>
                <span className="text-[10px] text-orange-400 font-bold">{rpgState.achievements.filter(a => a.unlocked).length} UNLOCKED</span>
              </h3>
              
              <div className="space-y-3">
                {rpgState.achievements.map((ach) => (
                  <div 
                    key={ach.id} 
                    className={`flex items-center gap-3.5 p-3 rounded-xl border transition-all ${
                      ach.unlocked 
                        ? "bg-amber-950/10 border-amber-500/20 text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.05)]" 
                        : "bg-white/5 border-white/5 text-gray-500"
                    }`}
                  >
                    <div className={`p-2.5 rounded-lg ${ach.unlocked ? "bg-amber-500/10" : "bg-white/5"}`}>
                      <Award className={`w-5 h-5 ${ach.unlocked ? "text-amber-400 animate-pulse" : "text-gray-600"}`} />
                    </div>
                    <div className="flex-1">
                      <div className={`text-xs font-semibold ${ach.unlocked ? "text-white" : "text-gray-400"}`}>{ach.title}</div>
                      <div className="text-[10px] font-sans text-gray-500 mt-0.5">{ach.requirement}</div>
                    </div>
                    {!ach.unlocked && <Lock className="w-3.5 h-3.5 text-gray-600 flex-shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle/Right: Interactive daily quests, weekly missions, and boss challenges */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Quests Segment */}
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-mono tracking-widest text-gray-400 uppercase flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-ping" />
                  Active Daily Quests
                </h3>
                <span className="text-[10px] font-mono text-gray-500 font-medium uppercase">RESETS IN 18 HOURS</span>
              </div>

              <div className="space-y-3">
                {rpgState.quests.map((q) => (
                  <div 
                    key={q.id}
                    onClick={() => handleToggleQuest(q.id, "quests")}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-all ${
                      q.completed 
                        ? "bg-emerald-950/10 border-emerald-500/30 text-emerald-100 shadow-[0_2px_10px_rgba(16,185,129,0.05)]" 
                        : "bg-white/5 border-white/10 hover:border-white/20 text-white"
                    }`}
                  >
                    <button type="button" className="mt-0.5 text-emerald-400 hover:scale-105 transition-all">
                      {q.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                    <div className="flex-1">
                      <div className={`text-xs font-medium leading-relaxed font-sans ${q.completed ? "line-through text-gray-500" : ""}`}>
                        {q.quest}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 font-mono text-[9px]">
                        <span className="text-orange-400 bg-orange-950/30 px-1.5 py-0.5 rounded border border-orange-500/10 uppercase font-bold tracking-wider">{q.category}</span>
                        <span className="text-emerald-400 font-bold">+{q.xpReward} XP</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly Missions Segment */}
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-sm font-mono tracking-widest text-gray-400 uppercase mb-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                Deeper Weekly Missions
              </h3>

              <div className="space-y-3">
                {rpgState.weeklyMissions.map((q) => (
                  <div 
                    key={q.id}
                    onClick={() => handleToggleQuest(q.id, "weeklyMissions")}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer select-none transition-all ${
                      q.completed 
                        ? "bg-emerald-950/10 border-emerald-500/30 text-emerald-100 shadow-[0_2px_10px_rgba(16,185,129,0.05)]" 
                        : "bg-white/5 border-white/10 hover:border-white/20 text-white"
                    }`}
                  >
                    <button type="button" className="mt-0.5 hover:scale-105 transition-all text-emerald-400">
                      {q.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-500 fill-emerald-500/20" />
                      ) : (
                        <Square className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                    <div className="flex-1">
                      <div className={`text-xs font-medium leading-relaxed font-sans ${q.completed ? "line-through text-gray-500" : ""}`}>
                        {q.quest}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 font-mono text-[9px]">
                        <span className="text-red-400 bg-red-950/30 px-1.5 py-0.5 rounded border border-red-500/10 uppercase font-bold tracking-wider">{q.category}</span>
                        <span className="text-emerald-400 font-bold">+{q.xpReward} XP</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Boss Challenges - Strategic psychological barriers */}
            <div className="p-6 rounded-3xl border border-white/10 bg-red-950/5 shadow-[inset_0_0_20px_rgba(239,68,68,0.02)]">
              <h3 className="text-sm font-mono tracking-widest text-red-400 uppercase mb-4 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500 animate-pulse" />
                EPIC BOSS CHALLENGES (Blocker Destructors)
              </h3>

              <div className="space-y-4">
                {rpgState.bossChallenges.map((boss) => (
                  <div 
                    key={boss.id}
                    className={`flex flex-col md:flex-row items-start md:items-center gap-4 p-4 rounded-2xl border transition-all ${
                      boss.completed 
                        ? "bg-emerald-950/10 border-emerald-500/20 text-emerald-200" 
                        : "bg-white/5 border-red-500/10 text-white"
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-sm font-display font-medium text-white">
                        <span className="text-red-500 font-bold">☠️ {boss.bossName}</span>
                        {boss.completed && <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded tracking-wide border border-emerald-500/20">SLAIN</span>}
                      </div>
                      <p className="text-xs text-gray-400 font-sans mt-1.5 leading-relaxed">{boss.challengeDescription}</p>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto mt-3 md:mt-0 justify-between md:justify-end">
                      <span className="font-mono text-xs font-bold text-emerald-400">+{boss.xpReward} XP</span>
                      <button
                        type="button"
                        onClick={() => handleToggleQuest(boss.id, "bossChallenges")}
                        className={`font-mono text-[10px] font-bold tracking-wider uppercase px-4 py-2 rounded-xl border transition-all select-none ${
                          boss.completed 
                            ? "bg-emerald-900/20 border-emerald-500/30 text-emerald-300" 
                            : "bg-red-500/10 border-red-500/20 text-red-300 hover:bg-red-500/20"
                        }`}
                      >
                        {boss.completed ? "SLAY RE-ENGAGE" : "MARK AS SLAIN"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. AI Personality Analysis Tab */}
      {activeTab === "personality" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Report card visually */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-sm font-mono tracking-widest text-gray-400 uppercase mb-4">Aspirant Score Report</h3>
              <div className="space-y-4 select-none">
                {initialData.personality.reportCard.map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-white font-medium">{item.category}</span>
                      <span className="text-gray-400 font-bold">{item.score}%</span>
                    </div>
                    <div className="relative w-full h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ width: `${item.score}%`, backgroundColor: item.color }} 
                      />
                    </div>
                    <p className="text-[10px] text-gray-500 font-sans leading-relaxed">{item.feedback}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed Strengths, opportunities, hidden potentials */}
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths mapping */}
              <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
                <h3 className="text-sm font-mono tracking-widest text-emerald-400 uppercase mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                  Amplified Strengths
                </h3>
                <div className="space-y-4">
                  {initialData.personality.strengths.map((str, i) => (
                    <div key={i} className="p-3 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex justify-between text-xs font-semibold text-white">
                        <span>{str.name}</span>
                        <span className="font-mono text-[10px] text-emerald-400">{str.score}/100 Power</span>
                      </div>
                      <p className="text-xs text-gray-400 font-sans mt-1 leading-relaxed">{str.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weaknesses mapping */}
              <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
                <h3 className="text-sm font-mono tracking-widest text-red-400 uppercase mb-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                  Strategic Bottlenecks
                </h3>
                <div className="space-y-4">
                  {initialData.personality.weaknesses.map((w, i) => (
                    <div key={i} className="p-3 bg-white/5 rounded-2xl border border-white/5">
                      <div className="flex justify-between text-xs font-semibold text-white">
                        <span>{w.name}</span>
                        <span className="font-mono text-[10px] text-red-400">{w.score}/100 Impact</span>
                      </div>
                      <p className="text-xs text-gray-400 font-sans mt-1 leading-relaxed">{w.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Hidden potentials, beliefs & Growth opportunites bento card */}
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="text-xs font-mono tracking-widest text-amber-300 uppercase mb-3">Hidden Latent potentials</h4>
                <ul className="space-y-2.5 font-sans text-xs text-gray-400 leading-relaxed">
                  {initialData.personality.hiddenTalents.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-amber-400 font-bold select-none">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-mono tracking-widest text-red-300 uppercase mb-3">Limiting Subconscious Beliefs</h4>
                <ul className="space-y-2.5 font-sans text-xs text-gray-400 leading-relaxed">
                  {initialData.personality.limitingBeliefs.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-red-400 font-bold select-none">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-mono tracking-widest text-teal-300 uppercase mb-3">Critical Growth Vectors</h4>
                <ul className="space-y-2.5 font-sans text-xs text-gray-400 leading-relaxed">
                  {initialData.personality.growthOpportunities.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-teal-400 font-bold select-none">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. Future Versions Simulator Screen */}
      {activeTab === "simulator" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="text-center max-w-xl mx-auto mb-2">
            <h3 className="text-xl font-display font-medium text-white mb-2">Quantified Trajectory Nodes</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Analyzing structural loops between identity versions. Complete quests daily inside the RPG panel to advance your operational stats securely.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 select-none">
            {initialData.simulator.map((ver) => {
              const ringColor = {
                current: "border-gray-500/20 bg-gray-950/20 text-gray-400",
                "10x": "border-blue-500/20 bg-blue-950/10 text-blue-400",
                millionaire: "border-purple-500/20 bg-purple-950/10 text-purple-400",
                billionaire: "border-amber-500/20 bg-amber-950/10 text-amber-400"
              }[ver.id];

              const iconBadge = {
                current: "SEED",
                "10x": "10x",
                millionaire: "CEO",
                billionaire: "LEGACY"
              }[ver.id];

              return (
                <div key={ver.id} className={`p-5 rounded-3xl border flex flex-col justify-between h-full hover:-translate-y-1 hover:border-white/20 transition-all ${ringColor}`}>
                  <div className="space-y-4">
                    <div className="flex justify-between items-start border-b border-white/5 pb-2">
                      <div>
                        <span className="text-[9px] font-mono tracking-widest text-gray-500 uppercase">{iconBadge} PHASE</span>
                        <h4 className="text-sm font-display font-semibold text-white mt-0.5">{ver.name}</h4>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400">{ver.income}</span>
                    </div>

                    <p className="text-[11px] text-gray-400 leading-relaxed italic">"{ver.description}"</p>

                    <div className="space-y-3 font-sans text-xs">
                      <div>
                        <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-widest">Active Arsenal</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {ver.skills.map((s, i) => (
                            <span key={i} className="text-[9px] font-mono bg-white/5 px-2 py-0.5 rounded text-white">{s}</span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-widest">High-Power Habits</span>
                        <p className="text-gray-300 mt-0.5 leading-relaxed">{ver.habits.join(", ")}</p>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-widest">Social Network Nodes</span>
                        <p className="text-gray-300 mt-0.5 leading-relaxed">{ver.network.join(", ")}</p>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-widest">Operational Mindset</span>
                        <p className="text-orange-200/80 mt-0.5 leading-relaxed font-mono text-[10px]">{ver.mindset}</p>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono text-gray-500 uppercase tracking-widest">Typical Lifestyle</span>
                        <p className="text-gray-400 mt-0.5 leading-relaxed">{ver.lifestyle}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Billion-Dollar Roadmap Tab */}
      {activeTab === "roadmap" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="text-center max-w-xl mx-auto mb-2">
            <h3 className="text-xl font-display font-medium text-white mb-2">Billion-Dollar Tactical Roadmaps</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Actionable increments split down from Day 1 to Year 10. Complete checkboxes to claim <strong>+100 EXP Bonus</strong> on the progression rails!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { key: "plan30Days", label: "Day 1-30", style: "border-red-500/20 bg-red-950/5", badge: "FOUNDATION" },
              { key: "plan90Days", label: "Day 31-90", style: "border-orange-500/20 bg-orange-950/5", badge: "DISTRIBUTION" },
              { key: "plan1Year", label: "Year 1", style: "border-amber-500/20 bg-amber-950/5", badge: "EQUITY SECURE" },
              { key: "plan5Years", label: "Year 5", style: "border-blue-500/20 bg-blue-950/5", badge: "SYSTEMIC SCALING" },
              { key: "plan10Years", label: "Year 10", style: "border-purple-500/20 bg-purple-950/5", badge: "EXISTENTIAL LEGACY" }
            ].map((planItem) => {
              const key = planItem.key as keyof typeof roadmap;
              const milestonesList = roadmap[key] as RoadmapMilestone[];

              return (
                <div key={key} className={`p-4 rounded-3xl border flex flex-col justify-between ${planItem.style}`}>
                  <div className="space-y-4">
                    <div className="border-b border-white/10 pb-2">
                      <span className="text-[8px] font-mono tracking-widest text-white/50">{planItem.badge}</span>
                      <h4 className="text-sm font-display font-semibold text-white mt-0.5">{planItem.label}</h4>
                    </div>

                    <div className="space-y-4">
                      {milestonesList.map((m, mIdx) => (
                        <div key={mIdx} className="space-y-2">
                          <div className="text-xs font-semibold leading-relaxed text-white">
                            ✦ {m.milestone}
                          </div>
                          <div className="space-y-1.5 font-sans text-[11px] text-gray-400">
                            {m.steps.map((st, sIdx) => (
                              <div 
                                key={sIdx} 
                                onClick={() => handleToggleRoadmapStep(key, mIdx, sIdx)}
                                className="flex items-start gap-2 cursor-pointer select-none hover:text-white p-1 rounded hover:bg-white/5 transition-all"
                              >
                                <span className="mt-0.5 text-orange-400">
                                  {m.completed ? (
                                    <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                                  ) : (
                                    <Square className="w-3.5 h-3.5 text-gray-600" />
                                  )}
                                </span>
                                <span className={m.completed ? "line-through text-gray-500" : ""}>{st}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Parallel Universe Simulator Tab */}
      {activeTab === "universes" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="text-center max-w-xl mx-auto mb-2">
            <h3 className="text-xl font-display font-medium text-white mb-2">Parallel Universe Matrix</h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              A spatial look at 5 timelines triggered by the severity of your daily focus habits. Reject the Cruze loop. Lock state variables cleanly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {initialData.universes.map((uni) => {
              const cardStyles = {
                lazy: "border-red-500/10 bg-red-950/5 hover:border-red-500/30 text-red-100",
                average: "border-gray-500/10 bg-gray-950/5 hover:border-gray-500/30 text-gray-300",
                successful: "border-blue-500/10 bg-blue-950/5 hover:border-blue-500/30 text-blue-200",
                millionaire: "border-purple-500/10 bg-purple-950/5 hover:border-purple-500/30 text-purple-200",
                billionaire: "border-amber-500/10 bg-amber-950/5 hover:border-amber-500/30 text-amber-200"
              }[uni.id];

              const pathTag = {
                lazy: "IDLE ESCAPISM",
                average: "STANDARD CLOCKED",
                successful: "SYSTEM OPERATOR",
                millionaire: "EQUITY EXECUTIVE",
                billionaire: "EXISTENTIAL LEGACY"
              }[uni.id];

              return (
                <div key={uni.id} className={`p-4 rounded-3xl border flex flex-col justify-between h-full transition-all ${cardStyles}`}>
                  <div className="space-y-3.5">
                    <div className="border-b border-white/5 pb-2">
                      <span className="text-[8px] font-mono tracking-widest text-gray-500 uppercase">{pathTag}</span>
                      <h4 className="text-xs font-display font-bold text-white mt-0.5 uppercase tracking-wide leading-tight">{uni.name}</h4>
                    </div>

                    <div className="font-mono text-[10px] text-emerald-400 font-bold bg-white/5 px-2 py-1 rounded inline-block">
                      Est. {uni.estimatedIncome}
                    </div>

                    <p className="text-[11px] font-sans text-gray-400 leading-relaxed italic border-l-2 border-orange-500/20 pl-2">
                      "{uni.story}"
                    </p>

                    <div className="space-y-2.5 font-sans text-[11px]">
                      <div>
                        <span className="block text-[8px] font-mono text-red-400 uppercase tracking-widest">Major Gaps / Mistakes</span>
                        <ul className="list-disc list-inside text-gray-400 mt-0.5 space-y-0.5 leading-relaxed">
                          {uni.mistakes.map((m, idx) => (
                            <li key={idx}>{m}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono text-emerald-400 uppercase tracking-widest">Typical Milestones</span>
                        <ul className="list-disc list-inside text-gray-400 mt-0.5 space-y-0.5 leading-relaxed">
                          {uni.achievements.map((a, idx) => (
                            <li key={idx}>{a}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <span className="block text-[8px] font-mono text-white/50 uppercase tracking-widest">Universe Timeline</span>
                        <div className="space-y-1.5 mt-1 border-l border-white/10 pl-2 font-mono text-[9px]">
                          {uni.timeline.map((item, idx) => (
                            <div key={idx}>
                              <span className="text-orange-400 font-bold">{item.year}: </span>
                              <span className="text-gray-400 font-sans text-[10px]">{item.event}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Unicorn Pitch & Tech PRD Tab (PM Founder Area) */}
      {activeTab === "pitch" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Pitch Deck Segment */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-lg font-display font-medium text-white mb-2 flex items-center gap-2">
                <Compass className="text-amber-400 w-5 h-5 animate-spin" />
                Unicorn Venture Pitch Deck
              </h3>
              <p className="text-xs text-gray-400 font-sans mb-4">
                Modeling "Build a Billion-Dollar Version of Me" as a real, scalable high-growth tech platform.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-sans text-xs">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <span className="font-mono text-[9px] text-orange-400 tracking-widest uppercase font-bold">THE CORE PROBLEM</span>
                  <p className="text-gray-300 leading-relaxed font-sans text-xs">
                    Human development is linear, dry, and lack distribution mechanics. People read self-help books reactively but fail to lock streaks, automate habits, or compare reality nodes in real-time.
                  </p>
                </div>

                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <span className="font-mono text-[9px] text-emerald-400 tracking-widest uppercase font-bold">THE AI SOLUTIONS</span>
                  <p className="text-gray-300 leading-relaxed font-sans text-xs">
                    A hyper-gamified human diagnostic and simulated environment that loops AI report cards, active levels RPG, collapsible daily milestones, 5 parallel timeline universes, and custom mental coaches safely.
                  </p>
                </div>

                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <span className="font-mono text-[9px] text-blue-400 tracking-widest uppercase font-bold">SUBSCRIPTION MONETIZATION</span>
                  <ul className="space-y-1.5 text-gray-300">
                    <li>• <strong>Free Tier:</strong> Origins form, report card, current simulator phase.</li>
                    <li>• <strong>Premium Tier ($15/Mo):</strong> Active RPG System, AI Mentor chatbot session access, 10x roadmap, collapsible timeline checkpoints.</li>
                    <li>• <strong>Unicorn Legacy Tier ($99/Mo):</strong> Unlimited parallel universe matrix checks, high-frequency mentor voice loops, personalized bio-health API links.</li>
                  </ul>
                </div>

                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-2">
                  <span className="font-mono text-[9px] text-purple-400 tracking-widest uppercase font-bold">VIRAL GROWTH LOOPS</span>
                  <p className="text-gray-300 leading-relaxed font-sans text-xs">
                    <strong>Social Credential Flex:</strong> Users export an encrypted "Capability RPG Passport" or dynamic "Billion-Dollar Spider Graph" direct to professional networking portals with 1-click embed templates.
                  </p>
                </div>
              </div>
            </div>

            {/* API Architecture description */}
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-sm font-mono tracking-widest text-teal-400 uppercase mb-3 flex items-center gap-2">
                <Code className="w-4 h-4" />
                API ARCHITECTURE DESIGN
              </h3>
              
              <div className="font-mono text-[11px] bg-white/5 p-4 rounded-xl border border-white/5 space-y-2.5">
                <div>
                  <span className="text-emerald-400 font-bold">POST /api/analyze</span>
                  <span className="text-gray-500"> - Receives structural UserProfile. Computes AI personality, report cards, simulated versions,RPG systems, 30-day schedules, and Parallel Universes narratives.</span>
                </div>
                <div>
                  <span className="text-emerald-400 font-bold">POST /api/mentor</span>
                  <span className="text-gray-500"> - Handles high-frequency conversation loops with the active executive trainer, incorporating history limits and user constraints.</span>
                </div>
                <div>
                  <span className="text-teal-400 font-bold">Database Model Reference:</span>
                  <p className="text-gray-400 font-sans text-xs mt-1.5">
                    User profiles, active XP levels, quest checklists, and conversation logs are indexed in cloud rooms using standard Firestore models. Client utilizes local mechanisms as transient caching for instantaneous rendering.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Database schema detailed bento */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-3xl border border-white/10 bg-black/40 backdrop-blur-xl">
              <h3 className="text-sm font-mono tracking-widest text-pink-400 uppercase mb-4 flex items-center gap-2">
                <Database className="w-4 h-4" />
                Database Schema
              </h3>

              <div className="space-y-4 font-mono text-[10px] text-gray-400">
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-white font-bold block mb-1">Users Collection:</span>
                  id: string (PK)<br/>
                  name: string<br/>
                  email: string<br/>
                  created_at: timestamp
                </div>

                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-white font-bold block mb-1">GameStates Collection:</span>
                  user_id: string (FK)<br/>
                  level: integer<br/>
                  xp: integer<br/>
                  streak: integer<br/>
                  last_activity: timestamp
                </div>

                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                  <span className="text-white font-bold block mb-1">Quests Collection:</span>
                  id: string (PK)<br/>
                  user_id: string (FK)<br/>
                  quest_text: string<br/>
                  category: string<br/>
                  completed: boolean<br/>
                  claimed_at: timestamp
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Modern Glass AI Mentor Dialog overlay */}
      {isMentorOpen && (
        <div id="mentor-modal" className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-2xl h-[550px] flex flex-col justify-between rounded-3xl border border-teal-500/20 bg-[#070e0f]/95 shadow-[0_0_50px_rgba(20,184,166,0.15)] overflow-hidden">
            {/* Mentor Dialog Header */}
            <div className="px-6 py-4 border-b border-teal-900/40 bg-teal-950/20 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
                  <Cpu className="w-4 h-4 animate-spin" />
                </div>
                <div>
                  <h4 className="text-xs font-mono tracking-widest text-teal-300 uppercase font-bold">Executive Advisor Board</h4>
                  <p className="text-[9px] text-gray-500 font-mono">1 Agent Active • Secure Mastermind Bridge</p>
                </div>
              </div>
              <button 
                id="close-mentor-btn"
                onClick={() => setIsMentorOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat message logs */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 custom-scrollbar">
              {mentorMessages.map((msg) => {
                const isMentor = msg.sender === "mentor";
                return (
                  <div key={msg.id} className={`flex ${isMentor ? "justify-start" : "justify-end"}`}>
                    <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed font-sans ${
                      isMentor 
                        ? "bg-teal-950/10 border border-teal-500/10 text-teal-100" 
                        : "bg-white/5 border border-white/5 text-white"
                    }`}>
                      {msg.text}
                      <span className="block text-[8px] font-mono text-gray-500 mt-1.5 text-right">{msg.timestamp}</span>
                    </div>
                  </div>
                );
              })}
              {isMentorTyping && (
                <div className="flex justify-start">
                  <div className="bg-teal-950/10 border border-teal-500/10 text-teal-300 rounded-2xl px-4 py-3 text-xs max-w-xs flex items-center gap-2">
                    <span className="animate-pulse">Thinking through tactical pivots...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Message input space */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-teal-900/40 bg-teal-950/10 flex gap-2">
              <input
                type="text"
                id="mentor-chat-input"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                placeholder="Ask advice on circadian habits, tech structures, VC funding..."
                className="flex-1 bg-white/5 focus:bg-white/10 border border-teal-500/10 focus:border-teal-400/30 rounded-xl px-4 py-3 text-xs text-white focus:outline-none placeholder-gray-600 tracking-wide transition-all"
              />
              <button
                type="submit"
                id="send-mentor-msg-btn"
                className="px-4 py-3 bg-teal-600 hover:bg-teal-500 rounded-xl text-white font-mono text-xs font-semibold uppercase flex items-center gap-1.5 shadow-[0_2px_15px_rgba(20,184,166,0.3)] select-none transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                SEND
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, FormEvent } from "react";
import { UserProfile } from "../types";
import { User, Shield, Brain, Sparkles, Activity, FileText } from "lucide-react";

interface InputScreenProps {
  onAnalyze: (profile: UserProfile) => void;
  isLoading: boolean;
}

const ELITE_PRESET: UserProfile = {
  name: "Leo Sterling",
  age: 27,
  education: "Self-taught Developer & Cognitive Science Drop-out",
  skills: "TypeScript, Python, System Architecture, UI Design, Human Psychology",
  interests: "Artificial Intelligence, Quantified Self, Deep Tech, Renewable Systems, Chess",
  strengths: "Hyper-focus capability under pressure, rapid abstract pattern matching, high social intelligence",
  weaknesses: "Severe screen distraction, hyper-activity in pursuit of shiny new concepts, inconsistent bedtime schedules",
  habits: "Drinks 4 cups of black coffee before noon, daily journaling, reads research papers at 2 AM",
  dailyRoutine: "Wakes up reactively at 8:30 AM, answers notifications first, starts building code at 11 AM, works until 8 PM, doomscrolls microblogs before sleeping on varying hours",
  financialSituation: "Has $12,000 in personal savings, freelances for $4,000/month, high linear active taxes with zero compound interest equity assets",
  careerGoals: "Eradicate routine cognitive clutter by shipping a high-leverage agentic workspace startup reaching millions of power users",
  dreamLifestyle: "Sovereign autonomy. Dual-residence (quiet carbon-neutral cabin in the forest paired with a modern city loft), absolute focus blocks without linear employment clocks, personal physical health metrics optimized by specialist doctors"
};

export default function InputScreen({ onAnalyze, isLoading }: InputScreenProps) {
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    age: 25,
    education: "",
    skills: "",
    interests: "",
    strengths: "",
    weaknesses: "",
    habits: "",
    dailyRoutine: "",
    financialSituation: "",
    careerGoals: "",
    dreamLifestyle: ""
  });

  const [activeChapter, setActiveChapter] = useState<number>(0);

  const chapters = [
    { title: "Origins", icon: User, des: "Your vital statistics and education background." },
    { title: "Arsenal", icon: Brain, des: "Your primary capabilities, interests, and mental blockers." },
    { title: "Daily Loops", icon: Activity, des: "Your current lifestyle rhythms, routines, and physical habits." },
    { title: "The Horizon", icon: Sparkles, des: "Your ultimate wealth and career aspirations." }
  ];

  const handleInputChange = (field: keyof UserProfile, value: string | number) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleAutofill = () => {
    setProfile({ ...ELITE_PRESET });
    setActiveChapter(3); // Go to final chapter for review
  };

  const handleNext = () => {
    if (activeChapter < chapters.length - 1) {
      setActiveChapter(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (activeChapter > 0) {
      setActiveChapter(prev => prev - 1);
    }
  };

  const isFormValid = () => {
    return profile.name && profile.education && profile.skills && profile.careerGoals;
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onAnalyze(profile);
  };

  return (
    <div id="input-screen" className="relative w-full max-w-4xl mx-auto rounded-3xl border border-white/10 bg-black/40 p-6 md:p-10 backdrop-blur-xl transition-all shadow-[0_0_50px_-12px_rgba(239,68,68,0.15)]">
      {/* Absolute futuristic decoration elements */}
      <div className="absolute -top-1 px-4 py-1 text-[10px] tracking-widest font-mono text-emerald-400/80 bg-emerald-900/20 border border-emerald-500/20 rounded-md select-none left-10">
        DIAGNOSTIC CORE v4.1
      </div>
      <div className="absolute top-10 right-10 flex gap-1 items-center font-mono text-[10px] text-gray-400 select-none">
        <Shield className="w-3 h-3 text-red-500/80 animate-pulse" />
        SECURE LINK ENCRYPTED
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-display font-medium tracking-tight text-white mb-3">
          Build a <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-400 to-amber-500 font-semibold">Billion-Dollar Version</span> of Me
        </h1>
        <p className="text-gray-400 font-sans text-sm md:text-base max-w-2xl mx-auto">
          Map your current human statistics. Our advanced psychological and tactical model will compile your 10x reality roadmap, unlock an active level RPG, and map your Parallel Universes.
        </p>
      </div>

      {/* Chapter Selection Rails */}
      <div className="grid grid-cols-4 gap-2 mb-8 bg-white/5 p-1 rounded-2xl border border-white/5 select-none">
        {chapters.map((chap, idx) => {
          const IconComp = chap.icon;
          const isActive = idx === activeChapter;
          return (
            <button
              key={idx}
              type="button"
              id={`chapter-${idx}-btn`}
              onClick={() => setActiveChapter(idx)}
              className={`flex flex-col md:flex-row items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs font-medium tracking-wide transition-all ${
                isActive
                  ? "bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/30 text-white shadow-[0_1px_10px_rgba(239,68,68,0.1)]"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <IconComp className={`w-4 h-4 ${isActive ? "text-orange-400" : ""}`} />
              <span className="hidden md:inline">{chap.title}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-6">
        {/* Chapter 1: Origins */}
        {activeChapter === 0 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-3 text-white border-b border-white/10 pb-2 mb-4">
              <User className="text-orange-400 w-5 h-5" />
              <h2 className="text-lg font-display font-medium">Chapter 1: Identity & Origins</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-name">Aspirant Name</label>
                <input
                  type="text"
                  required
                  id="inp-name"
                  value={profile.name}
                  onChange={e => handleInputChange("name", e.target.value)}
                  placeholder="e.g. Liam Cross"
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-age">Age</label>
                <input
                  type="number"
                  required
                  id="inp-age"
                  value={profile.age === 0 ? "" : profile.age}
                  onChange={e => handleInputChange("age", parseInt(e.target.value) || 0)}
                  placeholder="e.g. 25"
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-mono"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-education">Education Background</label>
                <input
                  type="text"
                  required
                  id="inp-education"
                  value={profile.education}
                  onChange={e => handleInputChange("education", e.target.value)}
                  placeholder="e.g. Drops-out Biotech, Specialized Courses"
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans"
                />
              </div>
            </div>
            <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-4 text-xs text-orange-200/80 leading-relaxed font-sans mt-4">
              ✨ <strong>Insight:</strong> Origins lay down your baseline neural circuitry. Even non-traditional or incomplete backgrounds yield spectacular hidden nodes of creativity.
            </div>
          </div>
        )}

        {/* Chapter 2: Arsenal */}
        {activeChapter === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-3 text-white border-b border-white/10 pb-2 mb-4">
              <Brain className="text-orange-400 w-5 h-5" />
              <h2 className="text-lg font-display font-medium">Chapter 2: Core Arsenal & Gaps</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-skills">Primary Skills</label>
                <textarea
                  required
                  id="inp-skills"
                  rows={2}
                  value={profile.skills}
                  onChange={e => handleInputChange("skills", e.target.value)}
                  placeholder="TypeScript, creative writing, fast prototyping, basic French..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-interests">Interests & Curiosities</label>
                <textarea
                  required
                  id="inp-interests"
                  rows={2}
                  value={profile.interests}
                  onChange={e => handleInputChange("interests", e.target.value)}
                  placeholder="Deeptech, decentralization, biogerontology, system theory..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-strengths">Acknowledged Strengths</label>
                <textarea
                  required
                  id="inp-strengths"
                  rows={2}
                  value={profile.strengths}
                  onChange={e => handleInputChange("strengths", e.target.value)}
                  placeholder="Hyper-focus, direct communication, sales empathy..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-weaknesses">Critical Weaknesses (Blockers)</label>
                <textarea
                  required
                  id="inp-weaknesses"
                  rows={2}
                  value={profile.weaknesses}
                  onChange={e => handleInputChange("weaknesses", e.target.value)}
                  placeholder="Procrastination on tough codes, avoiding cold calls..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
            </div>
          </div>
        )}

        {/* Chapter 3: Daily Loops */}
        {activeChapter === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-3 text-white border-b border-white/10 pb-2 mb-4">
              <Activity className="text-orange-400 w-5 h-5" />
              <h2 className="text-lg font-display font-medium">Chapter 3: Daily Habits & Vectors</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="flex flex-col gap-2 md:col-span-1">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-habits">Routine Habits</label>
                <textarea
                  required
                  id="inp-habits"
                  rows={3}
                  value={profile.habits}
                  onChange={e => handleInputChange("habits", e.target.value)}
                  placeholder="e.g. Morning coffee, late workouts, reading blogs..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
              <div className="flex flex-col gap-2 md:col-span-1">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-routine">Current Routine</label>
                <textarea
                  required
                  id="inp-routine"
                  rows={3}
                  value={profile.dailyRoutine}
                  onChange={e => handleInputChange("dailyRoutine", e.target.value)}
                  placeholder="e.g. Wake at 8, code 10-5 with breaks, watch series..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
              <div className="flex flex-col gap-2 md:col-span-1">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-finances">Financial Baseline</label>
                <textarea
                  required
                  id="inp-finances"
                  rows={3}
                  value={profile.financialSituation}
                  onChange={e => handleInputChange("financialSituation", e.target.value)}
                  placeholder="e.g. Freelancing, $15k net savings, high tax rate..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
            </div>
          </div>
        )}

        {/* Chapter 4: The Horizon */}
        {activeChapter === 3 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center gap-3 text-white border-b border-white/10 pb-2 mb-4">
              <Sparkles className="text-orange-400 w-5 h-5" />
              <h2 className="text-lg font-display font-medium">Chapter 4: The Strategic Horizon</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-goals">Primary Career Goals</label>
                <textarea
                  required
                  id="inp-goals"
                  rows={3}
                  value={profile.careerGoals}
                  onChange={e => handleInputChange("careerGoals", e.target.value)}
                  placeholder="e.g. Build an automated clean resource network reaching millions globally and exit for series-B valuations..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest" id="lbl-lifestyle">Dream Lifestyle</label>
                <textarea
                  required
                  id="inp-lifestyle"
                  rows={3}
                  value={profile.dreamLifestyle}
                  onChange={e => handleInputChange("dreamLifestyle", e.target.value)}
                  placeholder="e.g. Zero economic clocks, dual estates, personalized biological health tracking, remote focus blocks..."
                  className="bg-white/5 border border-white/10 focus:border-red-500 focus:outline-none rounded-xl p-3 text-white text-sm tracking-wide placeholder-gray-600 transition-all font-sans custom-scrollbar"
                />
              </div>
            </div>
          </div>
        )}

        {/* Nav Buttons & Diagnostic Trigger */}
        <div className="flex flex-col md:flex-row gap-3 pt-6 border-t border-white/10">
          <button
            type="button"
            onClick={handleAutofill}
            disabled={isLoading}
            id="autofill-btn"
            className="flex items-center justify-center gap-2 font-mono text-xs font-medium tracking-wider text-amber-300 border border-amber-300/20 bg-amber-950/20 hover:bg-amber-950/40 rounded-xl px-5 py-3 transition-all select-none disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
            LOAD PRESET FOUNDER PROFILE (1-CLICK)
          </button>

          <div className="flex-1" />

          <div className="flex gap-2">
            {activeChapter > 0 && (
              <button
                type="button"
                id="prev-chapter-btn"
                onClick={handlePrev}
                disabled={isLoading}
                className="bg-white/5 hover:bg-white/10 text-white font-mono text-xs font-medium tracking-widest px-5 py-3 rounded-xl border border-white/10 transition-all disabled:opacity-50"
              >
                PREVIOUS
              </button>
            )}

            {activeChapter < chapters.length - 1 ? (
              <button
                type="button"
                id="next-chapter-btn"
                onClick={handleNext}
                disabled={isLoading}
                className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white font-mono text-xs font-medium tracking-widest px-6 py-3 rounded-xl shadow-[0_4px_20px_rgba(239,68,68,0.25)] transition-all disabled:opacity-50"
              >
                NEXT CHAPTER
              </button>
            ) : (
              <button
                type="submit"
                id="submit-diagnostic-btn"
                disabled={isLoading || !isFormValid()}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:from-gray-850 disabled:to-gray-800 disabled:opacity-50 text-white font-mono text-xs font-semibold tracking-widest px-8 py-3 rounded-xl shadow-[0_4px_30px_rgba(16,185,129,0.3)] transition-all"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4 inline-block"></span>
                    COMPILING ROADMAPS...
                  </span>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    TRIGGER DIAGNOSTIC
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

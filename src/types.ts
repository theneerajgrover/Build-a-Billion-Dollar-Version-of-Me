export interface UserProfile {
  name: string;
  age: number;
  education: string;
  skills: string;
  interests: string;
  strengths: string;
  weaknesses: string;
  habits: string;
  dailyRoutine: string;
  financialSituation: string;
  careerGoals: string;
  dreamLifestyle: string;
}

export interface ReportCardItem {
  category: string;
  score: number;
  feedback: string;
  color: string;
}

export interface PersonalityReport {
  strengths: { name: string; description: string; score: number }[];
  weaknesses: { name: string; description: string; score: number }[];
  hiddenTalents: string[];
  limitingBeliefs: string[];
  growthOpportunities: string[];
  reportCard: ReportCardItem[];
}

export interface SimulatedVersion {
  id: "current" | "10x" | "millionaire" | "billionaire";
  name: string;
  skills: string[];
  habits: string[];
  network: string[];
  income: string;
  lifestyle: string;
  mindset: string;
  description: string;
}

export interface RPGQuest {
  id: string;
  quest: string;
  xpReward: number;
  category: "Health" | "Wealth" | "Knowledge" | "Communication" | "Relationships" | "Leadership";
  completed: boolean;
}

export interface RPGBossChallenge {
  id: string;
  bossName: string;
  challengeDescription: string;
  xpReward: number;
  category: string;
  completed: boolean;
}

export interface RPGAchievement {
  id: string;
  title: string;
  category: string;
  badgeIcon: string;
  unlocked: boolean;
  requirement: string;
}

export interface RPGSystemState {
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  quests: RPGQuest[];
  weeklyMissions: RPGQuest[];
  bossChallenges: RPGBossChallenge[];
  achievements: RPGAchievement[];
}

export interface RoadmapMilestone {
  milestone: string;
  targetDate: string;
  steps: string[];
  completed: boolean;
}

export interface TimelineEvent {
  year: string;
  event: string;
}

export interface ParallelUniversePath {
  id: "lazy" | "average" | "successful" | "millionaire" | "billionaire";
  name: string;
  story: string;
  mistakes: string[];
  achievements: string[];
  estimatedIncome: string;
  lifestyleDesc: string;
  timeline: TimelineEvent[];
}

export interface AnalysisResponse {
  profile: UserProfile;
  personality: PersonalityReport;
  simulator: SimulatedVersion[];
  rpg: RPGSystemState;
  roadmap: {
    plan30Days: RoadmapMilestone[];
    plan90Days: RoadmapMilestone[];
    plan1Year: RoadmapMilestone[];
    plan5Years: RoadmapMilestone[];
    plan10Years: RoadmapMilestone[];
  };
  universes: ParallelUniversePath[];
}

export interface MentorMessage {
  id: string;
  sender: "mentor" | "user";
  text: string;
  timestamp: string;
}

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry and fallback checking
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is missing.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY_FOR_STANDALONE",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Generate an intelligent, realistic fallback when the API key isn't provided or set
function generateFallbackData(profile: any) {
  const name = profile.name || "Aspirant";
  return {
    profile,
    personality: {
      strengths: [
        { name: "Raw Potential", description: "Inherent determination paired with analytical skills waiting for complete alignment.", score: 85 },
        { name: "Strategic Curative Thinker", description: "Can map patterns and outline solutions easily, but sometimes gets overwhelmed.", score: 78 },
        { name: "Adaptive Willpower", description: "Demonstrated resilience over critical life events and career resets.", score: 82 }
      ],
      weaknesses: [
        { name: "Analysis Paralysis", description: "Overthinking the startup roadmap rather than shipping micro-iterations daily.", score: 65 },
        { name: "Inconsistent Routines", description: "Struggling to lock down high-performance sleeping, nutrition, and workout patterns.", score: 58 },
        { name: "Risk Defensiveness", description: "Leaning towards safe jobs over calculating exponential high-return plays.", score: 70 }
      ],
      hiddenTalents: [
        "High EQ high-performance coaching capability",
        "Subconscious hyper-focus flows when aligned with a hard visionary vision",
        "Exceptional synthetic learning capacity"
      ],
      limitingBeliefs: [
        "Believing you need huge capital to launch the next unicorn",
        "Fearing failure in public forums",
        "Overestimating the natural intelligence of multi-millionaire players"
      ],
      growthOpportunities: [
        "Commit to a strict 5:00 AM wake lifestyle to unlock 2 hours of undisturbed building",
        "Establish an elite digital content engine to attract high-tier network nodes",
        "Automate visual indicators for progress and keep streaks visible daily"
      ],
      reportCard: [
        { category: "Health", score: 65, feedback: "Functional but lacks systematic optimization. Settle circadian rhythm.", color: "#EF4444" },
        { category: "Wealth", score: 55, feedback: "Under-leveraged. Relying on active linear income instead of system equity.", color: "#F59E0B" },
        { category: "Knowledge", score: 80, feedback: "Exemplary gathering capacity. Needs translation from reading to immediate building.", color: "#10B981" },
        { category: "Communication", score: 72, feedback: "Capable, but missing high-authority presentation skills.", color: "#3B82F6" },
        { category: "Relationships", score: 75, feedback: "Loyal network exists. Missing strategic mastermind associations.", color: "#8B5CF6" },
        { category: "Leadership", score: 60, feedback: "Leads by competence. Needs to command presence and articulate big visions clearly.", color: "#EC4899" }
      ]
    },
    simulator: [
      {
        id: "current",
        name: `${name} (V1.0)`,
        skills: ["Manual Problem Solving", "Basic Framework Mastery", "Linear Execution"],
        habits: ["Late Night Scrolling", "Reactive Scheduling", "Unplanned Spending"],
        network: ["Local Professional Peers", "College Contacts", "Immediate Family"],
        income: "$60,000 / Year",
        lifestyle: "Moderate Comfort, High Subconscious Anxiety, Commute-Bound",
        mindset: "Fixed Scarcity Defensive Loop",
        description: "The current seed version. High latent capacity, but operating beneath the maximum potential."
      },
      {
        id: "10x",
        name: `${name} (10x Aligned)`,
        skills: ["Architectural Designing", "Delegation Systems", "Leveraged Tool Building"],
        habits: ["Standard Circadian Sleep Mode", "Priority-First Calendar Blocks", "90-Min Focus Cycles"],
        network: ["Startup Founders", "Angels Researchers", "Domain Experts"],
        income: "$250,000 / Year",
        lifestyle: "Time-optimized, Nutritious meal setups, Remote flexibility",
        mindset: "Incremental Growth & Value Arbitrage",
        description: "A disciplined operator who has systems and boundaries in place. Zero-waste lifestyle with strong work-life control."
      },
      {
        id: "millionaire",
        name: `${name} (Millionaire CEO)`,
        skills: ["Venture Capital Raising", "System Automation", "Recruiting and Leadership Management"],
        habits: ["Deep Meditations", "Weekly Masterminds", "Active Capital Allocations"],
        network: ["Series A Founders", "High Net Worth General Partners", "Top-tier Key Advisors"],
        income: "$1.5M / Year",
        lifestyle: "Private wellness coaches, premium workspace residences, passive equity generators",
        mindset: "Capital Leverages & Product Scale Mastery",
        description: "A cashflow-autonomous builder focused on generating massive distribution and high-value brand equity."
      },
      {
        id: "billionaire",
        name: `${name} (Unicorn Founder)`,
        skills: ["Civilizational Storytelling", "Global Capital Orchestration", "Macro Economic Moves"],
        habits: ["Hyper-efficient Flow schedules", "Strict Cognitive Safeguards", "Philanthropy Architecture"],
        network: ["State Leaders", "Deca-billionaire Sovereigns", "Elite Academic Minds"],
        income: "$45M / Year",
        lifestyle: "Autonomous travel, multiple estate centers, legacy-focused health spans",
        mindset: "Infinite Non-Zero Sum Abundance Builder",
        description: "Architect of a era-defining platform. Focused entirely on solving existential civilizational struggles."
      }
    ],
    rpg: {
      level: 1,
      xp: 0,
      xpToNextLevel: 1000,
      streak: 3,
      quests: [
        { id: "dq1", quest: "Block 90 minutes of undisturbed building before checking incoming newsletters.", xpReward: 150, category: "Wealth", completed: false },
        { id: "dq2", quest: "Perform a 12-minute breathing meditation to de-clutter active working memory.", xpReward: 100, category: "Health", completed: false },
        { id: "dq3", quest: "Review and summarize one advanced engineering system structure.", xpReward: 120, category: "Knowledge", completed: false }
      ],
      weeklyMissions: [
        { id: "wm1", quest: "Draft an elegant interactive prototype Pitch Deck for your primary vision.", xpReward: 400, category: "Leadership", completed: false },
        { id: "wm2", quest: "Reach out to 3 elite minds in your field with a high-value, hyper-tailored proposal.", xpReward: 350, category: "Communication", completed: false }
      ],
      bossChallenges: [
        { id: "bc1", bossName: "The Fear of Public Failure", challengeDescription: "Record and upload a polished video detailing your visionary project or technical skill to LinkedIn/X under your name.", xpReward: 800, category: "Communication", completed: false },
        { id: "bc2", bossName: "The Shiny Object Monster", challengeDescription: "Stick to your declared project stack for 21 consecutive days without changing core frameworks or pursuing unrequested ideas.", xpReward: 1000, category: "Leadership", completed: false }
      ],
      achievements: [
        { id: "ac1", title: "Impeccable Circadian Lock", category: "Health", badgeIcon: "Flame", unlocked: false, requirement: "Maintain a 5:00 AM sleeping rhythm for 7 days" },
        { id: "ac2", title: "First System Leverage", category: "Wealth", badgeIcon: "ShieldAlert", unlocked: false, requirement: "Setup an automated workflow that generates lead indicators" },
        { id: "ac3", title: "Fear Destroyer", category: "Communication", badgeIcon: "Brain", unlocked: false, requirement: "Confront the public failure boss successfully" }
      ]
    },
    roadmap: {
      plan30Days: [
        { milestone: "Circadian Lock & Foundation Mapping", targetDate: "Month 1", steps: ["Establish a fixed morning habit system", "Isolate limiting beliefs and remove distraction variables", "Finalize the tech stack for your primary project MVP"], completed: false },
        { milestone: "Launch High-Value Micro Prototype", targetDate: "Month 1 End", steps: ["Develop an core engine layout", "Draft concise user interfaces and display to 5 potential users", "Publish findings to professional portals"], completed: false }
      ],
      plan90Days: [
        { milestone: "System Leverage & Distribution Build", targetDate: "Month 3", steps: ["Automate workflows using scripts and tools", "Attract 100 alpha users to gather key performance metrics", "Form a mastermind group with 3 high-performance colleagues"], completed: false }
      ],
      plan1Year: [
        { milestone: "Zero-To-One Valuation Launch", targetDate: "Year 1", steps: ["Incorporate startup entity and structure cap tables", "Raise safe angel capital through distribution metrics", "Hire senior system operators for routine maintenance"], completed: false }
      ],
      plan5Years: [
        { milestone: "Market Domination & Scale", targetDate: "Year 5", steps: ["Expand application layers globally to multiple territories", "Automate executive decision pipelines so you act as Chairman", "Acquire 2 strategic adjacent platforms to safeguard operations"], completed: false }
      ],
      plan10Years: [
        { milestone: "Existential Legacy Operations", targetDate: "Year 10", steps: ["Provision private laboratories for wellness research", "Fund non-profit global schools to spread synthetic learning systems", "Establish the sovereign master foundation"], completed: false }
      ]
    },
    universes: [
      {
        id: "lazy",
        name: "Cruising Lane (The Idle Narrative)",
        story: "Deciding that micro-steps take too much discipline, you delay shipping the MVP and blame external market variables. Years fade into habitual distraction.",
        mistakes: ["Endless doomscrolling", "Avoiding tough phone calls", "Consuming creator videos rather than creating"],
        achievements: ["Uncontested level 90 character in standard mobile video platform", "Comfortable home couch with custom ergonomic support"],
        estimatedIncome: "$42,000 / Year",
        lifestyleDesc: "Passive entertainment consumption, consistent low-amplitude dread, dependent on legacy systems.",
        timeline: [
          { year: "2026", event: "Delayed launch by 6 months citing framework fatigue." },
          { year: "2028", event: "Subtle professional obsolescence due to advanced agent automation." },
          { year: "2031", event: "Standard desk support clerk at a regional sub-system supply. Unused potential." }
        ]
      },
      {
        id: "average",
        name: "Standard Median (The Safe Narrative)",
        story: "You choose standard corporate progression. You do good work and get clean promotions, but you remain bounded inside linear employee income streams.",
        mistakes: ["Trading prime creative energy for marginal bonuses", "Avoiding equity focus in favor of hourly wages", "Neglecting brand distribution"],
        achievements: ["Director Title on professional networking portals", "Approved credit rating for a 30-year residential loan"],
        estimatedIncome: "$110,000 / Year",
        lifestyleDesc: "Standard suburban dwelling, brief vacation breaks twice a year, high baseline anxiety about structural downsizings.",
        timeline: [
          { year: "2026", event: "Took a standard technician position with a minor incentive bump." },
          { year: "2029", event: "Promoted to Associate Manager. Sells 50 hours of creative time per week." },
          { year: "2036", event: "Comfortable middle-tier professional with minor stock options." }
        ]
      },
      {
        id: "successful",
        name: "Catalyzed Professional (The Leveraged Operator)",
        story: "You master individual system automation. You launch a niche product or elite advisory consultancy. Cashflows compound directly to your business entity.",
        mistakes: ["Doing custom tasking yourself instead of delegating early", "Ignoring systematic physical health during expansion sprint years", "Delaying systemic scaling"],
        achievements: ["Bootstrap project registers $30,000 in monthly recurring revenues", "Key speaker at regional sector symposiums"],
        estimatedIncome: "$380,000 / Year",
        lifestyleDesc: "Flexible workspaces globally, pristine nutritional support, autonomous travel blocks, abundant creative setups.",
        timeline: [
          { year: "2026", event: "Launched initial high-leverage micro utility generating self-funding gains." },
          { year: "2028", event: "Quit standard wages to consult on automated visual and agent systems." },
          { year: "2032", event: "Orchestrated key assets and capital reserves yielding compound passive returns." }
        ]
      },
      {
        id: "millionaire",
        name: "Exponential CEO (The Equity Master)",
        story: "You develop elite organizational leverage. You recruit top specialists, formulate a strong brand, raise angel funding, and scale high-value systems.",
        mistakes: ["Waiting too long to remove low-performing nodes from leadership", "Over-allocating to advertising instead of product quality"],
        achievements: ["Acquisition exit at $22M cash valuation", "Voted in 'Top 40 Under 40' Venture Scale Operators"],
        estimatedIncome: "$2.2M / Year",
        lifestyleDesc: "Penthouse suites, dedicated personal assistants, world-class athletic trainers, custom sovereign travel pipelines.",
        timeline: [
          { year: "2026", event: "Assembled initial mastermind loop and raised first strategic seed round." },
          { year: "2028", event: "Product achieves massive distribution reach via viral loop growth mechanics." },
          { year: "2031", event: "Engineered strategic merge exit, retaining 12% equity reserves in parent holding entity." }
        ]
      },
      {
        id: "billionaire",
        name: "Existential Unicorn Founder (The Abundant Legacy)",
        story: "You build an Era-Defining Platform solving deep global problems. You align global wealth, intellectual elite nodes, and sovereign resources to shape the future.",
        mistakes: ["Underestimating early geopolitical headwinds", "Sacrificing personal anonymity entirely"],
        achievements: ["Time Magazine Cover: 'Laying the Rails of Civilizational Leap'", "Deployed autonomous grid helping 12M citizens secure clean resources"],
        estimatedIncome: "$55M / Year (Asset Cap $1.8B)",
        lifestyleDesc: "Fully sovereign travel resources, multiple global carbon-neutral estate research parks, absolute time freedom.",
        timeline: [
          { year: "2026", event: "Launched platform addressing critical system scalability. Mass organic adoption." },
          { year: "2029", event: "Series C funding valuations hit $1.2B. Global offices set in Geneva and Tokyo." },
          { year: "2036", event: "Transitioned holding structure to global legacy trusts driving advanced scientific discovery." }
        ]
      }
    ]
  };
}

// POST endpoint for analyzing user statistics using Gemini 3.5 Flash
app.post("/api/analyze", async (req, res) => {
  try {
    const { profile } = req.body;
    if (!profile) {
      return res.status(400).json({ error: "No profile data provided" });
    }

    if (!apiKey) {
      console.log("Using intelligent fallback generator (missing API key)");
      const mockResult = generateFallbackData(profile);
      return res.json(mockResult);
    }

    const client = getGeminiClient();

    const modelPrompt = `
      You are an expert Strategic Advisor, VC Startup Founder, and Human Potential Psychologist. 
      Analyze the following user profile with clinical precision and visionary strategy:
      
      Name: ${profile.name}
      Age: ${profile.age}
      Education: ${profile.education}
      Skills: ${profile.skills}
      Interests: ${profile.interests}
      Strengths: ${profile.strengths}
      Weaknesses: ${profile.weaknesses}
      Habits: ${profile.habits}
      Daily Routine: ${profile.dailyRoutine}
      Financial Situation: ${profile.financialSituation}
      Career Goals: ${profile.careerGoals}
      Dream Lifestyle: ${profile.dreamLifestyle}

      Please generate a state-of-the-art transformation report in JSON format conforming EXACTLY to the TypeScript interfaces described below.
      Ensure the stories, metrics, timeline, and goals relate deeply to their interests and skill gaps. Make the descriptions customized, highly motivational, practical, and incredibly high-fidelity (no hand-waving or generic templates).
      
      The response must be valid JSON matching the following keys:
      {
        "profile": { ... }, // Echo user values back cleanly
        "personality": {
          "strengths": [{"name": string, "description": string, "score": number}], // 3 custom strengths with score 0-100
          "weaknesses": [{"name": string, "description": string, "score": number}], // 3 custom weaknesses with score 0-100 (score represents degree of impact)
          "hiddenTalents": [string, string, string],
          "limitingBeliefs": [string, string, string],
          "growthOpportunities": [string, string, string],
          "reportCard": [
            // List exactly 6 categories: "Health", "Wealth", "Knowledge", "Communication", "Relationships", "Leadership". Provide specific scores (0-100) and actionable feedbacks based on their profile. Include colors as hex strings (e.g. Health: "#EF4444", Wealth: "#F59E0B", etc.)
            {"category": "Health", "score": number, "feedback": string, "color": string},
            {"category": "Wealth", "score": number, "feedback": string, "color": string},
            {"category": "Knowledge", "score": number, "feedback": string, "color": string},
            {"category": "Communication", "score": number, "feedback": string, "color": string},
            {"category": "Relationships", "score": number, "feedback": string, "color": string},
            {"category": "Leadership", "score": number, "feedback": string, "color": string}
          ]
        },
        "simulator": [
          // Array of exactly 4 simulated versions: id must be: "current", "10x", "millionaire", "billionaire".
          // Specify custom skills, habits, network nodes, income scales, lifestyle summaries, and mindset descriptions details for each.
          {
            "id": "current",
            "name": string,
            "skills": [string, string, string],
            "habits": [string, string, string],
            "network": [string, string, string],
            "income": string,
            "lifestyle": string,
            "mindset": string,
            "description": string
          },
          ... up to "billionaire" ...
        ],
        "rpg": {
          "level": 1,
          "xp": 0,
          "xpToNextLevel": 1000,
          "streak": 3,
          "quests": [
             // Array of 3 engaging daily quests under different categories (Health, Wealth, etc) to start their game
             {"id": "dq1", "quest": string, "xpReward": number, "category": string, "completed": false},
             {"id": "dq2", "quest": string, "xpReward": number, "category": string, "completed": false},
             {"id": "dq3", "quest": string, "xpReward": number, "category": string, "completed": false}
          ],
          "weeklyMissions": [
             // Array of 2 deeper weekly objectives
             {"id": "wm1", "quest": string, "xpReward": number, "category": string, "completed": false},
             {"id": "wm2", "quest": string, "xpReward": number, "category": string, "completed": false}
          ],
          "bossChallenges": [
             // 2 epic psychological or action-based bosses representing major fears to destroy
             {"id": "bc1", "bossName": string, "challengeDescription": string, "xpReward": number, "category": string, "completed": false},
             {"id": "bc2", "bossName": string, "challengeDescription": string, "xpReward": number, "category": string, "completed": false}
          ],
          "achievements": [
             // 3 visual achievements to unlock
             {"id": "ac1", "title": string, "category": string, "badgeIcon": string, "unlocked": false, "requirement": string},
             {"id": "ac2", "title": string, "category": string, "badgeIcon": string, "unlocked": false, "requirement": string},
             {"id": "ac3", "title": string, "category": string, "badgeIcon": string, "unlocked": false, "requirement": string}
          ]
        },
        "roadmap": {
           "plan30Days": [{"milestone": string, "targetDate": string, "steps": [string, string, string], "completed": false}],
           "plan90Days": [{"milestone": string, "targetDate": string, "steps": [string, string, string], "completed": false}],
           "plan1Year": [{"milestone": string, "targetDate": string, "steps": [string, string, string], "completed": false}],
           "plan5Years": [{"milestone": string, "targetDate": string, "steps": [string, string, string], "completed": false}],
           "plan10Years": [{"milestone": string, "targetDate": string, "steps": [string, string, string], "completed": false}]
        },
        "universes": [
          // Generate 5 distinct realities: id must match exactly "lazy", "average", "successful", "millionaire", "billionaire".
          // Write a narrative "story", specify typical mistakes holding them back or unlocked achievements, financial indicators, detailed lifestyle description, and a visual 3-event "timeline" indicating years (2026, 2028, 2031 or similar).
          {
            "id": "lazy" | "average" | "successful" | "millionaire" | "billionaire",
            "name": string,
            "story": string,
            "mistakes": [string, string],
            "achievements": [string, string],
            "estimatedIncome": string,
            "lifestyleDesc": string,
            "timeline": [{"year": string, "event": string}, {"year": string, "event": string}, {"year": string, "event": string}]
          },
          ... (and so on for all 5 paths)
        ]
      }

      Do not surround with Markdown wrappers like \`\`\`json. Output ONLY the raw JSON string.
    `;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: modelPrompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.75
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini Analyze Error:", error);
    res.status(500).json({ error: "Failed to generate AI analytics. Proceeding with fallback mode.", details: error.message });
  }
});

// POST endpoint for the active AI Mentor chat
app.post("/api/mentor", async (req, res) => {
  try {
    const { profile, history, message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "No message text provided" });
    }

    if (!apiKey) {
      // Clean offline mentor responder
      const responseText = `Hey ${profile?.name || "Achiever"}, as your executive AI Mentor, I am analyzing your request. Since we're in offline/dev-standalone mode, I'm reminding you that aligning your circadian habits and committing to building daily triggers are the keys to unlocking your internal 10x Version. Focus on executing your immediate Daily Quests! Send me another message when resources are linked.`;
      return res.json({ text: responseText });
    }

    const client = getGeminiClient();

    // Map conversation logs into content elements for chat sessions
    const systemPrompt = `
      You are an elite, multi-category AI Executive Mentor designed for ${profile?.name || "Achiever"}.
      You blend the deep psychological clarity of Carl Jung, the strategic product genius of Steve Jobs, the distribution speed of a Silicon Valley Startup founder, and the tactical daily discipline of Jocko Willink.
      
      Review the user's profile to adapt your coaching vocabulary:
      Name: ${profile?.name}
      Skills: ${profile?.skills}
      Weaknesses: ${profile?.weaknesses}
      Goals: ${profile?.careerGoals}
      Dream Lifestyle: ${profile?.dreamLifestyle}

      Be direct, incredibly authentic, zero-fluff, highly encouraging, and deeply insightful. Keep your response around 3-4 paragraphs. Give them real, custom, immediate psychological hacks. Reference their profile context directly in your communication to build real trust.
    `;

    // Map history to standard chat structure compatible with Gemini SDK expectations
    const chatContents = history?.map((h: any) => ({
      role: h.sender === "mentor" ? "model" : "user",
      parts: [{ text: h.text }]
    })) || [];

    // Append our latest statement
    chatContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatContents,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Mentor Error:", error);
    res.status(500).json({ error: "Failed to gather advisor response.", details: error.message });
  }
});

// Prepare full-stack environment setups
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from dist folder.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Billion-Dollar-Me Server running at http://localhost:${PORT}`);
  });
}

start();

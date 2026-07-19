export const defaultTemplate = {
  id: "default",
  name: "My Grace Day",
  displayIcons: false,
  blocks: [
    {
      id: "morning",
      title: "Morning Routine",
      startTime: "06:30",
      endTime: "07:30",
      icon: "☀",
      showIcon: false,
      tasks: ["Time with God", "Prayer & Scripture", "Make beds", "Breakfast", "Get ready", "Homeschool prep"],
    },
    {
      id: "faith",
      title: "Faith Block",
      startTime: "07:30",
      endTime: "08:00",
      icon: "✝",
      showIcon: false,
      tasks: ["Bible reading", "Prayer", "Worship"],
    },
    {
      id: "trading",
      title: "Trading Block",
      startTime: "08:00",
      endTime: "09:30",
      icon: "↗",
      showIcon: false,
      tasks: ["Review news", "Mark levels", "A+ checklist", "Set stop and target"],
    },
    {
      id: "family",
      title: "Homeschool + Family",
      startTime: "10:30",
      endTime: "13:30",
      icon: "⌂",
      showIcon: false,
      tasks: ["Homeschool", "Lunch", "Family reset"],
    },
    {
      id: "content",
      title: "Content + Business",
      startTime: "14:00",
      endTime: "16:00",
      icon: "◉",
      showIcon: false,
      tasks: ["Film", "Edit", "Post", "Engage"],
    },
    {
      id: "evening",
      title: "Dinner + Evening Reset",
      startTime: "17:00",
      endTime: "20:30",
      icon: "☾",
      showIcon: false,
      tasks: ["Cook dinner", "Family time", "Kitchen reset", "Plan tomorrow"],
    },
  ],
};

export const graceStages = [
  { min: 0, name: "Rooted", note: "Building peaceful foundations." },
  { min: 25, name: "Steady", note: "Choosing consistency with grace." },
  { min: 50, name: "Blooming", note: "Your rhythms are taking shape." },
  { min: 75, name: "Flourishing", note: "Moving with intention and peace." },
  { min: 90, name: "Grace-Filled", note: "A beautifully aligned day." },
];

export const defaultContentPillars = [
  "Faith-Centered Motherhood", "Homemaking", "Homeschool Life",
  "Wellness & Fitness", "Beauty & Feminine Care", "Financial Freedom",
  "Trading Journey", "Gardening", "Cooking From Scratch",
  "Family Lifestyle", "Intentional Living", "Building Businesses"
];

export const platforms = ["Instagram", "TikTok", "YouTube", "Pinterest", "Facebook", "Lemon8"];

export const tradingChecklist = [
  "Higher-timeframe trend aligned",
  "Key liquidity level identified",
  "Liquidity sweep completed",
  "BOS or CHOCH confirmed",
  "EMA alignment supports direction",
  "Entry after confirmation candle",
  "Risk-to-reward at least 2:1",
  "No major news conflict",
  "Within preferred trading window",
  "Emotionally calm and following plan",
];

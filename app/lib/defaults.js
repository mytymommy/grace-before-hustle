export const defaultTemplate = {
  id: "default",
  name: "My Grace Day",
  displayIcons: true,
  blocks: [
    {
      id: "morning",
      title: "Morning Routine",
      period: "morning",
      startTime: "06:00",
      endTime: "11:59",
      icon: "☀",
      showIcon: true,
      showOnDashboard: true,
      tasks: ["Bible Reading", "Prayer", "Water", "Breakfast", "Get ready", "Homeschool prep"],
    },
    {
      id: "afternoon",
      title: "Afternoon Routine",
      period: "afternoon",
      startTime: "12:00",
      endTime: "16:59",
      icon: "◐",
      showIcon: true,
      showOnDashboard: true,
      tasks: ["Lunch", "Homeschool", "Home reset", "Content or business focus", "Water and movement"],
    },
    {
      id: "evening",
      title: "Evening Routine",
      period: "evening",
      startTime: "17:00",
      endTime: "21:30",
      icon: "☾",
      showIcon: true,
      showOnDashboard: true,
      tasks: ["Dinner", "Family time", "Kitchen reset", "Prepare for tomorrow", "Prayer and wind down"],
    },
  ],
};

export const graceStages = [
  {
    min: 0,
    name: "Rooted",
    icon: "🌱",
    meaning: "Getting Started",
    note: "Begin with faith-led foundations and one intentional step.",
  },
  {
    min: 25,
    name: "Steady",
    icon: "🌿",
    meaning: "Building Consistency",
    note: "Keep showing up with grace, purpose, and a steady heart.",
  },
  {
    min: 50,
    name: "Blooming",
    icon: "🌸",
    meaning: "Daily Habits Established",
    note: "Your intentional choices are becoming a life-giving pattern.",
  },
  {
    min: 75,
    name: "Flourishing",
    icon: "🌳",
    meaning: "Living with Intention",
    note: "Your faith, priorities, and daily actions are growing together.",
  },
  {
    min: 90,
    name: "Grace-Filled",
    icon: "✨",
    meaning: "Leading Others & Living Your Calling",
    note: "Live your calling with wisdom, stewardship, and grace.",
  },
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

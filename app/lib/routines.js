import { defaultTemplate } from "./defaults";

export const TEMPLATE_STORAGE_KEY = "gbh-template";
export const PROFILE_STORAGE_KEY = "gbh-profile-v1";
export const NOTIFICATION_READ_KEY = "gbh-notification-read-v1";

export const defaultProfile = {
  preferredName: "Nemiyah",
  dailyMessage: "His grace is enough for today.",
  showTimeIcon: true,
};

export const taskIconOptions = [
  { value: "heart", label: "Heart" },
  { value: "book", label: "Bible / reading" },
  { value: "cross", label: "Faith / prayer" },
  { value: "dumbbell", label: "Fitness" },
  { value: "droplet", label: "Water" },
  { value: "utensils", label: "Meals" },
  { value: "home", label: "Home" },
  { value: "users", label: "Family" },
  { value: "chart", label: "Trading / finance" },
  { value: "camera", label: "Content" },
  { value: "calendar", label: "Planning" },
  { value: "leaf", label: "Purpose" },
];

const periodDefaults = {
  morning: {
    id: "morning",
    title: "Morning Routine",
    period: "morning",
    startTime: "06:00",
    endTime: "11:59",
    icon: "☀",
    showIcon: true,
    showTaskIcons: true,
    showOnDashboard: true,
    tasks: ["Bible Reading", "Prayer", "Water", "Breakfast", "Get ready", "Homeschool prep"],
  },
  afternoon: {
    id: "afternoon",
    title: "Afternoon Routine",
    period: "afternoon",
    startTime: "12:00",
    endTime: "16:59",
    icon: "◐",
    showIcon: true,
    showTaskIcons: true,
    showOnDashboard: true,
    tasks: ["Lunch", "Homeschool", "Home reset", "Content or business focus", "Water and movement"],
  },
  evening: {
    id: "evening",
    title: "Evening Routine",
    period: "evening",
    startTime: "17:00",
    endTime: "21:30",
    icon: "☾",
    showIcon: true,
    showTaskIcons: true,
    showOnDashboard: true,
    tasks: ["Dinner", "Family time", "Kitchen reset", "Prepare for tomorrow", "Prayer and wind down"],
  },
};

export const primaryPeriods = ["morning", "afternoon", "evening"];

function cleanText(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function toMinutes(value) {
  if (!/^\d{2}:\d{2}$/.test(value || "")) return null;
  const [hours, minutes] = value.split(":").map(Number);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function inferPeriod(block) {
  const text = `${block?.id || ""} ${block?.title || ""}`.toLowerCase();
  if (text.includes("morning")) return "morning";
  if (text.includes("afternoon")) return "afternoon";
  if (text.includes("evening") || text.includes("night")) return "evening";
  const start = toMinutes(block?.startTime);
  if (start === null) return "custom";
  if (start < 12 * 60) return "morning";
  if (start < 17 * 60) return "afternoon";
  return "evening";
}

function slug(value) {
  return String(value || "task")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 34) || "task";
}

function inferTaskIcon(text) {
  const value = String(text || "");
  if (/bible|scripture|read|devotional/i.test(value)) return "book";
  if (/prayer|faith|god|worship/i.test(value)) return "cross";
  if (/workout|walk|movement|exercise|stretch/i.test(value)) return "dumbbell";
  if (/water|hydrate/i.test(value)) return "droplet";
  if (/trade|market|journal|budget|finance/i.test(value)) return "chart";
  if (/meal|breakfast|lunch|dinner|kitchen|cook/i.test(value)) return "utensils";
  if (/home|bed|clean|reset/i.test(value)) return "home";
  if (/family|child|kids|homeschool/i.test(value)) return "users";
  if (/content|film|edit|post/i.test(value)) return "camera";
  if (/plan|schedule|prepare|tomorrow/i.test(value)) return "calendar";
  return "heart";
}

export function createRoutineTask(text = "New routine task", options = {}) {
  const clean = cleanText(text, "Routine task");
  return {
    id: options.id || `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    text: clean,
    icon: taskIconOptions.some((option) => option.value === options.icon) ? options.icon : inferTaskIcon(clean),
    favorite: Boolean(options.favorite),
  };
}

export function taskText(task) {
  return typeof task === "string" ? task : cleanText(task?.text || task?.label, "Routine task");
}

export function taskIconName(task) {
  if (typeof task === "object" && taskIconOptions.some((option) => option.value === task?.icon)) return task.icon;
  return inferTaskIcon(taskText(task));
}

export function taskIsFavorite(task) {
  return Boolean(typeof task === "object" && task?.favorite);
}

function normalizeTask(task, index, blockId) {
  if (typeof task === "string") {
    const text = cleanText(task, "Routine task");
    return {
      id: `${blockId}-task-${index + 1}-${slug(text)}`,
      text,
      icon: inferTaskIcon(text),
      favorite: false,
    };
  }

  const text = cleanText(task?.text || task?.label, "Routine task");
  return {
    id: cleanText(String(task?.id || ""), `${blockId}-task-${index + 1}-${slug(text)}`),
    text,
    icon: taskIconOptions.some((option) => option.value === task?.icon) ? task.icon : inferTaskIcon(text),
    favorite: Boolean(task?.favorite),
  };
}

function normalizeTasks(tasks, blockId) {
  if (!Array.isArray(tasks)) return [];
  return tasks
    .filter(Boolean)
    .slice(0, 40)
    .map((task, index) => normalizeTask(task, index, blockId));
}

export function normalizeBlock(block, index = 0) {
  const period = primaryPeriods.includes(block?.period) ? block.period : inferPeriod(block);
  const fallback = periodDefaults[period] || {
    id: `routine-${index + 1}`,
    title: `Routine ${index + 1}`,
    period: "custom",
    startTime: "09:00",
    endTime: "10:00",
    icon: "♡",
    showIcon: false,
    showTaskIcons: true,
    showOnDashboard: true,
    tasks: [],
  };
  const blockId = cleanText(String(block?.id || ""), fallback.id);
  const sourceTasks = block?.tasks?.length ? block.tasks : fallback.tasks;

  return {
    id: blockId,
    title: cleanText(block?.title, fallback.title),
    period,
    startTime: toMinutes(block?.startTime) === null ? fallback.startTime : block.startTime,
    endTime: toMinutes(block?.endTime) === null ? fallback.endTime : block.endTime,
    icon: cleanText(block?.icon, fallback.icon),
    showIcon: block?.showIcon ?? fallback.showIcon,
    showTaskIcons: block?.showTaskIcons ?? fallback.showTaskIcons ?? true,
    showOnDashboard: block?.showOnDashboard ?? true,
    tasks: normalizeTasks(sourceTasks, blockId),
  };
}

export function normalizeTemplate(value) {
  const source = value?.blocks?.length ? value : defaultTemplate;
  const blocks = source.blocks.map(normalizeBlock);

  primaryPeriods.forEach((period) => {
    if (!blocks.some((block) => block.period === period)) {
      blocks.push(normalizeBlock(periodDefaults[period], blocks.length));
    }
  });

  const periodOrder = { morning: 0, afternoon: 1, evening: 2, custom: 3 };
  blocks.sort((a, b) => {
    const aOrder = periodOrder[a.period] ?? 3;
    const bOrder = periodOrder[b.period] ?? 3;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return (toMinutes(a.startTime) || 0) - (toMinutes(b.startTime) || 0);
  });

  return {
    id: cleanText(source.id, "default"),
    name: cleanText(source.name, "My Grace Day"),
    displayIcons: source.displayIcons !== false,
    blocks,
  };
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return { label: "Good Morning,", period: "morning", icon: "sun" };
  if (hour < 17) return { label: "Good Afternoon,", period: "afternoon", icon: "sun" };
  return { label: "Good Evening,", period: "evening", icon: "moon" };
}

export function findActiveBlock(blocks, date = new Date()) {
  const visible = blocks.filter((block) => block.showOnDashboard !== false);
  if (!visible.length) return null;
  const now = date.getHours() * 60 + date.getMinutes();
  const exact = visible.find((block) => {
    const start = toMinutes(block.startTime);
    const end = toMinutes(block.endTime);
    if (start === null || end === null) return false;
    if (end >= start) return now >= start && now <= end;
    return now >= start || now <= end;
  });
  if (exact) return exact;
  const period = getGreeting(date).period;
  return visible.find((block) => block.period === period) || visible[0];
}

export function routineCompletionKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `gbh-routine-completions-${year}-${month}-${day}`;
}

export function taskCompletionId(blockId, task, index = 0) {
  if (typeof task === "object" && task?.id) return `${blockId}:${task.id}`;
  return `${blockId}:${index}:${slug(taskText(task))}`;
}

export function migrateRoutineCompletions(template, value) {
  const source = value && typeof value === "object" ? value : {};
  const next = { ...source };
  normalizeTemplate(template).blocks.forEach((block) => {
    block.tasks.forEach((task, index) => {
      const currentId = taskCompletionId(block.id, task, index);
      const previousId = `${block.id}:${index}:${slug(taskText(task))}`;
      if (next[currentId] === undefined && next[previousId] !== undefined) next[currentId] = Boolean(next[previousId]);
    });
  });
  return next;
}

export function formatTime(value) {
  const minutes = toMinutes(value);
  if (minutes === null) return "";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(
    new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60)
  );
}

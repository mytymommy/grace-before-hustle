export const MODULES_STORAGE_KEY = "gbh-life-modules-v1";

export const coreModules = [
  { id: "dashboard", label: "Dashboard", description: "Today’s progress, focus, routines, and quick actions", icon: "home", href: "/dashboard", core: true, enabled: true },
  { id: "faith", label: "Faith HQ", description: "Daily Scripture, journal, study topics, and verse mapping", icon: "cross", href: "/faith", core: true, enabled: true },
  { id: "routines", label: "Routines", description: "Morning, afternoon, evening, and custom routines", icon: "calendar", href: "/routines", core: true, enabled: true },
  { id: "grace-ai", label: "Grace AI", description: "One shared assistant across every Grace workspace", icon: "sparkles", href: "/grace-ai", core: true, enabled: true },
  { id: "workspaces", label: "Workspaces", description: "Life OS, Creator Studio, Property HQ, and Grace Voice", icon: "folder", href: "/workspaces", core: true, enabled: true },
  { id: "builder", label: "My Life Builder", description: "Choose your modules, theme, and preferences", icon: "palette", href: "/settings", core: true, enabled: true },
];

export const defaultLifestyleModules = [
  { id: "trading", label: "Trading HQ", description: "Setups, checklist, journal, and market reflections", icon: "chart", href: "/trading", category: "Business", enabled: true, custom: false },
  { id: "fitness", label: "Fitness HQ", description: "Movement, workouts, recovery, and progress", icon: "dumbbell", href: "/fitness", category: "Health", enabled: true, custom: false },
  { id: "meals", label: "Meal Planner", description: "Meals, recipes, grocery lists, and prep", icon: "utensils", href: "/meals", category: "Home", enabled: true, custom: false },
  { id: "homeschool", label: "Homeschool", description: "Lessons, schedules, assignments, and resources", icon: "book", href: "/homeschool", category: "Family", enabled: true, custom: false },
  { id: "family", label: "Family Hub", description: "Connection, shared goals, home priorities, and memories", icon: "users", href: "/family", category: "Family", enabled: true, custom: false },
  { id: "creator", label: "Creator Studio", description: "Clips, editing plans, content calendar, ideas, and strategy", icon: "camera", href: "/creator-studio", category: "Business", enabled: true, custom: false },
  { id: "travel", label: "Travel Planner", description: "Trips, cruises, packing, itineraries, and documents", icon: "plane", href: "/travel", category: "Lifestyle", enabled: true, custom: false },
  { id: "finance", label: "Finance HQ", description: "Budgeting, stewardship, savings, and financial goals", icon: "dollar", href: "/finance", category: "Finance", enabled: true, custom: false },
  { id: "purpose", label: "Purpose HQ", description: "Calling, goals, ideas, and intentional next steps", icon: "leaf", href: "/purpose", category: "Purpose", enabled: true, custom: false },
  { id: "resources", label: "Resources", description: "Saved guides, files, links, and reference notes", icon: "folder", href: "/resources", category: "Lifestyle", enabled: true, custom: false },
  { id: "property-business", label: "Property & Business HQ", description: "Airbnb, Vrbo, property operations, and real-estate workflows", icon: "home", href: "/property-business", category: "Business", enabled: false, custom: false },
  { id: "grace-voice", label: "Grace Voice", description: "Inbound and opt-in voice workflows with compliance controls", icon: "sparkles", href: "/grace-voice", category: "Business", enabled: false, custom: false },
];

export const customModuleIcons = ["heart", "home", "calendar", "book", "users", "dumbbell", "utensils", "leaf", "folder", "camera", "plane", "dollar", "chart", "sparkles", "target"];

export function normalizeModules(value) {
  const stored = Array.isArray(value) ? value.filter(Boolean) : [];
  if (!stored.length) return defaultLifestyleModules.map((module) => ({ ...module }));

  const defaultsById = new Map(defaultLifestyleModules.map((module) => [module.id, module]));
  const seen = new Set();
  const ordered = [];

  stored.forEach((item) => {
    if (!item?.id || seen.has(item.id)) return;
    const defaultModule = defaultsById.get(item.id);
    if (defaultModule) {
      ordered.push({ ...defaultModule, ...item, id: defaultModule.id, href: defaultModule.href, custom: false });
      seen.add(item.id);
      return;
    }
    if (item.custom) {
      ordered.push({
        id: item.id,
        label: item.label || "Custom Module",
        description: item.description || "A personalized area of your life system",
        icon: customModuleIcons.includes(item.icon) ? item.icon : "heart",
        href: item.href || `/custom/${item.id}`,
        category: item.category || "My Life",
        enabled: item.enabled !== false,
        custom: true,
      });
      seen.add(item.id);
    }
  });

  defaultLifestyleModules.forEach((module) => {
    if (!seen.has(module.id)) ordered.push({ ...module });
  });
  return ordered;
}

export function visibleLifestyleModules(modules) {
  return normalizeModules(modules).filter((module) => module.enabled !== false);
}

export function moduleById(modules, id) {
  return normalizeModules(modules).find((module) => module.id === id) || null;
}

export function createCustomModule({ label, description, icon }) {
  const cleanLabel = String(label || "My Module").trim() || "My Module";
  const slugBase = cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "custom-module";
  const id = `${slugBase}-${Date.now().toString(36)}`;
  return {
    id,
    label: cleanLabel,
    description: String(description || "A personalized area of your life system").trim(),
    icon: customModuleIcons.includes(icon) ? icon : "heart",
    href: `/custom/${id}`,
    category: "My Life",
    enabled: true,
    custom: true,
  };
}

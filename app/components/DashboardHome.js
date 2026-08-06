"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./DashboardHome.module.css";
import Icon from "./Icon";
import useLifeModules from "./useLifeModules";
import { visibleLifestyleModules } from "../lib/modules";
import { defaultTemplate } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";
import { FAITH_CUSTOM_TOPICS_KEY, FAITH_FAVORITES_KEY, FAITH_JOURNAL_KEY, FAITH_MAPPING_KEY, getDailyVerse } from "../lib/faith";
import {
  createRoutineTask,
  defaultProfile,
  findActiveBlock,
  formatTime,
  getGreeting,
  migrateRoutineCompletions,
  normalizeTemplate,
  NOTIFICATION_READ_KEY,
  PROFILE_STORAGE_KEY,
  routineCompletionKey,
  taskCompletionId,
  taskIconName,
  taskIconOptions,
  taskText,
  TEMPLATE_STORAGE_KEY,
} from "../lib/routines";

const focusItems = [
  { title: "Faith", subtitle: "Grow closer to God", icon: "cross", href: "/faith" },
  { title: "Family", subtitle: "Love & lead well", icon: "users", href: "/family" },
  { title: "Fitness", subtitle: "Strong body, stronger you", icon: "dumbbell", href: "/fitness" },
  { title: "Finance", subtitle: "Build freedom & legacy", icon: "dollar", href: "/finance" },
  { title: "Purpose", subtitle: "Live with intention", icon: "leaf", href: "/purpose" },
];

const FOCUS_STORAGE_KEY = "gbh-todays-focus-v1";

const graceAiSuggestions = [
  "What would you like help with today?",
  "Help me plan today...",
  "Build my grocery list...",
  "Create today’s workout...",
  "Help me prepare for today’s trades...",
];

function taskIcon(task) {
  return taskIconName(task);
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function buildSearchIndex(template, lifeModules) {
  const base = [
    { id: "dashboard", title: "Dashboard", detail: "Today’s progress, routines, focus, and quick actions", href: "/dashboard", icon: "home" },
    { id: "faith", title: "Faith HQ", detail: "Daily Scripture, Bible journal, study topics, and verse mapping", href: "/faith", icon: "cross" },
    { id: "faith-journal", title: "Daily Bible Journal", detail: "Reflect, pray, apply, and save today’s study", href: "/faith?tab=journal", icon: "edit" },
    { id: "faith-mapping", title: "Verse Mapping", detail: "Keywords, context, translations, cross-references, and application", href: "/faith?tab=mapping", icon: "map" },
    { id: "routines", title: "Routine Builder", detail: "Morning, afternoon, evening, and custom routines", href: "/routines", icon: "calendar" },
    { id: "grace-ai", title: "Grace AI", detail: "One shared assistant across every workspace", href: "/grace-ai", icon: "sparkles" },
    { id: "workspaces", title: "Workspaces", detail: "Life OS, Creator Studio, Property HQ, and Grace Voice", href: "/workspaces", icon: "folder" },
    { id: "settings", title: "My Life Builder", detail: "Choose modules, colors, fonts, daily flow, and preferences", href: "/settings", icon: "palette" },
    { id: "grace-list", title: "Daily Grace List", detail: "Your full schedule and Later List", href: "/daily-grace-list", icon: "check" },
    ...visibleLifestyleModules(lifeModules).map((module) => ({
      id: `module-${module.id}`,
      title: module.label,
      detail: module.description,
      href: module.href,
      icon: module.icon,
    })),
  ];

  template.blocks.forEach((block) => {
    base.push({ id: `routine-${block.id}`, title: block.title, detail: `${formatTime(block.startTime)}–${formatTime(block.endTime)} routine`, href: "/routines", icon: "calendar" });
    block.tasks.forEach((task, index) => {
      base.push({ id: `routine-${block.id}-${index}`, title: taskText(task), detail: `Task in ${block.title}`, href: "/routines", icon: taskIcon(task) });
    });
  });

  const pillars = readJSON("gbh-content-pillars", []);
  if (Array.isArray(pillars)) pillars.forEach((pillar, index) => {
    base.push({ id: `pillar-${index}`, title: String(pillar), detail: "Content pillar", href: "/content", icon: "camera" });
  });
  const posts = readJSON("gbh-content-posts", []);
  if (Array.isArray(posts)) posts.forEach((post) => {
    base.push({ id: `post-${post.id}`, title: post.title || "Content item", detail: `${post.platform || "Content"} • ${post.pillar || "Creator HQ"}`, href: "/content", icon: "camera" });
  });
  const trades = readJSON("gbh-trades", []);
  if (Array.isArray(trades)) trades.forEach((trade) => {
    base.push({ id: `trade-${trade.id}`, title: `${trade.market || "MNQ"} ${trade.direction || "Trade"}`, detail: `${trade.result || "Journal"} • ${trade.rr || "0"}R`, href: "/trading", icon: "chart" });
  });
  const later = readJSON("gbh-later", []);
  if (Array.isArray(later)) later.forEach((task, index) => {
    base.push({ id: `later-${index}`, title: task.text || "Later List task", detail: task.blockTitle || "Later List", href: "/daily-grace-list", icon: "clock" });
  });

  const faithJournals = readJSON(FAITH_JOURNAL_KEY, {});
  if (faithJournals && typeof faithJournals === "object") Object.entries(faithJournals).forEach(([dateKey, entry]) => {
    if (!entry) return;
    base.push({ id: `faith-journal-${dateKey}`, title: entry.reference || "Bible journal entry", detail: `${dateKey} • ${(entry.tags || "Faith journal").slice(0, 80)}`, href: "/faith?tab=history", icon: "edit" });
  });
  const faithStudies = readJSON(FAITH_MAPPING_KEY, []);
  if (Array.isArray(faithStudies)) faithStudies.forEach((study) => {
    base.push({ id: `faith-study-${study.id}`, title: `${study.reference || "Verse"} study`, detail: "Saved verse mapping study", href: "/faith?tab=history", icon: "map" });
  });
  const favoriteVerses = readJSON(FAITH_FAVORITES_KEY, []);
  if (Array.isArray(favoriteVerses)) favoriteVerses.forEach((reference, index) => {
    base.push({ id: `faith-favorite-${index}`, title: reference, detail: "Saved Bible verse", href: "/faith?tab=history", icon: "heart" });
  });
  const customTopics = readJSON(FAITH_CUSTOM_TOPICS_KEY, []);
  if (Array.isArray(customTopics)) customTopics.forEach((topic, index) => {
    base.push({ id: `faith-topic-${topic.id || index}`, title: topic.title || "Custom Bible study topic", detail: `${topic.description || "My study topic"} • ${(topic.references || []).join(", ")}`, href: "/faith?tab=topics", icon: "book" });
  });
  return base;
}

function buildNotifications(template, completions, openAiConnected) {
  const items = [];
  const now = new Date();
  const visible = template.blocks.filter((block) => block.showOnDashboard !== false);
  const active = findActiveBlock(visible, now);

  if (active) {
    const remaining = active.tasks.filter((task, index) => !completions[taskCompletionId(active.id, task, index)]).length;
    if (remaining > 0) {
      items.push({
        id: `routine-${todayKey()}-${active.id}`,
        title: `${remaining} ${remaining === 1 ? "step" : "steps"} left in ${active.title}`,
        detail: "Continue intentionally when you are ready.",
        href: "/dashboard",
        icon: "calendar",
      });
    }
  }

  const today = todayKey();
  const dailyVerse = getDailyVerse(now);
  const faithJournals = readJSON(FAITH_JOURNAL_KEY, {});
  const todayJournal = faithJournals && typeof faithJournals === "object" ? faithJournals[today] : null;
  if (!todayJournal?.completed) {
    items.push({ id: `faith-${today}-${dailyVerse.reference}`, title: `Today’s Scripture: ${dailyVerse.reference}`, detail: dailyVerse.theme, href: "/faith", icon: "book" });
  }

  const contentPosts = readJSON("gbh-content-posts", []);
  if (Array.isArray(contentPosts)) contentPosts.filter((post) => post.date === today).forEach((post) => {
    items.push({ id: `content-${post.id}`, title: `Content scheduled today: ${post.title}`, detail: `${post.platform || "Creator HQ"}${post.time ? ` at ${post.time}` : ""}`, href: "/content", icon: "camera" });
  });

  const laterItems = readJSON("gbh-later", []);
  const laterCount = Array.isArray(laterItems) ? laterItems.length : 0;
  if (laterCount > 0) {
    items.push({ id: `later-${today}-${laterCount}`, title: `${laterCount} ${laterCount === 1 ? "item" : "items"} on your Later List`, detail: "Review them without pressure.", href: "/daily-grace-list", icon: "clock" });
  }

  if (openAiConnected === false) {
    items.push({ id: "openai-setup", title: "Grace AI needs its OpenAI connection", detail: "Add the server API key to activate AI help.", href: "/grace-ai", icon: "sparkles" });
  }

  if (!items.length) {
    items.push({ id: `peaceful-${today}`, title: "You are all caught up", detail: "No urgent reminders right now.", href: "/dashboard", icon: "heart", informational: true });
  }

  return items;
}

export default function DashboardHome() {
  const [template, setTemplate] = useState(() => normalizeTemplate(defaultTemplate));
  const [completions, setCompletions] = useState({});
  const [profile, setProfile] = useState(defaultProfile);
  const [ready, setReady] = useState(false);
  const [dateInfo, setDateInfo] = useState({ date: "Today", weekday: "", greeting: { label: "Good Morning,", period: "morning", icon: "sun" } });
  const [selectedBlockId, setSelectedBlockId] = useState("morning");
  const [menuOpen, setMenuOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [aiMessage, setAiMessage] = useState("");
  const [toast, setToast] = useState("");
  const [routineEditorOpen, setRoutineEditorOpen] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchIndex, setSearchIndex] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState([]);
  const [openAiConnected, setOpenAiConnected] = useState(null);
  const [selectedFocus, setSelectedFocus] = useState("Faith");
  const [routineTabEdges, setRoutineTabEdges] = useState({ left: false, right: false });
  const [celebratingRoutineId, setCelebratingRoutineId] = useState("");
  const routineTabsRef = useRef(null);
  const routineTabRefs = useRef(new Map());
  const { modules: lifeModules } = useLifeModules();

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setDateInfo({
        date: new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" }).format(now),
        weekday: new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(now),
        greeting: getGreeting(now),
      });
    };

    updateClock();
    const storedTemplate = normalizeTemplate(readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate));
    const storedProfile = { ...defaultProfile, ...readJSON(PROFILE_STORAGE_KEY, defaultProfile) };
    const storedCompletions = migrateRoutineCompletions(storedTemplate, readJSON(routineCompletionKey(), {}));
    const storedRead = readJSON(NOTIFICATION_READ_KEY, []);
    const storedFocus = readJSON(FOCUS_STORAGE_KEY, "Faith");

    setTemplate(storedTemplate);
    setProfile(storedProfile);
    setCompletions(storedCompletions && typeof storedCompletions === "object" ? storedCompletions : {});
    setReadNotificationIds(Array.isArray(storedRead) ? storedRead : []);
    setSelectedFocus(typeof storedFocus === "string" ? storedFocus : "Faith");
    setSelectedBlockId(findActiveBlock(storedTemplate.blocks)?.id || storedTemplate.blocks[0]?.id || "morning");
    setReady(true);

    fetch("/api/grace-ai")
      .then((response) => response.json())
      .then((data) => setOpenAiConnected(Boolean(data.connected)))
      .catch(() => setOpenAiConnected(false));

    const timer = window.setInterval(updateClock, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    writeJSON(TEMPLATE_STORAGE_KEY, template);
  }, [template, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(routineCompletionKey(), completions);
  }, [completions, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(PROFILE_STORAGE_KEY, profile);
  }, [profile, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(NOTIFICATION_READ_KEY, readNotificationIds);
  }, [readNotificationIds, ready]);

  useEffect(() => {
    const modalOpen = routineEditorOpen || profileEditorOpen || searchOpen || notificationsOpen;
    if (!modalOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      setRoutineEditorOpen(false);
      setProfileEditorOpen(false);
      setSearchOpen(false);
      setNotificationsOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [routineEditorOpen, profileEditorOpen, searchOpen, notificationsOpen]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const mobileLayout = window.matchMedia("(max-width: 1024px)");
    const closeDrawerForLayoutChange = () => setMenuOpen(false);

    window.addEventListener("orientationchange", closeDrawerForLayoutChange);
    if (mobileLayout.addEventListener) mobileLayout.addEventListener("change", closeDrawerForLayoutChange);
    else mobileLayout.addListener(closeDrawerForLayoutChange);

    return () => {
      window.removeEventListener("orientationchange", closeDrawerForLayoutChange);
      if (mobileLayout.removeEventListener) mobileLayout.removeEventListener("change", closeDrawerForLayoutChange);
      else mobileLayout.removeListener(closeDrawerForLayoutChange);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSuggestionIndex((current) => (current + 1) % graceAiSuggestions.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const visibleBlocks = useMemo(
    () => template.blocks.filter((block) => block.showOnDashboard !== false),
    [template.blocks]
  );

  const lifestyleModules = useMemo(() => visibleLifestyleModules(lifeModules), [lifeModules]);
  const sidebarItems = useMemo(() => [
    { label: "Dashboard", icon: "home", href: "/dashboard" },
    { label: "Faith HQ", icon: "cross", href: "/faith" },
    { label: "Routines", icon: "calendar", href: "/routines" },
    { label: "Grace AI", icon: "sparkles", href: "/grace-ai" },
    { label: "Workspaces", icon: "folder", href: "/workspaces" },
    ...lifestyleModules.map((module) => ({ label: module.label, icon: module.icon, href: module.href })),
    { label: "My Life Builder", icon: "palette", href: "/settings" },
  ], [lifestyleModules]);
  const quickActions = useMemo(() => [
    { title: "Faith HQ", subtitle: "Daily Scripture, journal & verse mapping", icon: "cross", href: "/faith" },
    { title: "Grace Workspaces", subtitle: "Life OS, Creator Studio, Property HQ & Voice", icon: "folder", href: "/workspaces" },
    ...lifestyleModules.map((module) => ({ title: module.label, subtitle: module.description, icon: module.icon, href: module.href })),
  ], [lifestyleModules]);
  const visibleFocusItems = useMemo(() => focusItems.filter((item) => item.title === "Faith" || lifestyleModules.some((module) => module.href === item.href)), [lifestyleModules]);

  const selectedBlock = visibleBlocks.find((block) => block.id === selectedBlockId) || visibleBlocks[0] || null;

  useEffect(() => {
    const strip = routineTabsRef.current;
    if (!strip) return undefined;

    const updateEdges = () => {
      const maxScroll = Math.max(0, strip.scrollWidth - strip.clientWidth);
      setRoutineTabEdges({
        left: strip.scrollLeft > 8,
        right: strip.scrollLeft < maxScroll - 8,
      });
    };

    updateEdges();
    strip.addEventListener("scroll", updateEdges, { passive: true });
    window.addEventListener("resize", updateEdges);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateEdges) : null;
    observer?.observe(strip);

    return () => {
      strip.removeEventListener("scroll", updateEdges);
      window.removeEventListener("resize", updateEdges);
      observer?.disconnect();
    };
  }, [visibleBlocks.length]);

  useEffect(() => {
    const activeTab = routineTabRefs.current.get(selectedBlockId);
    if (!activeTab) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    activeTab.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest", inline: "center" });
  }, [selectedBlockId]);

  const allTaskEntries = useMemo(() => visibleBlocks.flatMap((block) =>
    block.tasks.map((task, index) => ({ block, task, index, id: taskCompletionId(block.id, task, index) }))
  ), [visibleBlocks]);

  const completed = allTaskEntries.filter((entry) => completions[entry.id]).length;
  const progress = allTaskEntries.length ? Math.round((completed / allTaskEntries.length) * 100) : 0;
  const activeSegments = Math.round((progress / 100) * 7);

  const selectedTaskEntries = useMemo(() => selectedBlock
    ? selectedBlock.tasks.map((task, index) => ({ task, index, id: taskCompletionId(selectedBlock.id, task, index) }))
    : [], [selectedBlock]);

  const selectedCompleted = selectedTaskEntries.filter((entry) => completions[entry.id]).length;
  const routineSummary = `${selectedCompleted} of ${selectedTaskEntries.length} completed`;

  const notifications = useMemo(
    () => buildNotifications(template, completions, openAiConnected),
    [template, completions, openAiConnected]
  );
  const unreadNotifications = notifications.filter((item) => !item.informational && !readNotificationIds.includes(item.id));
  const displayedUnread = ready ? unreadNotifications.length : 0;

  const filteredSearchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return searchIndex.slice(0, 10);
    return searchIndex.filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(query)).slice(0, 30);
  }, [searchIndex, searchQuery]);

  function updateBlock(blockId, changes) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => block.id === blockId ? { ...block, ...changes } : block),
    }));
  }

  function updateTask(blockId, index, changes) {
    setTemplate((current) => ({
      ...current,
      blocks: current.blocks.map((block) => block.id === blockId
        ? { ...block, tasks: block.tasks.map((task, taskIndex) => taskIndex === index ? { ...task, ...changes } : task) }
        : block),
    }));
  }

  function addTask(blockId) {
    const block = template.blocks.find((item) => item.id === blockId);
    if (!block) return;
    updateBlock(blockId, { tasks: [...block.tasks, createRoutineTask()] });
  }

  function removeTask(blockId, index) {
    const block = template.blocks.find((item) => item.id === blockId);
    const task = block?.tasks[index];
    if (!block || !task || !window.confirm(`Delete “${taskText(task)}”?`)) return;
    updateBlock(blockId, { tasks: block.tasks.filter((_, taskIndex) => taskIndex !== index) });
    setCompletions((current) => {
      const next = { ...current };
      delete next[taskCompletionId(blockId, task, index)];
      return next;
    });
    setToast("Task deleted.");
  }

  function moveTask(blockId, index, direction) {
    const block = template.blocks.find((item) => item.id === blockId);
    if (!block) return;
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= block.tasks.length) return;
    const tasks = [...block.tasks];
    [tasks[index], tasks[nextIndex]] = [tasks[nextIndex], tasks[index]];
    updateBlock(blockId, { tasks });
  }

  function toggleTask(block, task, index) {
    const id = taskCompletionId(block.id, task, index);
    const nextValue = !Boolean(completions[id]);
    const nextCompletions = { ...completions, [id]: nextValue };
    setCompletions(nextCompletions);

    const routineComplete = nextValue && block.tasks.length > 0 && block.tasks.every((item, itemIndex) =>
      Boolean(nextCompletions[taskCompletionId(block.id, item, itemIndex)])
    );

    if (routineComplete) {
      setCelebratingRoutineId(block.id);
      setToast(`${block.title} complete — celebrate your consistency.`);
      window.setTimeout(() => setCelebratingRoutineId(""), 1700);
    }
  }

  function selectRoutineTab(event, index) {
    const key = event.key;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (key === "ArrowLeft") nextIndex = Math.max(0, index - 1);
    if (key === "ArrowRight") nextIndex = Math.min(visibleBlocks.length - 1, index + 1);
    if (key === "Home") nextIndex = 0;
    if (key === "End") nextIndex = visibleBlocks.length - 1;
    const nextBlock = visibleBlocks[nextIndex];
    if (!nextBlock) return;
    setSelectedBlockId(nextBlock.id);
    window.requestAnimationFrame(() => routineTabRefs.current.get(nextBlock.id)?.focus());
  }

  function resetSelectedRoutine() {
    if (!selectedBlock) return;
    setCompletions((current) => {
      const next = { ...current };
      selectedBlock.tasks.forEach((task, index) => delete next[taskCompletionId(selectedBlock.id, task, index)]);
      return next;
    });
    setToast(`${selectedBlock.title} has been reset for today.`);
  }

  function restoreSelectedRoutine() {
    if (!selectedBlock || !window.confirm(`Restore the default ${selectedBlock.period || "routine"} tasks?`)) return;
    const defaultBlock = normalizeTemplate(defaultTemplate).blocks.find((block) => block.period === selectedBlock.period);
    if (!defaultBlock) return;
    updateBlock(selectedBlock.id, { ...defaultBlock, id: selectedBlock.id });
    setToast("Default routine restored.");
  }

  function chooseFocus(title) {
    setSelectedFocus(title);
    writeJSON(FOCUS_STORAGE_KEY, title);
    setToast(`${title} selected as today’s focus.`);
  }

  function submitGraceAI(event) {
    event.preventDefault();
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      setAiMessage("Tell Grace AI what you need help with today.");
      return;
    }
    try { window.localStorage.setItem("gbh-grace-ai-prompt", cleanPrompt); } catch {}
    setAiMessage(`Your request is ready: “${cleanPrompt}”`);
  }

  function openSearch() {
    setSearchIndex(buildSearchIndex(template, lifeModules));
    setSearchQuery("");
    setSearchOpen(true);
  }

  function markNotificationRead(id) {
    setReadNotificationIds((current) => current.includes(id) ? current : [...current, id]);
  }

  function markAllNotificationsRead() {
    setReadNotificationIds((current) => [...new Set([...current, ...notifications.map((item) => item.id)])]);
  }

  const greetingIcon = dateInfo.greeting.icon;
  const dailyVerse = getDailyVerse(new Date());
  const profileInitial = profile.preferredName?.trim()?.[0]?.toUpperCase() || "G";

  return (
    <div className={styles.appShell} data-gbh-shell="7.5" data-gbh-version="8.0.0">
      <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandBlock}>
          <Image src="/grace-mark.png" width={92} height={92} alt="" className={styles.brandMark} priority />
          <div className={styles.brandName}>Grace Before</div>
          <div className={styles.brandScript}>Hustle</div>
          <div className={styles.brandTagline}>Faith • Family • Purpose</div>
        </div>

        <nav className={styles.sidebarNav} aria-label="Grace Before Hustle navigation">
          {sidebarItems.map((item) => (
            <Link key={`${item.href}-${item.label}`} href={item.href} className={`${styles.navItem} ${item.label === "Dashboard" ? styles.navActive : ""}`} onClick={() => setMenuOpen(false)}>
              <Icon name={item.icon} size={20} /><span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className={styles.sidebarEncouragement}>
          <span className={styles.crown}>♕</span>
          <strong>Keep going, Queen.</strong>
          <p>You’re building the life you prayed for.</p>
          <Icon name="heart" size={19} />
        </div>

        <button type="button" className={styles.profileBlock} onClick={() => setProfileEditorOpen(true)}>
          <div className={styles.avatar}>{profileInitial}</div>
          <div><strong>{profile.preferredName}</strong><span>Personalize welcome</span></div>
          <span className={styles.profileArrow}>›</span>
        </button>
      </aside>

      {menuOpen && <button className={styles.backdrop} type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} />}

      <div className={styles.mainColumn}>
        <header className={styles.topbar}>
          <button type="button" className={styles.iconButton} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((current) => !current)}><Icon name="menu" size={25} /></button>
          <Link href="/dashboard" className={styles.mobileBrand} aria-label="Grace Before Hustle dashboard">
            <Image src="/grace-mark.png" width={38} height={38} alt="" />
            <span>Grace Before <em>Hustle</em></span>
          </Link>
          <div className={styles.topActions}>
            <button type="button" className={styles.iconButton} aria-label="Search Grace Before Hustle" onClick={openSearch}><Icon name="search" size={24} /></button>
            <button type="button" className={styles.notificationButton} aria-label={`${displayedUnread} unread notifications`} onClick={() => setNotificationsOpen(true)}>
              <Icon name="bell" size={23} />
              {displayedUnread > 0 && <span>{Math.min(displayedUnread, 9)}</span>}
            </button>
            <Link href="/faith?tab=history" className={styles.miniBrand} aria-label="Open saved verses and favorites"><Icon name="heart" size={22} /></Link>
          </div>
        </header>

        <main className={styles.dashboard}>
          <section className={styles.heroGrid}>
            <div className={styles.greetingBlock}>
              <p className={styles.scriptGreeting}>{dateInfo.greeting.label}</p>
              <div className={styles.nameLine}>
                <h1>{profile.preferredName}</h1>
                {profile.showTimeIcon && <Icon name={greetingIcon} size={45} strokeWidth={1.45} />}
                <button type="button" className={styles.editNameButton} aria-label="Edit preferred name" onClick={() => setProfileEditorOpen(true)}><Icon name="edit" size={17} /></button>
              </div>
              <Link href="/faith" className={styles.dailyVerseLink}>
                <blockquote>“{dailyVerse.text}”</blockquote>
                <span>{dailyVerse.reference} • Today’s Scripture</span>
              </Link>
            </div>

            <aside className={styles.dateCard}>
              <div><strong>{dateInfo.date}</strong><span>{dateInfo.weekday}</span></div>
              <Icon name="calendar" size={25} />
              <hr />
              <p>{profile.dailyMessage}</p>
              <Icon name="heart" size={22} />
            </aside>
          </section>

          <section className={styles.primaryGrid}>
            <div className={styles.leftStack}>
              <article className={styles.progressCard}>
                <div className={styles.cardTitleRow}>
                  <div><Icon name="chart" size={24} /><h2>Today’s Progress</h2></div>
                  <strong>{progress}%</strong>
                </div>
                <div className={styles.progressSegments} aria-label={`${progress}% complete`}>
                  {Array.from({ length: 7 }).map((_, index) => <span key={index} className={index < activeSegments ? styles.segmentActive : ""} style={{ "--segment-index": index }} />)}
                </div>
                <div className={styles.progressFooter}><p>{allTaskEntries.length ? `${completed} of ${allTaskEntries.length} daily steps complete.` : "Build your first routine to begin."}</p><Icon name="heart" size={22} /></div>
              </article>

              <article className={styles.aiCard}>
                <div className={styles.sectionHeading}><Icon name="sparkles" size={27} /><div><h2>Grace AI</h2><p>Your faith-led AI assistant</p></div></div>
                <form className={styles.aiForm} onSubmit={submitGraceAI}>
                  <input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={graceAiSuggestions[suggestionIndex]} aria-label="Ask Grace AI" />
                  <button type="submit" aria-label="Prepare request for Grace AI"><Icon name="send" size={18} /></button>
                </form>
                <div className={styles.promptChips}>{["Plan my day", "Meal ideas", "Workout", "Bible study", "Trading insight"].map((label) => <button key={label} type="button" onClick={() => setPrompt(label)}>{label}</button>)}</div>
                {aiMessage && <div className={styles.aiResponse}><span>{aiMessage}</span><Link href="/grace-ai">Open Grace AI <Icon name="arrow" size={15} /></Link></div>}
              </article>
            </div>

            <article className={`${styles.routineCard} ${celebratingRoutineId === selectedBlock?.id ? styles.routineCardComplete : ""}`}>
              <div className={`${styles.routineTabsShell} ${routineTabEdges.left ? styles.routineTabsHasLeft : ""} ${routineTabEdges.right ? styles.routineTabsHasRight : ""}`}>
                <div ref={routineTabsRef} className={styles.routineTabs} role="tablist" aria-label="Daily routines">
                  {visibleBlocks.map((block, index) => (
                    <button
                      key={block.id}
                      type="button"
                      onClick={() => setSelectedBlockId(block.id)}
                      onKeyDown={(event) => selectRoutineTab(event, index)}
                      ref={(node) => { if (node) routineTabRefs.current.set(block.id, node); else routineTabRefs.current.delete(block.id); }}
                      role="tab"
                      aria-selected={block.id === selectedBlock?.id}
                      tabIndex={block.id === selectedBlock?.id ? 0 : -1}
                      className={block.id === selectedBlock?.id ? styles.routineTabActive : ""}
                    >
                      {block.showIcon && <span>{block.icon}</span>}{block.title}
                    </button>
                  ))}
                </div>
              </div>

              {selectedBlock ? (
                <>
                  <div className={styles.routineHeading}>
                    <div className={styles.routineHeadingTitle}>
                      <Icon name={selectedBlock.period === "evening" ? "moon" : "sun"} size={28} />
                      <div><h2>{selectedBlock.title}</h2><span>{formatTime(selectedBlock.startTime)}–{formatTime(selectedBlock.endTime)}</span></div>
                    </div>
                    <button type="button" className={styles.editRoutineButton} onClick={() => setRoutineEditorOpen(true)}><Icon name="edit" size={16} />Edit</button>
                  </div>
                  <div className={styles.routineList}>
                    {selectedTaskEntries.length ? selectedTaskEntries.map(({ task, index, id }) => (
                      <label key={id} className={`${styles.routineItem} ${completions[id] ? styles.routineItemComplete : ""}`}>
                        <span className={styles.routineIcon}><Icon name={taskIcon(task)} size={24} /></span>
                        <span className={completions[id] ? styles.routineLabelDone : ""}>{taskText(task)}{task.favorite && <small className={styles.taskFavoriteMark}>Saved</small>}</span>
                        <input type="checkbox" checked={Boolean(completions[id])} onChange={() => toggleTask(selectedBlock, task, index)} />
                        <span className={`${styles.checkCircle} ${completions[id] ? styles.checked : ""}`}>{completions[id] && <Icon name="check" size={16} strokeWidth={2.4} />}</span>
                      </label>
                    )) : <div className={styles.emptyRoutine}><Icon name="sun" size={25} /><p>This routine is a blank canvas.</p><button type="button" onClick={() => setRoutineEditorOpen(true)}>Add your first task</button></div>}
                  </div>
                  <div className={styles.routineSummary}>{routineSummary}</div>
                </>
              ) : <div className={styles.emptyRoutine}><p>No routines are set to show on the dashboard.</p><Link href="/routines">Open Routine Builder</Link></div>}
            </article>
          </section>

          <section className={styles.focusSection}>
            <div className={styles.darkSectionTitle}><Icon name="target" size={26} /><h2>Today’s Focus</h2><span /></div>
            <div className={styles.focusGrid}>
              {visibleFocusItems.map((item) => (
                <article key={item.title} className={`${styles.focusItem} ${selectedFocus === item.title ? styles.focusItemSelected : ""}`}>
                  <button type="button" className={styles.focusSelectButton} onClick={() => chooseFocus(item.title)} aria-pressed={selectedFocus === item.title}>
                    <Icon name={item.icon} size={34} />
                    <strong>{item.title}</strong>
                    <span>{item.subtitle}</span>
                    {selectedFocus === item.title && <em>Today’s focus</em>}
                  </button>
                  <Link href={item.href} className={styles.focusOpenLink}>Open HQ <Icon name="arrow" size={14} /></Link>
                </article>
              ))}
            </div>
          </section>

          <section className={styles.quickSection}>
            <div className={styles.quickTitle}><span>ϟ</span><h2>Quick Actions</h2><i /></div>
            <div className={styles.quickGrid}>{quickActions.map((item) => (
              <Link key={`${item.href}-${item.title}`} href={item.href} className={styles.quickCard}><span className={styles.quickIcon}><Icon name={item.icon} size={35} /></span><div><strong>{item.title}</strong><p>{item.subtitle}</p></div><span className={styles.quickArrow}><Icon name="arrow" size={15} /></span></Link>
            ))}</div>
          </section>

          <footer className={styles.quoteBar}><Icon name="quote" size={28} /><p>Plan your work and work your plan, but always let God lead.</p><Icon name="heart" size={23} /></footer>
        </main>
      </div>

      {routineEditorOpen && selectedBlock && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setRoutineEditorOpen(false)}>
          <section className={styles.routineEditorModal} role="dialog" aria-modal="true" aria-labelledby="routine-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <header className={styles.editorModalHeader}>
              <div><p>Personalize your daily flow</p><h2 id="routine-editor-title">Edit {selectedBlock.title}</h2><span>Changes save automatically on this device.</span></div>
              <button type="button" aria-label="Close routine editor" onClick={() => setRoutineEditorOpen(false)}><Icon name="close" size={22} /></button>
            </header>

            <div className={styles.routineMetaEditor}>
              <label><span>Routine name</span><input value={selectedBlock.title} maxLength={60} onChange={(event) => updateBlock(selectedBlock.id, { title: event.target.value })} /></label>
              <label><span>Start time</span><input type="time" value={selectedBlock.startTime} onChange={(event) => updateBlock(selectedBlock.id, { startTime: event.target.value })} /></label>
              <label><span>End time</span><input type="time" value={selectedBlock.endTime} onChange={(event) => updateBlock(selectedBlock.id, { endTime: event.target.value })} /></label>
            </div>

            <div className={styles.editorTaskList}>
              {selectedBlock.tasks.map((task, index) => {
                const completionId = taskCompletionId(selectedBlock.id, task, index);
                const isComplete = Boolean(completions[completionId]);
                return (
                <div className={`${styles.editorTaskRow} ${isComplete ? styles.editorTaskComplete : ""}`} key={task.id}>
                  <button type="button" className={`${styles.editorCompleteButton} ${isComplete ? styles.editorCompleteButtonActive : ""}`} onClick={() => toggleTask(selectedBlock, task, index)} aria-label={isComplete ? `Mark ${taskText(task)} incomplete` : `Complete ${taskText(task)}`}>{isComplete && <Icon name="check" size={15} />}</button>
                  <button type="button" className={`${styles.editorFavoriteButton} ${task.favorite ? styles.editorFavoriteButtonActive : ""}`} onClick={() => updateTask(selectedBlock.id, index, { favorite: !task.favorite })} aria-label={task.favorite ? `Remove ${taskText(task)} from favorites` : `Favorite ${taskText(task)}`}><Icon name="heart" size={18} /></button>
                  <label className={styles.editorIconPicker}><Icon name={taskIcon(task)} size={19} /><select value={taskIcon(task)} onChange={(event) => updateTask(selectedBlock.id, index, { icon: event.target.value })} aria-label={`Choose icon for ${taskText(task)}`}>{taskIconOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
                  <label className={styles.taskNameField}><span className={styles.srOnly}>Task name</span><input value={taskText(task)} maxLength={80} onChange={(event) => updateTask(selectedBlock.id, index, { text: event.target.value })} onBlur={(event) => { if (!event.target.value.trim()) updateTask(selectedBlock.id, index, { text: "Routine task" }); }} /></label>
                  <div className={styles.reorderControls}>
                    <button type="button" onClick={() => moveTask(selectedBlock.id, index, -1)} disabled={index === 0} aria-label={`Move ${taskText(task)} up`}><Icon name="up" size={17} /></button>
                    <button type="button" onClick={() => moveTask(selectedBlock.id, index, 1)} disabled={index === selectedBlock.tasks.length - 1} aria-label={`Move ${taskText(task)} down`}><Icon name="down" size={17} /></button>
                  </div>
                  <button type="button" className={styles.deleteTaskButton} onClick={() => removeTask(selectedBlock.id, index)} aria-label={`Delete ${taskText(task)}`}><Icon name="trash" size={18} /></button>
                </div>
                );
              })}
            </div>

            <button type="button" className={styles.addTaskButton} onClick={() => addTask(selectedBlock.id)}><Icon name="plus" size={18} />Add task</button>
            <footer className={styles.editorModalFooter}>
              <div><button type="button" className={styles.resetTextButton} onClick={resetSelectedRoutine}><Icon name="reset" size={17} />Reset today</button><button type="button" className={styles.restoreTextButton} onClick={restoreSelectedRoutine}>Restore defaults</button></div>
              <button type="button" className={styles.doneButton} onClick={() => setRoutineEditorOpen(false)}>Done</button>
            </footer>
          </section>
        </div>
      )}

      {profileEditorOpen && (
        <div className={styles.modalBackdrop} role="presentation" onMouseDown={() => setProfileEditorOpen(false)}>
          <section className={`${styles.routineEditorModal} ${styles.profileEditorModal}`} role="dialog" aria-modal="true" aria-labelledby="profile-editor-title" onMouseDown={(event) => event.stopPropagation()}>
            <header className={styles.editorModalHeader}>
              <div><p>Personalize your welcome</p><h2 id="profile-editor-title">Make the dashboard feel like you</h2><span>Your greeting changes automatically with the time of day.</span></div>
              <button type="button" aria-label="Close welcome editor" onClick={() => setProfileEditorOpen(false)}><Icon name="close" size={22} /></button>
            </header>
            <div className={styles.profileEditorFields}>
              <label><span>Preferred display name</span><input value={profile.preferredName} maxLength={40} onChange={(event) => setProfile({ ...profile, preferredName: event.target.value })} onBlur={() => { if (!profile.preferredName.trim()) setProfile({ ...profile, preferredName: "Friend" }); }} /></label>
              <label><span>Daily encouragement</span><textarea value={profile.dailyMessage} maxLength={160} onChange={(event) => setProfile({ ...profile, dailyMessage: event.target.value })} /></label>
              <label className={styles.profileToggle}><input type="checkbox" checked={profile.showTimeIcon} onChange={(event) => setProfile({ ...profile, showTimeIcon: event.target.checked })} /><span>Show the sun or moon beside my name</span></label>
            </div>
            <footer className={styles.editorModalFooter}><span>Saved automatically</span><button type="button" className={styles.doneButton} onClick={() => setProfileEditorOpen(false)}>Done</button></footer>
          </section>
        </div>
      )}

      {searchOpen && (
        <div className={styles.commandBackdrop} role="presentation" onMouseDown={() => setSearchOpen(false)}>
          <section className={styles.commandPanel} role="dialog" aria-modal="true" aria-labelledby="search-title" onMouseDown={(event) => event.stopPropagation()}>
            <header className={styles.commandHeader}><div><p>Search Grace Before Hustle</p><h2 id="search-title">Find anything in your life system</h2></div><button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search"><Icon name="close" size={21} /></button></header>
            <label className={styles.commandSearch}><Icon name="search" size={22} /><input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search routines, tasks, content, trades, settings…" /></label>
            <div className={styles.commandResults}>
              {filteredSearchResults.length ? filteredSearchResults.map((result) => (
                <Link key={result.id} href={result.href} onClick={() => setSearchOpen(false)} className={styles.commandResult}><span><Icon name={result.icon} size={20} /></span><div><strong>{result.title}</strong><p>{result.detail}</p></div><Icon name="arrow" size={17} /></Link>
              )) : <div className={styles.emptyCommand}><Icon name="search" size={28} /><strong>No matches found</strong><p>Try a routine name, task, module, content title, or trade.</p></div>}
            </div>
          </section>
        </div>
      )}

      {notificationsOpen && (
        <div className={styles.commandBackdrop} role="presentation" onMouseDown={() => setNotificationsOpen(false)}>
          <section className={`${styles.commandPanel} ${styles.notificationPanel}`} role="dialog" aria-modal="true" aria-labelledby="notification-title" onMouseDown={(event) => event.stopPropagation()}>
            <header className={styles.commandHeader}><div><p>Notifications & reminders</p><h2 id="notification-title">What needs your attention</h2></div><button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications"><Icon name="close" size={21} /></button></header>
            <div className={styles.notificationActions}><span>{unreadNotifications.length} unread</span><button type="button" onClick={markAllNotificationsRead}>Mark all read</button></div>
            <div className={styles.commandResults}>
              {notifications.map((item) => {
                const isRead = readNotificationIds.includes(item.id) || item.informational;
                return <Link key={item.id} href={item.href} onClick={() => { markNotificationRead(item.id); setNotificationsOpen(false); }} className={`${styles.notificationItem} ${isRead ? styles.notificationRead : ""}`}><span><Icon name={item.icon} size={21} /></span><div><strong>{item.title}</strong><p>{item.detail}</p></div>{!isRead && <i aria-label="Unread" />}</Link>;
              })}
            </div>
          </section>
        </div>
      )}

      {toast && <div className={styles.toast} role="status">{toast}</div>}
    </div>
  );
}

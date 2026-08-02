"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import BrandHeader from "../components/BrandHeader";
import AppNav from "../components/AppNav";
import Icon from "../components/Icon";
import { defaultTemplate } from "../lib/defaults";
import { readJSON, writeJSON } from "../lib/storage";
import {
  FAITH_CUSTOM_TOPICS_KEY,
  FAITH_FAVORITES_KEY,
  FAITH_JOURNAL_KEY,
  FAITH_MAPPING_KEY,
  dailyVerses,
  emptyJournalEntry,
  emptyMapping,
  getDailyVerse,
  getRecentDailyVerses,
  getVerseForDateKey,
  studyTopics,
  youVersionUrl,
} from "../lib/faith";
import {
  normalizeTemplate,
  routineCompletionKey,
  taskCompletionId,
  taskText,
  TEMPLATE_STORAGE_KEY,
} from "../lib/routines";

const tabs = [
  ["today", "Today’s Scripture"],
  ["journal", "Daily Journal"],
  ["topics", "Study Topics"],
  ["mapping", "Verse Mapping"],
  ["history", "Study History"],
];

function dateLabel(dateKey) {
  const date = new Date(`${dateKey}T12:00:00`);
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export default function FaithPage() {
  const todayVerse = useMemo(() => getDailyVerse(new Date()), []);
  const [tab, setTab] = useState("today");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState("");
  const [journals, setJournals] = useState({});
  const [journalDateKey, setJournalDateKey] = useState(todayVerse.dateKey);
  const [journal, setJournal] = useState(() => emptyJournalEntry(todayVerse));
  const [favorites, setFavorites] = useState([]);
  const [studies, setStudies] = useState([]);
  const [mapping, setMapping] = useState(() => emptyMapping(todayVerse.reference));
  const [topicQuery, setTopicQuery] = useState("");
  const [customTopics, setCustomTopics] = useState([]);
  const [newTopic, setNewTopic] = useState({ title: "", references: "" });

  useEffect(() => {
    const requestedTab = new URLSearchParams(window.location.search).get("tab");
    if (tabs.some(([id]) => id === requestedTab)) setTab(requestedTab);

    const storedJournals = readJSON(FAITH_JOURNAL_KEY, {});
    const storedFavorites = readJSON(FAITH_FAVORITES_KEY, []);
    const storedStudies = readJSON(FAITH_MAPPING_KEY, []);
    const storedCustomTopics = readJSON(FAITH_CUSTOM_TOPICS_KEY, []);
    setJournals(storedJournals && typeof storedJournals === "object" ? storedJournals : {});
    setJournal({ ...emptyJournalEntry(todayVerse), ...(storedJournals?.[todayVerse.dateKey] || {}) });
    setFavorites(Array.isArray(storedFavorites) ? storedFavorites : []);
    setStudies(Array.isArray(storedStudies) ? storedStudies : []);
    setCustomTopics(Array.isArray(storedCustomTopics) ? storedCustomTopics.map((topic, index) => ({
      ...topic,
      id: topic.id || `custom-topic-${index}-${String(topic.title || "topic").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      custom: true,
    })) : []);
    setReady(true);
  }, [todayVerse]);

  useEffect(() => {
    if (!ready) return undefined;
    const next = {
      ...journals,
      [journalDateKey]: { ...journal, updatedAt: new Date().toISOString() },
    };
    writeJSON(FAITH_JOURNAL_KEY, next);
    setJournals(next);
    setSaved(true);
    const timer = window.setTimeout(() => setSaved(false), 1100);
    return () => window.clearTimeout(timer);
  }, [journal, journalDateKey, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(FAITH_FAVORITES_KEY, favorites);
  }, [favorites, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(FAITH_MAPPING_KEY, studies);
  }, [studies, ready]);

  useEffect(() => {
    if (!ready) return;
    writeJSON(FAITH_CUSTOM_TOPICS_KEY, customTopics);
  }, [customTopics, ready]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const isFavorite = favorites.includes(todayVerse.reference);
  const journalVerse = getVerseForDateKey(journalDateKey);
  const recentVerses = useMemo(() => getRecentDailyVerses(14), []);
  const journalEntries = useMemo(() => Object.entries(journals)
    .filter(([, entry]) => entry && Object.values(entry).some(Boolean))
    .sort(([a], [b]) => b.localeCompare(a)), [journals]);
  const allTopics = useMemo(() => [...studyTopics, ...customTopics], [customTopics]);
  const filteredTopics = useMemo(() => {
    const query = topicQuery.trim().toLowerCase();
    if (!query) return allTopics;
    return allTopics.filter((topic) => `${topic.title} ${topic.description || ""} ${(topic.references || []).join(" ")}`.toLowerCase().includes(query));
  }, [allTopics, topicQuery]);

  function updateJournal(field, value) {
    setJournal((current) => ({ ...current, [field]: value }));
  }

  async function copyVerse() {
    const text = `“${todayVerse.text}” — ${todayVerse.reference} (WEBUS)`;
    try {
      await navigator.clipboard.writeText(text);
      setToast("Verse copied.");
    } catch {
      setToast("Copy was not available on this device.");
    }
  }

  async function shareVerse() {
    const text = `“${todayVerse.text}” — ${todayVerse.reference}`;
    try {
      if (navigator.share) await navigator.share({ title: todayVerse.reference, text, url: youVersionUrl(todayVerse.reference) });
      else await navigator.clipboard.writeText(`${text}\n${youVersionUrl(todayVerse.reference)}`);
      setToast(navigator.share ? "Share sheet opened." : "Verse link copied.");
    } catch (error) {
      if (error?.name !== "AbortError") setToast("Sharing was not available.");
    }
  }

  function toggleFavorite(reference = todayVerse.reference) {
    setFavorites((current) => current.includes(reference) ? current.filter((item) => item !== reference) : [...current, reference]);
  }

  function markBibleRoutineComplete() {
    const template = normalizeTemplate(readJSON(TEMPLATE_STORAGE_KEY, defaultTemplate));
    const completions = readJSON(routineCompletionKey(), {});
    let found = false;
    const next = { ...(completions && typeof completions === "object" ? completions : {}) };
    template.blocks.forEach((block) => {
      block.tasks.forEach((task, index) => {
        if (!found && /bible|scripture|faith time|devotional/i.test(taskText(task))) {
          next[taskCompletionId(block.id, task, index)] = true;
          found = true;
        }
      });
    });
    writeJSON(routineCompletionKey(), next);
    updateJournal("completed", true);
    setToast(found ? "Bible study marked complete for today." : "Journal saved. Add a Bible task to your routine to connect completion.");
  }

  function startMapping(reference) {
    setMapping(emptyMapping(reference));
    setTab("mapping");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateKeyword(id, field, value) {
    setMapping((current) => ({
      ...current,
      keywords: current.keywords.map((keyword) => keyword.id === id ? { ...keyword, [field]: value } : keyword),
    }));
  }

  function addKeyword() {
    setMapping((current) => ({
      ...current,
      keywords: [...current.keywords, { id: `keyword-${Date.now()}`, word: "", definition: "" }],
    }));
  }

  function removeKeyword(id) {
    setMapping((current) => ({ ...current, keywords: current.keywords.filter((keyword) => keyword.id !== id) }));
  }

  function saveStudy() {
    const clean = { ...mapping, reference: mapping.reference.trim() || "Untitled passage", updatedAt: new Date().toISOString() };
    setStudies((current) => {
      const exists = current.some((study) => study.id === clean.id);
      return exists ? current.map((study) => study.id === clean.id ? clean : study) : [clean, ...current];
    });
    setMapping(clean);
    setToast("Verse mapping study saved.");
  }

  function askGraceAI() {
    const prompt = `Help me study ${mapping.reference}. Separate the Scripture text from historical context, cross-references, original-language notes, interpretation, and practical application. Do not claim to speak for God.`;
    try { window.localStorage.setItem("gbh-grace-ai-prompt", prompt); } catch {}
  }

  function addCustomTopic(event) {
    event.preventDefault();
    const title = newTopic.title.trim();
    const references = newTopic.references.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
    if (!title || !references.length) {
      setToast("Add a topic name and at least one Scripture reference.");
      return;
    }
    setCustomTopics((current) => [...current, {
      id: `custom-topic-${Date.now()}`,
      title,
      description: "My custom Bible study topic",
      references,
      custom: true,
    }]);
    setNewTopic({ title: "", references: "" });
    setToast("Custom study topic added.");
  }

  function editCustomTopic(topic) {
    const title = window.prompt("Edit topic name", topic.title);
    if (title === null) return;
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setToast("A topic name is required.");
      return;
    }
    const referenceText = window.prompt("Edit Scripture references, separated by commas", topic.references.join(", "));
    if (referenceText === null) return;
    const references = referenceText.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
    if (!references.length) {
      setToast("Keep at least one Scripture reference.");
      return;
    }
    const description = window.prompt("Edit the topic description", topic.description || "My custom Bible study topic");
    if (description === null) return;
    setCustomTopics((current) => current.map((item) => item.id === topic.id ? {
      ...item,
      title: cleanTitle,
      description: description.trim() || "My custom Bible study topic",
      references,
    } : item));
    setToast("Study topic updated.");
  }

  function deleteCustomTopic(topic) {
    if (!window.confirm(`Delete the custom topic “${topic.title}”?`)) return;
    const deleteLinkedStudies = window.confirm("Also delete saved verse maps that use this topic’s Scripture references? Select Cancel to keep the saved studies.");
    setCustomTopics((current) => current.filter((item) => item.id !== topic.id));
    if (deleteLinkedStudies) {
      const references = new Set(topic.references.map((reference) => reference.toLowerCase()));
      setStudies((current) => current.filter((study) => !references.has(String(study.reference || "").toLowerCase())));
    }
    setToast(deleteLinkedStudies ? "Topic and linked verse maps deleted." : "Topic deleted. Saved study work was kept.");
  }

  function openJournalEntry(dateKey) {
    const verse = getVerseForDateKey(dateKey);
    setJournalDateKey(dateKey);
    setJournal({ ...emptyJournalEntry(verse), ...(journals[dateKey] || {}) });
    if (dateKey !== todayVerse.dateKey) setToast("Past journal entry opened.");
    setTab("journal");
  }

  return (
    <main className="appPageShell faithPage">
      <BrandHeader />
      <div className="pageWrap faithWrap">
        <section className="pageHeading moduleHeading faithHeading">
          <div>
            <p className="eyebrow">Faith HQ</p>
            <h1>Meet with God. Study His Word. <span className="scriptAccent">Live it daily.</span></h1>
            <p>Your daily Scripture, private journal, topic studies, and verse-mapping workspace live together in one peaceful place.</p>
          </div>
          <div className="faithSourcePill"><Icon name="book" size={18} />Daily text: WEBUS • Opens in YouVersion</div>
        </section>

        <nav className="faithTabs" aria-label="Faith HQ sections">
          {tabs.map(([id, label]) => <button key={id} type="button" className={tab === id ? "active" : ""} onClick={() => setTab(id)}>{label}</button>)}
        </nav>

        {tab === "today" && (
          <>
            <section className="dailyVerseHero">
              <div className="dailyVerseCopy">
                <p className="eyebrow">Today’s Scripture • {dateLabel(todayVerse.dateKey)}</p>
                <span className="verseTheme">{todayVerse.theme}</span>
                <blockquote>“{todayVerse.text}”</blockquote>
                <strong>{todayVerse.reference}</strong>
                <small>World English Bible, American English Edition (WEBUS)</small>
                <div className="faithActionRow">
                  <a className="button gold" href={youVersionUrl(todayVerse.reference)} target="_blank" rel="noreferrer"><Icon name="external" size={18} />Open in YouVersion</a>
                  <button type="button" className="button" onClick={() => { setJournalDateKey(todayVerse.dateKey); setJournal({ ...emptyJournalEntry(todayVerse), ...(journals[todayVerse.dateKey] || {}) }); setTab("journal"); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Icon name="edit" size={18} />Journal this verse</button>
                  <button type="button" className="iconTextButton" onClick={copyVerse}><Icon name="copy" size={18} />Copy</button>
                  <button type="button" className="iconTextButton" onClick={shareVerse}><Icon name="send" size={18} />Share</button>
                  <button type="button" className={`iconTextButton ${isFavorite ? "favorite" : ""}`} onClick={() => toggleFavorite()}><Icon name="heart" size={18} />{isFavorite ? "Saved" : "Save"}</button>
                </div>
              </div>
              <aside className="dailyFaithPrompt">
                <Icon name="sparkles" size={30} />
                <p className="eyebrow">Pause before you plan</p>
                <h2>What is God inviting you to notice today?</h2>
                <p>Read the passage in context, pray for wisdom, and write what stands out before moving to application.</p>
                <button type="button" onClick={() => { setJournalDateKey(todayVerse.dateKey); setJournal({ ...emptyJournalEntry(todayVerse), ...(journals[todayVerse.dateKey] || {}) }); setTab("journal"); }}>Begin today’s journal <Icon name="arrow" size={16} /></button>
              </aside>
            </section>

            <section className="faithFeatureGrid">
              <button type="button" className="faithFeatureCard" onClick={() => { setJournalDateKey(todayVerse.dateKey); setJournal({ ...emptyJournalEntry(todayVerse), ...(journals[todayVerse.dateKey] || {}) }); setTab("journal"); }}><Icon name="edit" size={28} /><strong>Daily Bible Journal</strong><span>Reflect, pray, apply, and save automatically.</span></button>
              <button type="button" className="faithFeatureCard" onClick={() => setTab("topics")}><Icon name="folder" size={28} /><strong>Study by Topic</strong><span>Parenting, marriage, peace, purpose, and more.</span></button>
              <button type="button" className="faithFeatureCard" onClick={() => startMapping(todayVerse.reference)}><Icon name="map" size={28} /><strong>Verse Mapping</strong><span>Keywords, context, cross-references, and application.</span></button>
            </section>
          </>
        )}

        {tab === "journal" && (
          <section className="journalWorkspace">
            <header className="moduleCardHeader">
              <div><p className="eyebrow">Daily Bible Journal • {dateLabel(journalDateKey)}</p><h2>{journalVerse.reference}</h2><p className="journalVersePreview">“{journalVerse.text}”</p></div>
              <div className="journalHeaderActions"><span className="saveStatus">{saved ? "Saved" : "Autosaves on this device"}</span><a className="button" href={youVersionUrl(journalVerse.reference)} target="_blank" rel="noreferrer">Open in YouVersion <Icon name="external" size={16} /></a></div>
            </header>

            <div className="journalPromptGrid">
              <label><span>What stands out to me?</span><textarea value={journal.standout} onChange={(event) => updateJournal("standout", event.target.value)} placeholder="A word, phrase, promise, warning, or question…" /></label>
              <label><span>What does this teach me about God?</span><textarea value={journal.teachesAboutGod} onChange={(event) => updateJournal("teachesAboutGod", event.target.value)} placeholder="His character, ways, promises, or priorities…" /></label>
              <label><span>What does this reveal about my heart or life?</span><textarea value={journal.revealsAboutMe} onChange={(event) => updateJournal("revealsAboutMe", event.target.value)} placeholder="Where I need comfort, correction, faith, or surrender…" /></label>
              <label><span>How can I apply this today?</span><textarea value={journal.application} onChange={(event) => updateJournal("application", event.target.value)} placeholder="One clear, peaceful step of obedience…" /></label>
              <label><span>Prayer</span><textarea value={journal.prayer} onChange={(event) => updateJournal("prayer", event.target.value)} placeholder="Talk honestly with God…" /></label>
              <label><span>Gratitude</span><textarea value={journal.gratitude} onChange={(event) => updateJournal("gratitude", event.target.value)} placeholder="What are you thanking God for today?" /></label>
              <label className="full"><span>Study notes</span><textarea value={journal.notes} onChange={(event) => updateJournal("notes", event.target.value)} placeholder="Context, cross-references, sermon notes, questions, or observations…" /></label>
              <label className="full"><span>Tags</span><input value={journal.tags} onChange={(event) => updateJournal("tags", event.target.value)} placeholder="peace, parenting, faith, identity" /></label>
            </div>

            <footer className="journalFooter">
              <p><Icon name="lock" size={17} />Stored privately on this device until account sync is added.</p>
              <div><button type="button" className="button" onClick={() => startMapping(journalVerse.reference)}>Study this verse deeper</button>{journalDateKey === todayVerse.dateKey && <button type="button" className="button gold" onClick={markBibleRoutineComplete}><Icon name="check" size={18} />Mark Bible study complete</button>}</div>
            </footer>
          </section>
        )}

        {tab === "topics" && (
          <>
            <section className="moduleCard topicSearchCard">
              <div><p className="eyebrow">Guided Study</p><h2>Find Scripture for the season you are in.</h2></div>
              <label className="faithSearch"><Icon name="search" size={20} /><input value={topicQuery} onChange={(event) => setTopicQuery(event.target.value)} placeholder="Search parenting, marriage, peace, identity…" /></label>
            </section>

            <div className="topicGrid">
              {filteredTopics.map((topic) => (
                <article className="topicCard" key={topic.id || topic.title}>
                  <div className="topicCardHeader">
                    <div><p className="eyebrow">{topic.custom ? "My Topic" : "Bible Study Topic"}</p><h2>{topic.title}</h2></div>
                    {topic.custom ? (
                      <div className="topicCardActions">
                        <button type="button" onClick={() => editCustomTopic(topic)} aria-label={`Edit ${topic.title}`}><Icon name="edit" size={17} /></button>
                        <button type="button" className="danger" onClick={() => deleteCustomTopic(topic)} aria-label={`Delete ${topic.title}`}><Icon name="trash" size={17} /></button>
                      </div>
                    ) : <Icon name="book" size={25} />}
                  </div>
                  <p>{topic.description}</p>
                  <div className="referenceChips">{topic.references.map((reference) => <button type="button" key={reference} onClick={() => startMapping(reference)}>{reference}</button>)}</div>
                </article>
              ))}
            </div>

            <form className="moduleCard customTopicForm" onSubmit={addCustomTopic}>
              <div><p className="eyebrow">Create your own</p><h2>Build a personal study topic</h2><p>Add references separated by commas or new lines.</p></div>
              <label><span>Topic name</span><input value={newTopic.title} onChange={(event) => setNewTopic({ ...newTopic, title: event.target.value })} placeholder="Example: Godly Motherhood" /></label>
              <label><span>Scripture references</span><textarea value={newTopic.references} onChange={(event) => setNewTopic({ ...newTopic, references: event.target.value })} placeholder="Proverbs 31:25, Deuteronomy 6:7, Psalm 127:3" /></label>
              <button type="submit" className="button gold">Add study topic</button>
            </form>
          </>
        )}

        {tab === "mapping" && (
          <section className="mappingWorkspace">
            <header className="mappingHeader">
              <div><p className="eyebrow">Deep Bible Study</p><h2>Verse Mapping Workspace</h2><p>Inspired by a paper verse map: Scripture in the center, keywords around it, then context, interpretation, application, and prayer.</p></div>
              <div className="mappingHeaderActions"><a className="button" href={youVersionUrl(mapping.reference)} target="_blank" rel="noreferrer">Open in YouVersion <Icon name="external" size={16} /></a><button type="button" className="button gold" onClick={saveStudy}>Save study</button></div>
            </header>

            <div className="mappingReferenceRow">
              <label><span>Passage</span><input value={mapping.reference} onChange={(event) => setMapping({ ...mapping, reference: event.target.value })} placeholder="John 14:6" /></label>
              <button type="button" className="button" onClick={() => setMapping(emptyMapping(mapping.reference))}>Start a clean map</button>
            </div>

            <div className="verseMapCanvas">
              <div className="verseMapCenter">
                <span>{mapping.reference || "Choose a passage"}</span>
                <textarea value={mapping.verseText} onChange={(event) => setMapping({ ...mapping, verseText: event.target.value })} placeholder="Write or paste the verse here. Use your preferred translation and keep the translation name in your notes." />
              </div>
              <div className="keywordMapGrid">
                {mapping.keywords.map((keyword, index) => (
                  <article className="keywordMapCard" key={keyword.id}>
                    <span className="keywordNumber">{index + 1}</span>
                    <input value={keyword.word} onChange={(event) => updateKeyword(keyword.id, "word", event.target.value)} placeholder="Keyword" />
                    <textarea value={keyword.definition} onChange={(event) => updateKeyword(keyword.id, "definition", event.target.value)} placeholder="Definition, observation, or connection to the verse…" />
                    <button type="button" onClick={() => removeKeyword(keyword.id)} aria-label="Remove keyword"><Icon name="trash" size={16} /></button>
                  </article>
                ))}
                <button type="button" className="addKeywordCard" onClick={addKeyword}><Icon name="plus" size={22} />Add keyword</button>
              </div>
            </div>

            <div className="mappingNotesGrid">
              <label><span>Passage context</span><textarea value={mapping.context} onChange={(event) => setMapping({ ...mapping, context: event.target.value })} placeholder="Who wrote it? To whom? What is happening before and after?" /></label>
              <label><span>Translation comparison</span><textarea value={mapping.translationNotes} onChange={(event) => setMapping({ ...mapping, translationNotes: event.target.value })} placeholder="Compare 2–3 translations and note meaningful differences." /></label>
              <label><span>Cross-references</span><textarea value={mapping.crossReferences} onChange={(event) => setMapping({ ...mapping, crossReferences: event.target.value })} placeholder="Other passages that clarify or reinforce this truth…" /></label>
              <label><span>Greek / Hebrew / key terms</span><textarea value={mapping.originalLanguage} onChange={(event) => setMapping({ ...mapping, originalLanguage: event.target.value })} placeholder="Record carefully sourced original-language notes here." /></label>
              <label><span>Interpretation</span><textarea value={mapping.interpretation} onChange={(event) => setMapping({ ...mapping, interpretation: event.target.value })} placeholder="What does the passage mean in its context?" /></label>
              <label><span>Application</span><textarea value={mapping.application} onChange={(event) => setMapping({ ...mapping, application: event.target.value })} placeholder="How should this truth shape belief, attitude, or action?" /></label>
              <label className="full"><span>Prayer</span><textarea value={mapping.prayer} onChange={(event) => setMapping({ ...mapping, prayer: event.target.value })} placeholder="Respond to God in prayer…" /></label>
            </div>

            <div className="studyGuardrail">
              <Icon name="heart" size={22} />
              <p><strong>Study with humility.</strong> Grace AI can help organize context, definitions, and questions, but it does not speak for God or replace Scripture, prayer, wise pastoral guidance, or the Holy Spirit’s work.</p>
              <Link href="/grace-ai" onClick={askGraceAI}>Ask Grace AI for study help <Icon name="arrow" size={16} /></Link>
            </div>
          </section>
        )}

        {tab === "history" && (
          <div className="historyGrid">
            <section className="moduleCard">
              <div className="moduleCardHeader"><div><p className="eyebrow">Verse History</p><h2>Recent daily Scriptures</h2></div><span className="countPill">Last 14 days</span></div>
              <div className="historyList">{recentVerses.map((verse) => <article key={verse.dateKey}><div><strong>{verse.reference}</strong><span>{dateLabel(verse.dateKey)} • {verse.theme}</span></div><div><button type="button" onClick={() => toggleFavorite(verse.reference)} aria-label={`Save ${verse.reference}`}><Icon name="heart" size={18} /></button><a href={youVersionUrl(verse.reference)} target="_blank" rel="noreferrer"><Icon name="external" size={17} /></a></div></article>)}</div>
            </section>

            <section className="moduleCard">
              <div className="moduleCardHeader"><div><p className="eyebrow">Journal History</p><h2>Saved reflections</h2></div><span className="countPill">{journalEntries.length}</span></div>
              {journalEntries.length ? <div className="historyList">{journalEntries.map(([dateKey, entry]) => <button type="button" key={dateKey} onClick={() => openJournalEntry(dateKey)}><div><strong>{entry.reference || getVerseForDateKey(dateKey).reference}</strong><span>{dateLabel(dateKey)}{entry.completed ? " • Completed" : ""}</span></div><Icon name="arrow" size={17} /></button>)}</div> : <div className="emptyModuleState"><Icon name="edit" size={28} /><strong>No journal entries yet</strong><p>Your first reflection will appear here automatically.</p></div>}
            </section>

            <section className="moduleCard">
              <div className="moduleCardHeader"><div><p className="eyebrow">Saved Studies</p><h2>Verse maps</h2></div><span className="countPill">{studies.length}</span></div>
              {studies.length ? <div className="historyList">{studies.map((study) => <button type="button" key={study.id} onClick={() => { setMapping(study); setTab("mapping"); }}><div><strong>{study.reference}</strong><span>{study.updatedAt ? new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(study.updatedAt)) : "Saved study"}</span></div><Icon name="arrow" size={17} /></button>)}</div> : <div className="emptyModuleState"><Icon name="map" size={28} /><strong>No verse maps saved</strong><p>Choose a passage and begin mapping keywords.</p></div>}
            </section>

            <section className="moduleCard">
              <div className="moduleCardHeader"><div><p className="eyebrow">Saved Verses</p><h2>Favorites</h2></div><span className="countPill">{favorites.length}</span></div>
              {favorites.length ? <div className="historyList">{favorites.map((reference) => <article key={reference}><div><strong>{reference}</strong><span>{dailyVerses.find((verse) => verse.reference === reference)?.theme || "Saved Scripture"}</span></div><div><button type="button" onClick={() => toggleFavorite(reference)}><Icon name="trash" size={17} /></button><a href={youVersionUrl(reference)} target="_blank" rel="noreferrer"><Icon name="external" size={17} /></a></div></article>)}</div> : <div className="emptyModuleState"><Icon name="heart" size={28} /><strong>No saved verses yet</strong><p>Tap Save on a daily Scripture to keep it here.</p></div>}
            </section>
          </div>
        )}
      </div>
      <AppNav />
      {toast && <div className="faithToast" role="status">{toast}</div>}
    </main>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import '../features/ai-hub/ai-hub.css';
import { Layout } from '../features/ai-hub/components/Layout';
import { CommandSearchModal } from '../features/ai-hub/components/CommandSearchModal';
import { PromptBuilderModal } from '../features/ai-hub/components/PromptBuilderModal';
import { HomeToolsPage } from '../features/ai-hub/pages/HomeToolsPage';
import { PromptsPage } from '../features/ai-hub/pages/PromptsPage';
import { PlaybooksPage } from '../features/ai-hub/pages/PlaybooksPage';
import { PracticePage } from '../features/ai-hub/pages/PracticePage';
import { FocusPage } from '../features/ai-hub/pages/FocusPage';
import { GuidePage } from '../features/ai-hub/pages/GuidePage';
import {
  DEFAULT_OUTLINES,
  DEFAULT_PLAYBOOKS,
  DEFAULT_PROMPTS,
  DEFAULT_TOOLS,
  SAMPLE_DECKS,
} from '../features/ai-hub/data/defaultData';
import type {
  DataSourceState,
  PlaybookItem,
  PomodoroStats,
  PromptCategory,
  PromptItem,
  StudyDeck,
  SubjectOutline,
  TabId,
  ToolItem,
  UserPrompt,
} from '../features/ai-hub/types';
import { getActiveSheetId, saveSheetIdOverride } from '../features/ai-hub/config/sheet';
import { clearSheetCache, syncHubData } from '../features/ai-hub/utils/sheetSync';
import {
  exportStudentBackup,
  getTodayKey,
  readJson,
  STORAGE_KEYS,
  validateStudentBackup,
  writeJson,
} from '../features/ai-hub/utils/storage';

const VALID_TABS: TabId[] = ['tools', 'prompts', 'playbooks', 'practice', 'focus', 'guide'];

function readTabFromHash(): TabId {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as TabId;
  return VALID_TABS.includes(hash) ? hash : 'tools';
}

export const AiStudyHubPage: React.FC = () => {
  const { surface, setSurface } = useTheme();
  const [activeTab, setActiveTab] = useState<TabId>(readTabFromHash);

  // Synced content (Tools, Prompts, Playbooks)
  const [tools, setTools] = useState<ToolItem[]>(DEFAULT_TOOLS);
  const [prompts, setPrompts] = useState<PromptItem[]>(DEFAULT_PROMPTS);
  const [playbooks, setPlaybooks] = useState<PlaybookItem[]>(DEFAULT_PLAYBOOKS);
  const [dataSource, setDataSource] = useState<DataSourceState>({
    source: 'default',
    sheetId: getActiveSheetId(),
    lastSyncedAt: null,
    isLoading: false,
    tabStatus: { tools: 'default', prompts: 'default', playbooks: 'default' },
  });

  // Student personal state (persisted in localStorage)
  const [pinnedPromptIds, setPinnedPromptIds] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.PINNED_PROMPTS, [])
  );
  const [userPrompts, setUserPrompts] = useState<UserPrompt[]>(() =>
    readJson<UserPrompt[]>(STORAGE_KEYS.USER_PROMPTS, [])
  );
  const [playbookProgress, setPlaybookProgress] = useState<Record<string, number[]>>(() =>
    readJson<Record<string, number[]>>(STORAGE_KEYS.PLAYBOOK_PROGRESS, {})
  );
  const [studyDecks, setStudyDecks] = useState<StudyDeck[]>(() =>
    readJson<StudyDeck[]>(STORAGE_KEYS.STUDY_DECKS, SAMPLE_DECKS)
  );
  const [outlines, setOutlines] = useState<SubjectOutline[]>(() =>
    readJson<SubjectOutline[]>(STORAGE_KEYS.OUTLINES, DEFAULT_OUTLINES)
  );
  const [pomodoroStats, setPomodoroStats] = useState<PomodoroStats>(() => {
    const saved = readJson<PomodoroStats>(STORAGE_KEYS.POMODORO_STATS, {
      date: getTodayKey(),
      completedSessions: 0,
      totalMinutes: 0,
    });
    return saved.date === getTodayKey()
      ? saved
      : { date: getTodayKey(), completedSessions: 0, totalMinutes: 0 };
  });
  const [factCheckDone, setFactCheckDone] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.FACT_CHECK_DONE, [])
  );

  // Modals & Cross-tab navigation intents
  const [searchOpen, setSearchOpen] = useState(false);
  const [activePrompt, setActivePrompt] = useState<PromptItem | null>(null);
  const [promptFilterIntent, setPromptFilterIntent] = useState<{
    toolId?: string;
    category?: PromptCategory;
  } | null>(null);
  const [playbookIntent, setPlaybookIntent] = useState<string | null>(null);
  const [deckIntent, setDeckIntent] = useState<string | null>(null);

  // Update page title while mounted on /ai
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'AI Study Hub · CocoCode';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Persist student state
  useEffect(() => writeJson(STORAGE_KEYS.PINNED_PROMPTS, pinnedPromptIds), [pinnedPromptIds]);
  useEffect(() => writeJson(STORAGE_KEYS.USER_PROMPTS, userPrompts), [userPrompts]);
  useEffect(() => writeJson(STORAGE_KEYS.PLAYBOOK_PROGRESS, playbookProgress), [playbookProgress]);
  useEffect(() => writeJson(STORAGE_KEYS.STUDY_DECKS, studyDecks), [studyDecks]);
  useEffect(() => writeJson(STORAGE_KEYS.OUTLINES, outlines), [outlines]);
  useEffect(() => writeJson(STORAGE_KEYS.POMODORO_STATS, pomodoroStats), [pomodoroStats]);
  useEffect(() => writeJson(STORAGE_KEYS.FACT_CHECK_DONE, factCheckDone), [factCheckDone]);

  // Hash routing sync for AI Hub's 6 internal tabs (never conflicts with React Router /ai)
  const selectTab = useCallback((tab: TabId) => {
    setActiveTab(tab);
    window.history.replaceState(null, '', `${window.location.pathname}#${tab}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Initial Google Sheets sync (falls back cleanly to built-in defaults)
  const runSync = useCallback(async (forceRefresh = false, overrideSheetId?: string) => {
    setDataSource((prev) => ({ ...prev, isLoading: true, error: undefined }));
    const result = await syncHubData({ forceRefresh, sheetId: overrideSheetId });
    setTools(result.tools);
    setPrompts(result.prompts);
    setPlaybooks(result.playbooks);
    setDataSource(result.state);
  }, []);

  useEffect(() => {
    void runSync(false);
  }, [runSync]);

  const handleSaveSheetId = useCallback(
    async (rawInput: string) => {
      const newId = saveSheetIdOverride(rawInput);
      clearSheetCache();
      await runSync(true, newId);
    },
    [runSync]
  );

  const allPrompts = useMemo(() => [...userPrompts, ...prompts], [userPrompts, prompts]);
  const pinnedPrompts = useMemo(
    () => allPrompts.filter((p) => pinnedPromptIds.includes(p.id)),
    [allPrompts, pinnedPromptIds]
  );
  const activePromptTool = useMemo(
    () => (activePrompt ? tools.find((t) => t.id === activePrompt.tool_id) : undefined),
    [activePrompt, tools]
  );

  const handleTogglePin = useCallback((promptId: string) => {
    setPinnedPromptIds((prev) =>
      prev.includes(promptId) ? prev.filter((id) => id !== promptId) : [promptId, ...prev]
    );
  }, []);

  const handleSaveUserPrompt = useCallback(
    (payload: Omit<UserPrompt, 'id' | 'isCustom' | 'updatedAt'> & { id?: string }) => {
      const now = new Date().toISOString();
      if (payload.id) {
        setUserPrompts((prev) =>
          prev.map((p) =>
            p.id === payload.id
              ? { ...p, ...payload, id: payload.id!, isCustom: true, updatedAt: now }
              : p
          )
        );
      } else {
        const created: UserPrompt = {
          ...payload,
          id: `custom-${Date.now().toString(36)}`,
          isCustom: true,
          updatedAt: now,
        };
        setUserPrompts((prev) => [created, ...prev]);
      }
    },
    []
  );

  const handleDeleteUserPrompt = useCallback((id: string) => {
    setUserPrompts((prev) => prev.filter((p) => p.id !== id));
    setPinnedPromptIds((prev) => prev.filter((pid) => pid !== id));
  }, []);

  const handleDuplicateToPersonal = useCallback((prompt: PromptItem, template: string) => {
    const copy: UserPrompt = {
      ...prompt,
      id: `custom-${Date.now().toString(36)}`,
      title: `${prompt.title} (Bản sao)`,
      template,
      featured: false,
      isCustom: true,
      updatedAt: new Date().toISOString(),
    };
    setUserPrompts((prev) => [copy, ...prev]);
  }, []);

  const handleTogglePlaybookStep = useCallback((playbookId: string, stepIndex: number) => {
    setPlaybookProgress((prev) => {
      const curr = prev[playbookId] || [];
      const next = curr.includes(stepIndex)
        ? curr.filter((i) => i !== stepIndex)
        : [...curr, stepIndex];
      return { ...prev, [playbookId]: next };
    });
  }, []);

  const handleResetPlaybook = useCallback((playbookId: string) => {
    setPlaybookProgress((prev) => ({ ...prev, [playbookId]: [] }));
  }, []);

  const handleSaveDeck = useCallback((deck: StudyDeck) => {
    setStudyDecks((prev) => [deck, ...prev]);
  }, []);

  const handleDeleteDeck = useCallback((id: string) => {
    setStudyDecks((prev) => prev.filter((d) => d.id !== id));
  }, []);

  const handleCompletePomodoro = useCallback((minutes: number) => {
    const today = getTodayKey();
    setPomodoroStats((prev) => {
      if (prev.date !== today) {
        return { date: today, completedSessions: 1, totalMinutes: minutes };
      }
      return {
        date: today,
        completedSessions: prev.completedSessions + 1,
        totalMinutes: prev.totalMinutes + minutes,
      };
    });
  }, []);

  const handleToggleFactCheck = useCallback((id: string) => {
    setFactCheckDone((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleExportBackup = useCallback(() => {
    exportStudentBackup({
      pinnedPromptIds,
      userPrompts,
      playbookProgress,
      studyDecks,
      outlines,
      pomodoroStats,
      factCheckDone,
    });
  }, [
    pinnedPromptIds,
    userPrompts,
    playbookProgress,
    studyDecks,
    outlines,
    pomodoroStats,
    factCheckDone,
  ]);

  const handleImportBackup = useCallback(async (file: File) => {
    try {
      const text = await file.text();
      const parsed = validateStudentBackup(JSON.parse(text));
      if (!parsed) {
        return { ok: false, message: 'File JSON không đúng định dạng sao lưu của AI Study Hub.' };
      }
      setPinnedPromptIds(parsed.pinnedPromptIds);
      setUserPrompts(parsed.userPrompts);
      setPlaybookProgress(parsed.playbookProgress);
      if (parsed.studyDecks.length > 0) setStudyDecks(parsed.studyDecks);
      if (parsed.outlines.length > 0) setOutlines(parsed.outlines);
      setPomodoroStats(parsed.pomodoroStats);
      setFactCheckDone(parsed.factCheckDone);
      return { ok: true, message: 'Khôi phục dữ liệu học tập thành công!' };
    } catch {
      return { ok: false, message: 'Không thể đọc file JSON. Vui lòng kiểm tra lại file.' };
    }
  }, []);

  const clearPromptFilterIntent = useCallback(() => setPromptFilterIntent(null), []);
  const clearPlaybookIntent = useCallback(() => setPlaybookIntent(null), []);
  const clearDeckIntent = useCallback(() => setDeckIntent(null), []);

  return (
    <div className="ai-hub-root">
      <Layout
        activeTab={activeTab}
        onSelectTab={selectTab}
        surface={surface}
        onChangeSurface={setSurface}
        onOpenSearch={() => setSearchOpen(true)}
        dataSource={dataSource}
        onRefreshData={(sheetId) => runSync(true, sheetId)}
        onSaveSheetId={handleSaveSheetId}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        pinnedCount={pinnedPromptIds.length}
      >
        {activeTab === 'tools' && (
          <HomeToolsPage
            tools={tools}
            prompts={allPrompts}
            playbooks={playbooks}
            pinnedPrompts={pinnedPrompts}
            decks={studyDecks}
            onOpenSearch={() => setSearchOpen(true)}
            onJumpToPrompts={(filter) => {
              setPromptFilterIntent(filter);
              selectTab('prompts');
            }}
            onOpenPrompt={(p) => setActivePrompt(p)}
            onSelectTab={selectTab}
            onOpenDeck={(deckId) => {
              setDeckIntent(deckId);
              selectTab('practice');
            }}
          />
        )}

        {activeTab === 'prompts' && (
          <PromptsPage
            tools={tools}
            prompts={prompts}
            userPrompts={userPrompts}
            pinnedIds={pinnedPromptIds}
            initialFilter={promptFilterIntent}
            onClearInitialFilter={clearPromptFilterIntent}
            onOpenPrompt={(p) => setActivePrompt(p)}
            onTogglePin={handleTogglePin}
            onSaveUserPrompt={handleSaveUserPrompt}
            onDeleteUserPrompt={handleDeleteUserPrompt}
          />
        )}

        {activeTab === 'playbooks' && (
          <PlaybooksPage
            playbooks={playbooks}
            tools={tools}
            prompts={allPrompts}
            progress={playbookProgress}
            initialPlaybookId={playbookIntent}
            onClearInitialPlaybook={clearPlaybookIntent}
            onToggleStep={handleTogglePlaybookStep}
            onResetPlaybook={handleResetPlaybook}
            onOpenPrompt={(p) => setActivePrompt(p)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticePage
            decks={studyDecks}
            initialDeckId={deckIntent}
            onClearInitialDeck={clearDeckIntent}
            onSaveDeck={handleSaveDeck}
            onDeleteDeck={handleDeleteDeck}
          />
        )}

        {activeTab === 'focus' && (
          <FocusPage
            outlines={outlines}
            onSaveOutlines={setOutlines}
            pomodoroStats={pomodoroStats}
            onCompleteSession={handleCompletePomodoro}
            pinnedPrompts={pinnedPrompts}
            onOpenPrompt={(p) => setActivePrompt(p)}
          />
        )}

        {activeTab === 'guide' && (
          <GuidePage factCheckDone={factCheckDone} onToggleFactCheck={handleToggleFactCheck} />
        )}

        <CommandSearchModal
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          tools={tools}
          prompts={allPrompts}
          playbooks={playbooks}
          onSelectTool={(t) => {
            setPromptFilterIntent({ toolId: t.id });
            selectTab('prompts');
          }}
          onSelectPrompt={(p) => setActivePrompt(p)}
          onSelectPlaybook={(pb) => {
            setPlaybookIntent(pb.id);
            selectTab('playbooks');
          }}
        />

        <PromptBuilderModal
          prompt={activePrompt}
          tool={activePromptTool}
          isPinned={activePrompt ? pinnedPromptIds.includes(activePrompt.id) : false}
          onClose={() => setActivePrompt(null)}
          onTogglePin={handleTogglePin}
          onDuplicateToPersonal={handleDuplicateToPersonal}
        />
      </Layout>
    </div>
  );
};

export default AiStudyHubPage;

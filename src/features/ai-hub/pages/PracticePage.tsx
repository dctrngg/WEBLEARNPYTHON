import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  HelpCircle,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { FlashcardItem, QuizQuestion, StudyDeck } from '../types';
import {
  generatePracticeMetaPrompt,
  parseFlashcardInput,
  parseQuizInput,
} from '../utils/practiceParser';
import { copyToClipboard } from '../utils/clipboard';
import { THPT_SUBJECTS } from '../utils/promptVars';
import { formatIndex } from '../utils/uiMeta';

interface PracticePageProps {
  decks: StudyDeck[];
  initialDeckId?: string | null;
  onClearInitialDeck: () => void;
  onSaveDeck: (deck: StudyDeck) => void;
  onDeleteDeck: (id: string) => void;
}

type ViewMode = 'list' | 'create' | 'run-flashcard' | 'run-quiz';

export const PracticePage: React.FC<PracticePageProps> = ({
  decks,
  initialDeckId,
  onClearInitialDeck,
  onSaveDeck,
  onDeleteDeck,
}) => {
  const [view, setView] = useState<ViewMode>('list');
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);

  // Create form state
  const [cMode, setCMode] = useState<'quiz' | 'flashcard'>('quiz');
  const [cSubject, setCSubject] = useState<string>('Tin học');
  const [cTopic, setCTopic] = useState('');
  const [cCount, setCCount] = useState(8);
  const [cTitle, setCTitle] = useState('');
  const [cRawInput, setCRawInput] = useState('');
  const [copiedMeta, setCopiedMeta] = useState(false);

  // Flashcard runner state
  const [fcOrder, setFcOrder] = useState<FlashcardItem[]>([]);
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const [fcKnown, setFcKnown] = useState<Record<string, boolean>>({});
  const [fcFilterReview, setFcFilterReview] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const didSwipe = useRef<boolean>(false);

  // Quiz runner state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D'>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizInstantFeedback, setQuizInstantFeedback] = useState(true);

  const activeDeck = useMemo(() => decks.find((d) => d.id === activeDeckId) || null, [decks, activeDeckId]);

  const startDeck = (deck: StudyDeck) => {
    setActiveDeckId(deck.id);
    if (deck.mode === 'flashcard') {
      setFcOrder(deck.flashcards || []);
      setFcIndex(0);
      setFcFlipped(false);
      setFcKnown({});
      setFcFilterReview(false);
      setView('run-flashcard');
    } else {
      setQuizQuestions(deck.questions || []);
      setQuizAnswers({});
      setQuizSubmitted(false);
      setView('run-quiz');
    }
  };

  useEffect(() => {
    if (initialDeckId) {
      const target = decks.find((d) => d.id === initialDeckId);
      if (target) startDeck(target);
      onClearInitialDeck();
    }
  }, [initialDeckId, decks, onClearInitialDeck]);

  const visibleFlashcards = useMemo(() => {
    if (!fcFilterReview) return fcOrder;
    return fcOrder.filter((c) => !fcKnown[c.id]);
  }, [fcOrder, fcFilterReview, fcKnown]);

  useEffect(() => {
    if (view !== 'run-flashcard') return;
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName || '')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFcFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        setFcFlipped(false);
        setFcIndex((i) => (visibleFlashcards.length ? (i + 1) % visibleFlashcards.length : 0));
      } else if (e.key === 'ArrowLeft') {
        setFcFlipped(false);
        setFcIndex((i) =>
          visibleFlashcards.length ? (i - 1 + visibleFlashcards.length) % visibleFlashcards.length : 0
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, visibleFlashcards.length]);

  const metaPrompt = useMemo(
    () => generatePracticeMetaPrompt(cMode, cSubject, cTopic, cCount),
    [cMode, cSubject, cTopic, cCount]
  );

  const parsePreview = useMemo(() => {
    if (!cRawInput.trim()) return null;
    return cMode === 'quiz' ? parseQuizInput(cRawInput) : parseFlashcardInput(cRawInput);
  }, [cMode, cRawInput]);

  const handleCopyMeta = async () => {
    await copyToClipboard(metaPrompt);
    setCopiedMeta(true);
    window.setTimeout(() => setCopiedMeta(false), 2000);
  };

  const handleSaveAndStart = () => {
    if (!parsePreview || parsePreview.items.length === 0) return;
    const title =
      cTitle.trim() ||
      `${cSubject} — ${cTopic.trim() || (cMode === 'quiz' ? 'Đề trắc nghiệm AI' : 'Flashcard AI')}`;

    const newDeck: StudyDeck =
      cMode === 'quiz'
        ? {
            id: `deck-${Date.now().toString(36)}`,
            title,
            subject: cSubject,
            mode: 'quiz',
            createdAt: new Date().toISOString(),
            questions: parsePreview.items as QuizQuestion[],
          }
        : {
            id: `deck-${Date.now().toString(36)}`,
            title,
            subject: cSubject,
            mode: 'flashcard',
            createdAt: new Date().toISOString(),
            flashcards: parsePreview.items as FlashcardItem[],
          };

    onSaveDeck(newDeck);
    setCRawInput('');
    setCTitle('');
    setCTopic('');
    startDeck(newDeck);
  };

  const handleCardTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    didSwipe.current = false;
  };

  const handleCardTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || visibleFlashcards.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) {
      didSwipe.current = true;
      setFcFlipped(false);
      if (dx < 0) {
        setFcIndex((i) => (i + 1) % visibleFlashcards.length);
      } else {
        setFcIndex((i) => (i - 1 + visibleFlashcards.length) % visibleFlashcards.length);
      }
    }
  };

  const handleCardClick = () => {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    setFcFlipped((f) => !f);
  };

  // === VIEW: CREATE FROM AI ===
  if (view === 'create') {
    return (
      <div className="space-y-4 sm:space-y-6 max-w-4xl mx-auto">
        <button type="button" onClick={() => setView('list')} className="btn btn--outline">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại danh sách</span>
        </button>

        <div className="pb-3.5 sm:pb-4 space-y-1" style={{ borderBottom: '1px solid var(--ink)' }}>
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>04.A / CHUYỂN KẾT QUẢ AI → BỘ TỰ LUYỆN</span>
          </div>
          <h1 className="font-display font-bold text-xl sm:text-3xl tracking-[-0.025em]" style={{ color: 'var(--ink)' }}>
            Tạo Flashcard hoặc Trắc nghiệm từ AI
          </h1>
          <p className="text-[13px] sm:text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
            Lấy prompt chuẩn gửi sang NotebookLM / Gemini / ChatGPT rồi dán kết quả về để luyện ngay.
          </p>
        </div>

        {/* Step 01 */}
        <div className="swiss-frame--ink p-4 sm:p-6 space-y-4">
          <span className="hidden sm:block crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
          <span className="hidden sm:block crosshair crosshair--tr" aria-hidden="true" />

          <div className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--accent)' }}>
            BƯỚC 01 / LẤY PROMPT CHUẨN ĐỂ GỬI CHO AI
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="col-span-2 sm:col-span-1 flex" style={{ border: '1px solid var(--rule-strong)' }}>
              <button
                type="button"
                onClick={() => setCMode('quiz')}
                className="flex-1 min-h-[42px] sm:min-h-0 py-2 mono text-[10.5px] font-semibold uppercase cursor-pointer"
                style={{
                  background: cMode === 'quiz' ? 'var(--ink)' : 'var(--surface-base)',
                  color: cMode === 'quiz' ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                }}
              >
                Quiz
              </button>
              <button
                type="button"
                onClick={() => setCMode('flashcard')}
                className="flex-1 min-h-[42px] sm:min-h-0 py-2 mono text-[10.5px] font-semibold uppercase cursor-pointer"
                style={{
                  borderLeft: '1px solid var(--rule-strong)',
                  background: cMode === 'flashcard' ? 'var(--ink)' : 'var(--surface-base)',
                  color: cMode === 'flashcard' ? 'var(--ink-inverse)' : 'var(--ink-soft)',
                }}
              >
                Card
              </button>
            </div>

            <select value={cSubject} onChange={(e) => setCSubject(e.target.value)} className="swiss-input">
              {THPT_SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={3}
              max={30}
              value={cCount}
              onChange={(e) => setCCount(Number(e.target.value) || 8)}
              className="swiss-input mono"
              title="Số lượng câu/thẻ"
            />

            <input
              type="text"
              value={cTopic}
              onChange={(e) => setCTopic(e.target.value)}
              placeholder="Chủ đề (VD: Hàm số bậc hai)"
              className="swiss-input col-span-2 sm:col-span-1"
            />
          </div>

          {/* Dedicated non-overlapping header strip above prompt preview */}
          <div style={{ background: 'var(--surface-base)', border: '1px solid var(--rule-strong)' }}>
            <div
              className="px-3.5 py-2 flex items-center justify-between gap-2"
              style={{ borderBottom: '1px solid var(--rule)', background: 'var(--surface-alt)' }}
            >
              <span className="mono text-[10px] font-bold uppercase tracking-[0.06em]" style={{ color: 'var(--ink-muted)' }}>
                MẪU PROMPT XUẤT {cMode === 'quiz' ? 'TRẮC NGHIỆM' : 'FLASHCARD'}
              </span>
              <button type="button" onClick={handleCopyMeta} className="btn btn--primary !min-h-[36px] !py-1.5 !px-3">
                {copiedMeta ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedMeta ? 'Đã copy' : 'Copy'}</span>
              </button>
            </div>
            <pre
              className="p-3.5 sm:p-4 mono text-[11.5px] sm:text-[12px] whitespace-pre-wrap leading-relaxed overflow-x-auto"
              style={{ color: 'var(--ink-soft)' }}
            >
              {metaPrompt}
            </pre>
          </div>
        </div>

        {/* Step 02 */}
        <div className="swiss-frame--ink p-4 sm:p-6 space-y-4">
          <div className="mono text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--accent)' }}>
            BƯỚC 02 / DÁN KẾT QUẢ AI (VĂN BẢN HOẶC JSON)
          </div>

          <div className="space-y-1">
            <label className="mono text-[10.5px] font-bold uppercase" style={{ color: 'var(--ink)' }}>
              Tên bộ ôn tập (tùy chọn)
            </label>
            <input
              type="text"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              placeholder={`VD: Ôn giữa kỳ ${cSubject} — ${cTopic || 'Chương 1'}`}
              className="swiss-input"
            />
          </div>

          <textarea
            rows={8}
            value={cRawInput}
            onChange={(e) => setCRawInput(e.target.value)}
            placeholder={
              cMode === 'quiz'
                ? 'Câu 1: Thủ đô của Việt Nam là gì?\nA. TP.HCM\nB. Hà Nội\nC. Đà Nẵng\nD. Huế\nĐáp án: B\nGiải thích: Hà Nội là thủ đô nước CHXHCN Việt Nam.'
                : 'Hỏi: Công thức tính vận tốc đều?\nĐáp: v = s / t\nGợi ý: Quãng đường chia thời gian'
            }
            className="swiss-input mono text-[12px] leading-relaxed"
          />

          {parsePreview && (
            <div
              className="p-3.5 text-xs space-y-1.5"
              style={{
                border: `1px solid ${parsePreview.error ? 'var(--accent)' : '#137A58'}`,
                background: 'var(--surface-alt)',
                color: 'var(--ink)',
              }}
            >
              {parsePreview.error ? (
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                  <span>{parsePreview.error}</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 font-semibold mono text-[11px] uppercase">
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#137A58' }} />
                  <span>
                    NHẬN DIỆN THÀNH CÔNG {parsePreview.items.length}{' '}
                    {cMode === 'quiz' ? 'CÂU TRẮC NGHIỆM' : 'THẺ FLASHCARD'}
                  </span>
                </div>
              )}
              {parsePreview.warnings.map((w, i) => (
                <div key={i} className="pl-6" style={{ color: 'var(--accent)' }}>
                  • Lưu ý: {w}
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSaveAndStart}
              disabled={!parsePreview || parsePreview.items.length === 0}
              className="btn btn--primary w-full sm:w-auto"
            >
              <span>Lưu bộ đề &amp; bắt đầu luyện →</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // === VIEW: FLASHCARD RUNNER ===
  if (view === 'run-flashcard' && activeDeck) {
    const safeIdx = visibleFlashcards.length > 0 ? Math.min(fcIndex, visibleFlashcards.length - 1) : 0;
    const card = visibleFlashcards[safeIdx];
    const knownCount = fcOrder.filter((c) => fcKnown[c.id]).length;

    return (
      <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" onClick={() => setView('list')} className="btn btn--outline">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Bộ đề</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setFcOrder((prev) => [...prev].sort(() => Math.random() - 0.5));
                setFcIndex(0);
                setFcFlipped(false);
              }}
              className="btn btn--outline !px-3"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Xáo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setFcFilterReview((v) => !v);
                setFcIndex(0);
                setFcFlipped(false);
              }}
              className={fcFilterReview ? 'btn btn--accent !px-3' : 'btn btn--outline !px-3'}
            >
              {fcFilterReview ? 'Chưa thuộc' : 'Lọc chưa thuộc'}
            </button>
          </div>
        </div>

        <div className="space-y-2 pb-3" style={{ borderBottom: '1px solid var(--ink)' }}>
          <h2 className="font-display font-bold text-lg sm:text-2xl leading-snug" style={{ color: 'var(--ink)' }}>
            {activeDeck.title}
          </h2>
          <div className="flex flex-wrap items-center justify-between gap-2 mono text-[10px] sm:text-[10.5px] uppercase" style={{ color: 'var(--ink-muted)' }}>
            <span>
              ĐÃ THUỘC: <strong style={{ color: '#137A58' }}>{knownCount}</strong> / {fcOrder.length}
            </span>
            <span className="sm:hidden">CHẠM: LẬT · VUỐT ← → CHUYỂN</span>
            <span className="hidden sm:inline">SPACE: LẬT THẺ · ← →: CHUYỂN</span>
          </div>
          <div className="h-[3px] w-full" style={{ background: 'var(--rule)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${fcOrder.length ? (knownCount / fcOrder.length) * 100 : 0}%`,
                background: '#137A58',
              }}
            />
          </div>
        </div>

        {!card ? (
          <div className="swiss-frame--ink p-10 sm:p-12 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 mx-auto" style={{ color: '#137A58' }} />
            <div className="font-display font-bold text-xl" style={{ color: 'var(--ink)' }}>
              Bạn đã thuộc hết toàn bộ thẻ!
            </div>
            <button
              type="button"
              onClick={() => {
                setFcKnown({});
                setFcFilterReview(false);
                setFcIndex(0);
                setFcFlipped(false);
              }}
              className="btn btn--primary"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ôn lại từ đầu</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className="perspective-1000 w-full h-[300px] sm:h-80 cursor-pointer select-none"
              onClick={handleCardClick}
              onTouchStart={handleCardTouchStart}
              onTouchEnd={handleCardTouchEnd}
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                  fcFlipped ? 'rotate-y-180' : ''
                }`}
              >
                {/* Front */}
                <div
                  className="absolute inset-0 backface-hidden swiss-square-grid-bg p-5 sm:p-7 flex flex-col justify-between"
                  style={{
                    backgroundColor: 'var(--surface-elevated)',
                    border: '1px solid var(--ink)',
                  }}
                >
                  <span className="crosshair crosshair--tl crosshair--accent" aria-hidden="true" />
                  <span className="crosshair crosshair--tr" aria-hidden="true" />
                  <span className="crosshair crosshair--bl" aria-hidden="true" />
                  <span className="crosshair crosshair--br" aria-hidden="true" />

                  <div className="flex items-center justify-between mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.08em]">
                    <span className="font-bold" style={{ color: 'var(--accent)' }}>
                      CÂU HỎI
                    </span>
                    <span style={{ color: 'var(--ink-muted)' }}>
                      {String(safeIdx + 1).padStart(2, '0')} / {String(visibleFlashcards.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="text-center font-display text-lg sm:text-2xl font-bold leading-snug" style={{ color: 'var(--ink)' }}>
                    {card.front}
                  </div>

                  <div className="text-center mono text-[10.5px]" style={{ color: 'var(--ink-muted)' }}>
                    {card.hint ? (
                      <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                        <HelpCircle className="w-3.5 h-3.5 shrink-0" /> {card.hint}
                      </span>
                    ) : (
                      'CHẠM ĐỂ XEM ĐÁP ÁN'
                    )}
                  </div>
                </div>

                {/* Back */}
                <div
                  className="absolute inset-0 backface-hidden rotate-y-180 p-5 sm:p-7 flex flex-col justify-between"
                  style={{
                    background: 'var(--ink)',
                    color: 'var(--ink-inverse)',
                    border: '1px solid var(--ink)',
                  }}
                >
                  <div className="flex items-center justify-between mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.08em] opacity-75">
                    <span>ĐÁP ÁN</span>
                    <span>
                      {String(safeIdx + 1).padStart(2, '0')} / {String(visibleFlashcards.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div className="text-center text-[15px] sm:text-xl font-medium leading-relaxed">
                    {card.back}
                  </div>

                  <div className="text-center mono text-[10px] uppercase opacity-65">
                    CHẠM LẠI ĐỂ XEM CÂU HỎI
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile-optimized thumb controls */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFcFlipped(false);
                    setFcIndex((safeIdx - 1 + visibleFlashcards.length) % visibleFlashcards.length);
                  }}
                  className="btn btn--outline"
                  aria-label="Thẻ trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span className="sm:hidden">Trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFcFlipped(false);
                    setFcIndex((safeIdx + 1) % visibleFlashcards.length);
                  }}
                  className="btn btn--outline"
                  aria-label="Thẻ tiếp"
                >
                  <span className="sm:hidden">Tiếp</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFcKnown((prev) => ({ ...prev, [card.id]: false }));
                    setFcFlipped(false);
                    setFcIndex((safeIdx + 1) % visibleFlashcards.length);
                  }}
                  className="btn btn--outline !min-h-[48px]"
                >
                  Cần ôn lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFcKnown((prev) => ({ ...prev, [card.id]: true }));
                    setFcFlipped(false);
                    if (!fcFilterReview) {
                      setFcIndex((safeIdx + 1) % visibleFlashcards.length);
                    }
                  }}
                  className="btn !min-h-[48px]"
                  style={{ background: '#137A58', borderColor: '#137A58', color: '#FAF7F0' }}
                >
                  <Check className="w-4 h-4" />
                  <span>Đã thuộc</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // === VIEW: QUIZ RUNNER ===
  if (view === 'run-quiz' && activeDeck) {
    const answeredCount = quizQuestions.filter((q) => quizAnswers[q.id]).length;
    const correctCount = quizQuestions.filter((q) => quizAnswers[q.id] === q.answer).length;
    const wrongQuestions = quizQuestions.filter((q) => quizAnswers[q.id] && quizAnswers[q.id] !== q.answer);
    const score10 = quizQuestions.length ? ((correctCount / quizQuestions.length) * 10).toFixed(1) : '0.0';

    return (
      <div className="space-y-4 sm:space-y-6 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button type="button" onClick={() => setView('list')} className="btn btn--outline">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Bộ đề</span>
          </button>

          <label className="inline-flex items-center gap-2 mono text-[10.5px] uppercase cursor-pointer" style={{ color: 'var(--ink-soft)' }}>
            <input
              type="checkbox"
              checked={quizInstantFeedback}
              onChange={(e) => setQuizInstantFeedback(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]"
            />
            <span>Chấm ngay</span>
          </label>
        </div>

        {/* Sticky Progress Header on Mobile */}
        <div
          className="swiss-frame--ink p-4 sm:p-5 space-y-2.5 sticky top-[52px] lg:static z-20"
          style={{ background: 'var(--surface-elevated)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mono text-[10px] uppercase tracking-[0.08em]" style={{ color: 'var(--ink-muted)' }}>
                {activeDeck.subject} · {answeredCount}/{quizQuestions.length} CÂU
              </div>
              <h2 className="font-display font-bold text-base sm:text-xl leading-snug mt-0.5 truncate" style={{ color: 'var(--ink)' }}>
                {activeDeck.title}
              </h2>
            </div>

            {(quizSubmitted || (quizInstantFeedback && answeredCount === quizQuestions.length)) && (
              <div
                className="px-3 py-1.5 text-right shrink-0"
                style={{ border: '1px solid var(--ink)', background: 'var(--surface-alt)' }}
              >
                <div className="font-display text-xl sm:text-2xl font-bold leading-none" style={{ color: 'var(--accent)' }}>
                  {score10}
                </div>
                <div className="mono text-[9.5px] uppercase mt-0.5" style={{ color: 'var(--ink-soft)' }}>
                  {correctCount}/{quizQuestions.length}
                </div>
              </div>
            )}
          </div>

          <div className="h-[3px] w-full" style={{ background: 'var(--rule)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${quizQuestions.length ? (answeredCount / quizQuestions.length) * 100 : 0}%`,
                background: 'var(--ink)',
              }}
            />
          </div>
        </div>

        {/* Question Blocks */}
        <div className="swiss-grid">
          {quizQuestions.map((q, idx) => {
            const chosen = quizAnswers[q.id];
            const showResult = quizSubmitted || (quizInstantFeedback && Boolean(chosen));

            return (
              <div key={q.id} className="swiss-cell p-4 sm:p-5 space-y-3">
                <div className="font-display font-bold text-[14.5px] sm:text-[15px] leading-snug flex items-baseline gap-2" style={{ color: 'var(--ink)' }}>
                  <span className="mono text-[11px] shrink-0" style={{ color: 'var(--accent)' }}>
                    {formatIndex(idx)}
                  </span>
                  <span>{q.question}</span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt) => {
                    const isPicked = chosen === opt.key;
                    const isRight = q.answer === opt.key;
                    let borderColor = 'var(--rule-strong)';
                    let bg = 'var(--surface-base)';
                    let fg = 'var(--ink)';

                    if (showResult) {
                      if (isRight) {
                        borderColor = '#137A58';
                        bg = 'rgba(19, 122, 88, 0.1)';
                      } else if (isPicked && !isRight) {
                        borderColor = 'var(--accent)';
                        bg = 'var(--accent-soft)';
                      }
                    } else if (isPicked) {
                      borderColor = 'var(--ink)';
                      bg = 'var(--ink)';
                      fg = 'var(--ink-inverse)';
                    }

                    return (
                      <button
                        key={opt.key}
                        type="button"
                        disabled={quizSubmitted || (quizInstantFeedback && Boolean(chosen))}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                        className="w-full min-h-[48px] flex items-start gap-2.5 px-3.5 py-3 text-left text-[13.5px] cursor-pointer disabled:cursor-default"
                        style={{ border: `1px solid ${borderColor}`, background: bg, color: fg }}
                      >
                        <span className="mono font-bold text-[12px] shrink-0 pt-0.5">{opt.key}.</span>
                        <span className="flex-1">{opt.text}</span>
                        {showResult && isRight && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: '#137A58' }} />}
                        {showResult && isPicked && !isRight && <XCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />}
                      </button>
                    );
                  })}
                </div>

                {showResult && q.explanation && (
                  <div
                    className="p-3 text-[12.5px] leading-relaxed"
                    style={{
                      borderLeft: '2px solid var(--ink)',
                      background: 'var(--surface-alt)',
                      color: 'var(--ink-soft)',
                    }}
                  >
                    <span className="mono text-[10px] font-bold uppercase mr-1.5" style={{ color: 'var(--ink)' }}>
                      GIẢI THÍCH:
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-1 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setQuizQuestions(activeDeck.questions || []);
                setQuizAnswers({});
                setQuizSubmitted(false);
              }}
              className="btn btn--outline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại</span>
            </button>
            {wrongQuestions.length > 0 && (quizSubmitted || answeredCount === quizQuestions.length) && (
              <button
                type="button"
                onClick={() => {
                  setQuizQuestions(wrongQuestions);
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="btn btn--accent"
              >
                Làm lại {wrongQuestions.length} câu sai
              </button>
            )}
          </div>

          {!quizSubmitted && (
            <button type="button" onClick={() => setQuizSubmitted(true)} className="btn btn--primary">
              Chấm điểm bài làm
            </button>
          )}
        </div>
      </div>
    );
  }

  // === VIEW: DECK LIST ===
  return (
    <div className="space-y-4 sm:space-y-6">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4"
        style={{ borderBottom: '1px solid var(--ink)' }}
      >
        <div className="space-y-1">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            <span>04 / LUYỆN FLASHCARD &amp; TRẮC NGHIỆM</span>
          </div>
          <h1 className="font-display font-bold text-xl sm:text-3xl tracking-[-0.025em]" style={{ color: 'var(--ink)' }}>
            Biến kết quả AI thành bài tự kiểm tra ngay trên web
          </h1>
          <p className="hidden sm:block text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
            Dán trực tiếp output từ NotebookLM, Gemini hoặc ChatGPT để lật thẻ Flashcard hoặc làm bài có giải thích.
          </p>
        </div>

        <button type="button" onClick={() => setView('create')} className="btn btn--primary w-full sm:w-auto shrink-0">
          <Plus className="w-3.5 h-3.5" />
          <span>Tạo bộ đề mới từ AI</span>
        </button>
      </div>

      <div className="swiss-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {decks.map((deck, idx) => {
          const isQuiz = deck.mode === 'quiz';
          const count = isQuiz ? deck.questions?.length ?? 0 : deck.flashcards?.length ?? 0;
          return (
            <article key={deck.id} className="swiss-cell flex flex-col justify-between hover:bg-[var(--surface-alt)]">
              <div className="p-4 sm:p-5 space-y-2.5 sm:space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2" style={{ borderBottom: '1px solid var(--rule)' }}>
                  <span className="inline-flex items-center gap-1.5 mono text-[10.5px] font-semibold uppercase">
                    <span
                      className="w-2 h-2 shrink-0"
                      style={{ background: isQuiz ? '#F2385A' : '#0E8A8C' }}
                    />
                    <span style={{ color: 'var(--ink-muted)' }}>{formatIndex(idx)}</span>
                    <span style={{ color: 'var(--ink)' }}>{isQuiz ? 'QUIZ' : 'CARD'}</span>
                  </span>
                  {deck.isSample && (
                    <span className="mono text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                      MẪU THỬ
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-[15.5px] sm:text-[16px] leading-snug" style={{ color: 'var(--ink)' }}>
                  {deck.title}
                </h3>

                <div className="mono text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                  {deck.subject} · {String(count).padStart(2, '0')} {isQuiz ? 'CÂU HỎI' : 'THẺ GHI NHỚ'}
                </div>
              </div>

              <div className="flex items-stretch" style={{ borderTop: '1px solid var(--rule)', background: 'var(--surface-base)' }}>
                <button
                  type="button"
                  onClick={() => startDeck(deck)}
                  className="flex-1 min-h-[44px] py-2.5 px-3 mono text-[10.5px] font-semibold uppercase tracking-[0.06em] cursor-pointer hover:bg-[var(--ink)] hover:text-[var(--ink-inverse)]"
                  style={{ color: 'var(--ink)' }}
                >
                  Bắt đầu luyện →
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteDeck(deck.id)}
                  title="Xóa bộ đề"
                  className="px-4 flex items-center justify-center cursor-pointer hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
                  style={{ borderLeft: '1px solid var(--rule)', color: 'var(--ink-muted)' }}
                >
                  <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            </article>
          );
        })}

        <button
          type="button"
          onClick={() => setView('create')}
          className="swiss-cell p-6 flex flex-col items-center justify-center gap-2.5 text-center min-h-[150px] sm:min-h-[190px] cursor-pointer hover:bg-[var(--surface-alt)]"
          style={{ background: 'var(--surface-base)' }}
        >
          <span
            className="w-10 h-10 flex items-center justify-center"
            style={{ border: '1px dashed var(--ink)', color: 'var(--accent)' }}
          >
            <Plus className="w-5 h-5" />
          </span>
          <span className="font-display font-bold text-[14.5px]" style={{ color: 'var(--ink)' }}>
            Dán đề mới từ AI
          </span>
          <span className="mono text-[10.5px] uppercase max-w-[200px]" style={{ color: 'var(--ink-muted)' }}>
            NOTEBOOKLM · GEMINI · CHATGPT
          </span>
        </button>
      </div>
    </div>
  );
};

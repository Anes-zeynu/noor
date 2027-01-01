import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEARNING_MODULES, QUIZ_QUESTIONS } from '../data/authenticContent';

interface BackendArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  reference: string;
  readMinutes: number;
}

export const LearnPage: React.FC = () => {
  const { completedLessons, toggleLessonComplete, quizScores, recordQuizScore } = useApp();
  const [tab, setTab] = useState<'lessons' | 'articles' | 'quiz'>('lessons');
  const [openId, setOpenId] = useState<string>(LEARNING_MODULES[0].id);

  // Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [finished, setFinished] = useState(false);

  const { data: articles = [] } = useQuery<BackendArticle[]>({
    queryKey: ['content-articles'],
    queryFn: async () => {
      const res = await fetch('/api/content/articles');
      if (!res.ok) return [];
      const json = await res.json();
      return (json.articles || []) as BackendArticle[];
    },
    staleTime: 1000 * 60 * 5,
  });

  const progressPct = Math.round((completedLessons.length / LEARNING_MODULES.length) * 100);
  const currentQ = QUIZ_QUESTIONS[qIdx];

  const handleAnswer = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === currentQ.correctIndex) {
      setCorrectTotal((c) => c + 1);
    }
  };

  const handleNextQ = () => {
    if (qIdx + 1 < QUIZ_QUESTIONS.length) {
      setQIdx((q) => q + 1);
      setPicked(null);
    } else {
      const finalScore = Math.round((correctTotal / QUIZ_QUESTIONS.length) * 100);
      recordQuizScore('foundations', finalScore);
      setFinished(true);
    }
  };

  const restartQuiz = () => {
    setQIdx(0);
    setPicked(null);
    setCorrectTotal(0);
    setFinished(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Islamic Learning Center
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            Structured guides grounded in authentic sources, with scholarly differences noted respectfully.
          </p>
        </div>
        <div className="text-start sm:text-end">
          <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">Lessons Completed</p>
          <p className="text-xl font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37]">
            {completedLessons.length} / {LEARNING_MODULES.length} ({progressPct}%)
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] w-fit">
        {([
          { id: 'lessons', label: 'Core Lessons' },
          { id: 'articles', label: 'Knowledge Articles' },
          { id: 'quiz', label: 'Interactive Quiz' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm'
                : 'text-[#566159] dark:text-[#A4B5AC]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'lessons' && (
        <div className="space-y-3">
          {LEARNING_MODULES.map((m) => {
            const isOpen = openId === m.id;
            const done = completedLessons.includes(m.id);
            return (
              <div
                key={m.id}
                className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] overflow-hidden"
              >
                <button
                  onClick={() => setOpenId(isOpen ? '' : m.id)}
                  className="w-full px-6 py-4 flex items-center justify-between gap-4 text-start hover:bg-[#FAF9F4] dark:hover:bg-[#1B2E27]/60 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-[#8C6D11] dark:text-[#D4AF37] font-medium">
                      {m.category}{done ? ' · Completed' : ''}
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA] truncate">
                      {m.title}
                    </h2>
                  </div>
                  {isOpen ? <ChevronUp className="h-5 w-5 shrink-0 text-[#566159]" /> : <ChevronDown className="h-5 w-5 shrink-0 text-[#566159]" />}
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-2 border-t border-[#E3DFD2] dark:border-[#233830] space-y-4">
                    <p className="text-sm text-[#566159] dark:text-[#A4B5AC] leading-relaxed">{m.summary}</p>
                    <ul className="space-y-2.5 text-sm text-[#202820] dark:text-[#E3E7E4] leading-relaxed list-disc list-inside">
                      {m.points.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                    {m.note && (
                      <div className="rounded-xl bg-[#F2F0E6] dark:bg-[#1B2E27] p-4 text-xs text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
                        {m.note}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <span className="text-xs text-[#566159] dark:text-[#A4B5AC]">Reference: {m.reference}</span>
                      <button
                        onClick={() => toggleLessonComplete(m.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
                          done
                            ? 'bg-[#064E3B]/12 text-[#064E3B] dark:bg-[#D4AF37]/20 dark:text-[#D4AF37]'
                            : 'bg-[#064E3B] text-[#FAF9F4] hover:bg-[#0B6B50]'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{done ? 'Completed' : 'Mark Complete'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'articles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {articles.map((art) => (
            <article
              key={art.id}
              className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-3"
            >
              <p className="text-xs text-[#8C6D11] dark:text-[#D4AF37] font-medium">
                {art.category} · {art.readMinutes} min read
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                {art.title}
              </h2>
              <p className="text-sm font-medium text-[#566159] dark:text-[#A4B5AC]">{art.summary}</p>
              <p className="text-sm text-[#202820] dark:text-[#E3E7E4] leading-relaxed">{art.body}</p>
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC] pt-2 border-t border-[#E3DFD2] dark:border-[#233830]">
                Source: {art.reference}
              </p>
            </article>
          ))}
        </div>
      )}

      {tab === 'quiz' && (
        <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 sm:p-8 max-w-2xl space-y-6">
          {!finished ? (
            <>
              <div className="flex items-center justify-between text-xs text-[#566159] dark:text-[#A4B5AC]">
                <span>Question {qIdx + 1} of {QUIZ_QUESTIONS.length}</span>
                {quizScores.foundations !== undefined && (
                  <span className="tabular-nums">Best Score: {quizScores.foundations}%</span>
                )}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                {currentQ.question}
              </h2>
              <div className="space-y-2.5">
                {currentQ.options.map((opt, idx) => {
                  const chosen = picked === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let cls = 'border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] text-[#202820] dark:text-[#F1F0EA]';
                  if (picked !== null) {
                    if (isCorrect) cls = 'border-[#064E3B] bg-[#064E3B]/12 text-[#064E3B] dark:border-[#D4AF37] dark:text-[#D4AF37]';
                    else if (chosen) cls = 'border-[#991B1B] bg-[#991B1B]/10 text-[#991B1B]';
                  }
                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full text-start px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {picked !== null && (
                <div className="space-y-4">
                  <p className="text-xs text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
                    {currentQ.explanation}
                  </p>
                  <button
                    onClick={handleNextQ}
                    className="px-5 py-2.5 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-sm font-medium hover:bg-[#0B6B50]"
                  >
                    {qIdx + 1 < QUIZ_QUESTIONS.length ? 'Next Question' : 'View Results'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4 text-center py-4">
              <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">Quiz Complete</p>
              <h2 className="font-display text-4xl font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37]">
                {Math.round((correctTotal / QUIZ_QUESTIONS.length) * 100)}%
              </h2>
              <p className="text-sm text-[#566159] dark:text-[#A4B5AC]">
                You answered {correctTotal} out of {QUIZ_QUESTIONS.length} questions accurately.
              </p>
              <button
                onClick={restartQuiz}
                className="px-5 py-2.5 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-sm font-medium hover:bg-[#0B6B50]"
              >
                Retake Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

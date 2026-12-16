import React, { useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { ExamBuilderView } from './components/ExamBuilderView';
import { ExamHubView } from './components/ExamHubView';
import { ExamResultView } from './components/ExamResultView';
import { ExamRunnerView } from './components/ExamRunnerView';
import { KnowledgeView } from './components/KnowledgeView';
import { Navbar } from './components/Navbar';
import { WrongBookView } from './components/WrongBookView';
import { SAMPLE_EXAMS } from './data/exams';
import { SAMPLE_LESSONS } from './data/lessons';
import { storageService } from './services/storage';
import type {
  AnswerMap,
  AppStorageData,
  AppTab,
  Exam,
  ExamAttempt,
  ExamMode,
  Question,
} from './types';
import { gradeExam } from './utils/scoring';

const VALID_TABS: AppTab[] = ['dashboard', 'knowledge', 'exams', 'builder', 'wrongbook'];

function readTabFromHash(): AppTab {
  if (typeof window === 'undefined') return 'dashboard';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AppTab;
  return VALID_TABS.includes(raw) ? raw : 'dashboard';
}

export const App: React.FC = () => {
  const [storage, setStorage] = useState<AppStorageData>(() => storageService.load());
  const [activeTab, setActiveTab] = useState<AppTab>(() => readTabFromHash());
  const [editingExam, setEditingExam] = useState<Exam | null>(null);

  // Active Exam Runner or Result Session
  const [activeSession, setActiveSession] = useState<{
    exam: Exam;
    mode: ExamMode;
  } | null>(null);

  const [lastResult, setLastResult] = useState<{
    exam: Exam;
    attempt: ExamAttempt;
  } | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (storage.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [storage.theme]);

  // Keep hash navigation in sync (GitHub Pages 404-safe)
  useEffect(() => {
    const onHashChange = () => {
      const next = readTabFromHash();
      setActiveTab(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (tab: AppTab) => {
    setActiveSession(null);
    setLastResult(null);
    setActiveTab(tab);
    if (window.location.hash !== `#${tab}`) {
      window.location.hash = `#${tab}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pendingWrongCount = useMemo(
    () => storage.wrongBook.filter((w) => !w.mastered).length,
    [storage.wrongBook],
  );

  const handleToggleTheme = () => {
    setStorage((prev) => storageService.setTheme(prev, prev.theme === 'dark' ? 'light' : 'dark'));
  };

  const handleToggleBookmark = (lessonId: string) => {
    setStorage((prev) => storageService.toggleBookmark(prev, lessonId));
  };

  const handleToggleCompleted = (lessonId: string) => {
    setStorage((prev) => storageService.toggleCompletedLesson(prev, lessonId));
  };

  const handleStartExam = (exam: Exam, mode: ExamMode) => {
    setLastResult(null);
    setActiveSession({ exam, mode });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishExam = (params: {
    answers: AnswerMap;
    startedAt: string;
    durationSeconds: number;
  }) => {
    if (!activeSession) return;
    const { attempt, wrongQuestions, correctQuestionIds } = gradeExam({
      exam: activeSession.exam,
      answers: params.answers,
      mode: activeSession.mode,
      startedAt: params.startedAt,
      durationSeconds: params.durationSeconds,
    });
    setStorage((prev) =>
      storageService.recordAttempt(prev, attempt, wrongQuestions, correctQuestionIds),
    );
    setLastResult({ exam: activeSession.exam, attempt });
    setActiveSession(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeWrongQuestions = (questions: Question[]) => {
    if (questions.length === 0) return;
    const reviewExam: Exam = {
      id: 'wrong-book-review',
      title: `Ôn lại ${questions.length} câu làm sai`,
      description: 'Phiên luyện tập đặc biệt tự tổng hợp từ Sổ tay câu sai.',
      grade: 'all',
      durationMinutes: Math.max(10, questions.length * 2),
      questions,
      createdAt: new Date().toISOString(),
    };
    handleStartExam(reviewExam, 'practice');
  };

  const handleSaveCustomExam = (exam: Exam) => {
    setStorage((prev) => storageService.saveCustomExam(prev, exam));
    setEditingExam(null);
  };

  const handleSaveAndStartExam = (exam: Exam) => {
    setStorage((prev) => storageService.saveCustomExam(prev, exam));
    setEditingExam(null);
    setActiveTab('exams');
    handleStartExam(exam, 'practice');
  };

  const handleDeleteCustomExam = (examId: string) => {
    setStorage((prev) => storageService.deleteCustomExam(prev, examId));
  };

  const handleEditCustomExam = (exam: Exam) => {
    setEditingExam(exam);
    handleNavigate('builder');
  };

  const handleExportBackup = () => {
    const json = storageService.exportBackupJson(storage);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.download = `vat-li-thpt-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonText: string) => {
    const res = storageService.importBackupJson(jsonText);
    if (res.ok) {
      setStorage(res.data);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const handleResetAll = () => {
    setStorage(storageService.resetAll());
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        activeTab={activeTab}
        onTabChange={handleNavigate}
        theme={storage.theme}
        onToggleTheme={handleToggleTheme}
        wrongCount={pendingWrongCount}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeSession ? (
          <ExamRunnerView
            exam={activeSession.exam}
            mode={activeSession.mode}
            onFinish={handleFinishExam}
            onCancel={() => setActiveSession(null)}
          />
        ) : lastResult ? (
          <ExamResultView
            exam={lastResult.exam}
            attempt={lastResult.attempt}
            onRetry={() => handleStartExam(lastResult.exam, lastResult.attempt.mode)}
            onReviewWrong={handlePracticeWrongQuestions}
            onBackToHub={() => handleNavigate('exams')}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                storage={storage}
                lessons={SAMPLE_LESSONS}
                onNavigate={handleNavigate}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onResetAll={handleResetAll}
              />
            )}

            {activeTab === 'knowledge' && (
              <KnowledgeView
                lessons={SAMPLE_LESSONS}
                bookmarkedIds={storage.bookmarkedLessonIds}
                completedIds={storage.completedLessonIds}
                onToggleBookmark={handleToggleBookmark}
                onToggleCompleted={handleToggleCompleted}
              />
            )}

            {activeTab === 'exams' && (
              <ExamHubView
                sampleExams={SAMPLE_EXAMS}
                customExams={storage.customExams}
                attempts={storage.attempts}
                onStartExam={handleStartExam}
                onEditCustomExam={handleEditCustomExam}
                onDeleteCustomExam={handleDeleteCustomExam}
                onGoToBuilder={() => {
                  setEditingExam(null);
                  handleNavigate('builder');
                }}
              />
            )}

            {activeTab === 'builder' && (
              <ExamBuilderView
                editingExam={editingExam}
                onSaveExam={handleSaveCustomExam}
                onSaveAndStart={handleSaveAndStartExam}
                onClearEditing={() => setEditingExam(null)}
              />
            )}

            {activeTab === 'wrongbook' && (
              <WrongBookView
                entries={storage.wrongBook}
                onPracticeWrong={handlePracticeWrongQuestions}
                onToggleMastered={(qid) =>
                  setStorage((prev) => storageService.toggleWrongMastered(prev, qid))
                }
                onRemoveEntry={(qid) =>
                  setStorage((prev) => storageService.removeWrongQuestion(prev, qid))
                }
              />
            )}
          </>
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200/80 dark:border-slate-800/80 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
        Vật lí THPT · Học tập &amp; Luyện thi miễn phí theo chương trình GDPT mới · Hiển thị công thức bằng KaTeX
      </footer>
    </div>
  );
};

export default App;

import React, { useMemo, useState } from 'react';
import {
  Clock,
  Copy,
  Download,
  Edit3,
  FilePlus2,
  GraduationCap,
  KeyRound,
  Layers,
  Link2,
  Play,
  RefreshCw,
  ShieldAlert,
  Shuffle,
  Snowflake,
  Sparkles,
  Timer,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  Exam,
  ExamAttempt,
  ExamContestConfig,
  ExamDraft,
  ExamMode,
  ExamReleaseMode,
  ExamSecurityConfig,
  Grade,
  ResultReleasePolicy,
  UserAccount,
} from '../types';
import {
  buildContestJoinLink,
  generateRoomCode,
  getContestPhaseInfo,
  resolveExamContest,
} from '../utils/contest';
import { resolveExamSecurity } from '../utils/examRandomizer';

interface ExamHubViewProps {
  currentUser: UserAccount;
  sampleExams: Exam[];
  customExams: Exam[];
  examClassAssignments: Record<string, string[]>;
  examSecurityOverrides: Record<string, ExamSecurityConfig>;
  examContestOverrides: Record<string, ExamContestConfig>;
  studentDrafts: ExamDraft[];
  availableClasses: string[];
  attempts: ExamAttempt[];
  onStartExam: (exam: Exam, mode: ExamMode) => void;
  onOpenLeaderboard: (examId: string) => void;
  onEditCustomExam: (exam: Exam) => void;
  onDeleteCustomExam: (examId: string) => void;
  onUpdateExamClasses: (examId: string, classes: string[]) => void;
  onUpdateExamSecurity: (examId: string, security: ExamSecurityConfig) => void;
  onUpdateExamContest: (examId: string, contest: ExamContestConfig) => void;
  onGoToBuilder: () => void;
}

function downloadJson(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ExamHubView: React.FC<ExamHubViewProps> = ({
  currentUser,
  sampleExams,
  customExams,
  examClassAssignments,
  examSecurityOverrides,
  examContestOverrides,
  studentDrafts,
  availableClasses,
  attempts,
  onStartExam,
  onOpenLeaderboard,
  onEditCustomExam,
  onDeleteCustomExam,
  onUpdateExamClasses,
  onUpdateExamSecurity,
  onUpdateExamContest,
  onGoToBuilder,
}) => {
  const isTeacher = currentUser.role === 'teacher';
  const [gradeFilter, setGradeFilter] = useState<'all' | 'custom' | Grade>('all');
  const [assignModalExamId, setAssignModalExamId] = useState<string | null>(null);
  const [selectedClassesDraft, setSelectedClassesDraft] = useState<string[]>([]);
  const [customClassInput, setCustomClassInput] = useState('');

  // Quick Join by Room Code
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [hubNotice, setHubNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Quick Exam Security + Contest modal for Teacher
  const [securityModalExamId, setSecurityModalExamId] = useState<string | null>(null);
  const [securityDraft, setSecurityDraft] = useState<ExamSecurityConfig | null>(null);
  const [contestDraft, setContestDraft] = useState<ExamContestConfig | null>(null);

  const draftByExamId = useMemo(() => {
    const map = new Map<string, ExamDraft>();
    studentDrafts.forEach((d) => map.set(d.examId, d));
    return map;
  }, [studentDrafts]);

  const allExams = useMemo(() => {
    const combined = [...customExams, ...sampleExams].map((exam) => ({
      ...exam,
      assignedClasses: examClassAssignments[exam.id] ?? exam.assignedClasses ?? [],
    }));
    if (isTeacher) return combined;
    // Student ONLY sees exams assigned to ALL classes (empty array) OR explicitly containing their className
    const stClass = currentUser.className.trim().toUpperCase();
    return combined.filter(
      (exam) =>
        exam.assignedClasses.length === 0 ||
        exam.assignedClasses.some((c) => c.toUpperCase() === stClass),
    );
  }, [customExams, sampleExams, examClassAssignments, isTeacher, currentUser.className]);

  const filteredExams = useMemo(() => {
    return allExams.filter((exam) => {
      if (gradeFilter === 'all') return true;
      if (gradeFilter === 'custom') return Boolean(exam.isCustom);
      return exam.grade === gradeFilter;
    });
  }, [allExams, gradeFilter]);

  const bestScoreMap = useMemo(() => {
    const map = new Map<string, number>();
    const relevantAttempts = isTeacher
      ? attempts
      : attempts.filter((a) => a.studentId === currentUser.id);
    for (const att of relevantAttempts) {
      const prev = map.get(att.examId);
      if (prev === undefined || att.score10 > prev) {
        map.set(att.examId, att.score10);
      }
    }
    return map;
  }, [attempts, isTeacher, currentUser.id]);

  const handleExportExam = (exam: Exam) => {
    const slug = exam.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
    downloadJson(`${slug || 'de-thi-vat-li'}.json`, JSON.stringify(exam, null, 2));
  };

  const openAssignModal = (exam: Exam) => {
    setAssignModalExamId(exam.id);
    setSelectedClassesDraft(exam.assignedClasses ?? []);
    setCustomClassInput('');
  };

  const toggleClassChip = (cls: string) => {
    setSelectedClassesDraft((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls],
    );
  };

  const handleSaveAssign = () => {
    if (!assignModalExamId) return;
    onUpdateExamClasses(assignModalExamId, selectedClassesDraft);
    setAssignModalExamId(null);
  };

  const assignModalExam = allExams.find((e) => e.id === assignModalExamId) || null;
  const allKnownClasses = Array.from(
    new Set([...availableClasses, ...selectedClassesDraft]),
  ).sort();

  const handleJoinByRoomCode = (e: React.FormEvent) => {
    e.preventDefault();
    setHubNotice(null);
    const code = roomCodeInput.trim().toUpperCase();
    if (code.length < 4) {
      setHubNotice({ type: 'err', text: 'Vui lòng nhập Mã phòng thi 6 ký tự.' });
      return;
    }
    const matched = allExams.find(
      (ex) => resolveExamContest(ex, examContestOverrides).roomCode.toUpperCase() === code,
    );
    if (!matched) {
      setHubNotice({
        type: 'err',
        text: `Không tìm thấy phòng thi với mã "${code}" (hoặc đề thi chưa được giao cho lớp của bạn).`,
      });
      return;
    }
    const contestCfg = resolveExamContest(matched, examContestOverrides);
    const phaseInfo = getContestPhaseInfo(contestCfg);
    if (!isTeacher && !phaseInfo.canEnter) {
      setHubNotice({
        type: 'err',
        text:
          phaseInfo.phase === 'upcoming'
            ? `Phòng thi "${matched.title}" chưa mở (mở lúc ${
                contestCfg.startTime ? new Date(contestCfg.startTime).toLocaleString('vi-VN') : ''
              }).`
            : `Kỳ thi "${matched.title}" đã kết thúc. Bạn có thể bấm xem Bảng xếp hạng.`,
      });
      return;
    }
    setRoomCodeInput('');
    onStartExam(matched, 'exam');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isTeacher ? 'Quản lý Đề thi, Kỳ thi & Giao lớp' : `Bài tập & Phòng thi lớp ${currentUser.className}`}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isTeacher
              ? 'Chuyển đổi giữa Luyện tập tự do và Kỳ thi tập trung (Contest Mode), cấp Mã phòng 6 ký tự và xem Bảng xếp hạng trực tiếp.'
              : 'Nhập Mã phòng thi từ Giáo viên để vào thi nhanh, hoặc chọn bài tập/kỳ thi được giao bên dưới.'}
          </p>
        </div>

        {isTeacher && (
          <button
            type="button"
            onClick={onGoToBuilder}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/25 transition-colors cursor-pointer shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            Tạo / Up đề mới
          </button>
        )}
      </div>

      {/* Quick Join by 6-char Room Code Bar */}
      <form
        onSubmit={handleJoinByRoomCode}
        className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-r from-indigo-50/80 via-white to-sky-50/70 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <div className="font-extrabold text-slate-900 dark:text-white">
              Tham gia nhanh bằng Mã phòng thi (Room Code)
            </div>
            <div className="text-xs text-slate-500">
              Nhập mã 6 ký tự do Giáo viên cung cấp để vào thẳng phòng thi Contest.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            maxLength={8}
            value={roomCodeInput}
            onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
            placeholder="VD: K8P4Q9"
            className="w-36 px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-950 font-mono text-sm font-extrabold tracking-widest uppercase text-center"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Vào phòng
          </button>
        </div>
      </form>

      {hubNotice && (
        <div
          className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold ${
            hubNotice.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300'
          }`}
        >
          {hubNotice.text}
        </div>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Tất cả (${allExams.length})` },
            { id: 10, label: 'Lớp 10' },
            { id: 11, label: 'Lớp 11' },
            { id: 12, label: 'Lớp 12' },
            ...(isTeacher ? [{ id: 'custom' as const, label: `Đề tự tạo (${customExams.length})` }] : []),
          ] as Array<{ id: 'all' | 'custom' | Grade; label: string }>
        ).map((pill) => (
          <button
            key={String(pill.id)}
            type="button"
            onClick={() => setGradeFilter(pill.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
              gradeFilter === pill.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Exam Cards Grid */}
      {filteredExams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
          <GraduationCap className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            Chưa có bộ đề nào trong mục này
          </p>
          {isTeacher ? (
            <button
              type="button"
              onClick={onGoToBuilder}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              Tạo đề thi mới
            </button>
          ) : (
            <p className="text-xs text-slate-500 mt-1">
              Hiện chưa có đề thi nào khớp bộ lọc được giao cho lớp {currentUser.className}.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredExams.map((exam) => {
            const mcCount = exam.questions.filter((q) => q.type === 'single_choice').length;
            const tfCount = exam.questions.filter((q) => q.type === 'true_false').length;
            const saCount = exam.questions.filter((q) => q.type === 'short_answer').length;
            const essayCount = exam.questions.filter((q) => q.type === 'essay').length;
            const bestScore = bestScoreMap.get(exam.id);
            const assigned = exam.assignedClasses ?? [];
            const sec = resolveExamSecurity(exam, examSecurityOverrides);
            const contestCfg = resolveExamContest(exam, examContestOverrides);
            const phaseInfo = getContestPhaseInfo(contestCfg);
            const activeDraft = draftByExamId.get(exam.id);
            const studentBlockedByContestTime = !isTeacher && !phaseInfo.canEnter;

            return (
              <div
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          exam.grade === 10
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                            : exam.grade === 11
                              ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                              : exam.grade === 12
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {exam.grade === 'all' ? 'Tổng hợp' : `Vật lí ${exam.grade}`}
                      </span>
                      {exam.isCustom && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                          Đề giáo viên tạo
                        </span>
                      )}
                      {bestScore !== undefined && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                          Cao nhất: {bestScore.toFixed(2)}/10
                        </span>
                      )}
                    </div>

                    {/* Teacher-only actions */}
                    {isTeacher && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setSecurityModalExamId(exam.id);
                            setSecurityDraft(sec);
                            setContestDraft(contestCfg);
                          }}
                          title="Cài đặt phòng thi, Contest Mode & chống gian lận"
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                            contestCfg.releaseMode === 'contest'
                              ? 'text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/20 hover:bg-amber-200'
                              : sec.strictMode
                                ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15 hover:bg-rose-100'
                                : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          Phòng thi
                        </button>
                        <button
                          type="button"
                          onClick={() => openAssignModal(exam)}
                          title="Giao đề theo lớp"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" />
                          Giao lớp
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportExam(exam)}
                          title="Xuất đề ra file .json"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {exam.isCustom && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditCustomExam(exam)}
                              title="Chỉnh sửa đề"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Xóa đề "${exam.title}"?`)) {
                                  onDeleteCustomExam(exam.id);
                                }
                              }}
                              title="Xóa đề"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {exam.title}
                  </h2>
                  {exam.description && (
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {exam.description}
                    </p>
                  )}

                  {/* Assignment Badge */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {exam.durationMinutes} phút
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-400">
                      <Layers className="w-3.5 h-3.5 text-sky-500" />
                      {exam.questions.length} câu
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      <Users className="w-3 h-3 text-indigo-500" />
                      {assigned.length === 0 ? 'Giao: Tất cả lớp' : `Giao lớp: ${assigned.join(', ')}`}
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {mcCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {mcCount} Trắc nghiệm
                      </span>
                    )}
                    {tfCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {tfCount} Đúng/Sai
                      </span>
                    )}
                    {saCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {saCount} Trả lời ngắn
                      </span>
                    )}
                    {essayCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold">
                        {essayCount} Tự luận
                      </span>
                    )}
                    {sec.strictMode && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 font-semibold">
                        <ShieldAlert className="w-3 h-3" />
                        Nghiêm ngặt (≤{sec.maxViolations} lỗi)
                      </span>
                    )}
                    {(sec.shuffleQuestions || sec.shuffleOptions) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        <Shuffle className="w-3 h-3" />
                        Xáo đề
                      </span>
                    )}
                    {contestCfg.releaseMode === 'contest' && (
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold ${
                          phaseInfo.phase === 'frozen'
                            ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300'
                            : phaseInfo.phase === 'ended'
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {phaseInfo.phase === 'frozen' ? (
                          <Snowflake className="w-3 h-3" />
                        ) : (
                          <Trophy className="w-3 h-3" />
                        )}
                        {phaseInfo.label}
                      </span>
                    )}
                  </div>

                  {/* Room Code + Copy Link Strip */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-500 font-semibold">Mã phòng:</span>
                      <span className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400 tracking-wider">
                        {contestCfg.roomCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(contestCfg.roomCode);
                          setHubNotice({
                            type: 'ok',
                            text: `Đã sao chép mã phòng thi "${contestCfg.roomCode}"`,
                          });
                        }}
                        title="Sao chép mã phòng"
                        className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(buildContestJoinLink(contestCfg.roomCode));
                          setHubNotice({
                            type: 'ok',
                            text: `Đã sao chép link vào thẳng phòng thi "${exam.title}"`,
                          });
                        }}
                        title="Sao chép link vào phòng thi"
                        className="text-slate-400 hover:text-indigo-600 cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLeaderboard(exam.id)}
                      className="inline-flex items-center gap-1 font-extrabold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      Bảng xếp hạng →
                    </button>
                  </div>

                  {activeDraft && (
                    <div className="mt-3 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-xs font-bold text-amber-800 dark:text-amber-300">
                      Đang có bài làm nháp chưa nộp — Bấm "{activeDraft.mode === 'exam' ? 'Tiếp tục thi' : 'Luyện tập'}" để khôi phục nguyên vẹn!
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={contestCfg.releaseMode === 'contest' && !isTeacher}
                    onClick={() => onStartExam(exam, 'practice')}
                    title={
                      contestCfg.releaseMode === 'contest' && !isTeacher
                        ? 'Kỳ thi tập trung không mở chế độ xem đáp án từng câu'
                        : 'Làm thử và xem lời giải từng câu'
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    Luyện tập
                  </button>
                  <button
                    type="button"
                    disabled={studentBlockedByContestTime}
                    onClick={() => onStartExam(exam, 'exam')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Timer className="w-4 h-4" />
                    {studentBlockedByContestTime
                      ? phaseInfo.phase === 'upcoming'
                        ? 'Chưa mở đề'
                        : 'Đã đóng đề'
                      : activeDraft?.mode === 'exam'
                        ? 'Tiếp tục thi'
                        : isTeacher
                          ? 'Thử phòng thi'
                          : 'Vào phòng thi'}
                    {!studentBlockedByContestTime && <Play className="w-3 h-3 fill-current" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Teacher Assign Classes Modal */}
      {isTeacher && assignModalExam && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Giao đề theo lớp
            </h3>
            <p className="text-xs text-slate-500 line-clamp-2">{assignModalExam.title}</p>

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                Chọn các lớp được nhìn thấy đề này (bỏ chọn hết = giao cho TẤT CẢ các lớp):
              </div>
              <div className="flex flex-wrap gap-2">
                {allKnownClasses.map((cls) => {
                  const active = selectedClassesDraft.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => toggleClassChip(cls)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Lớp {cls}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={customClassInput}
                  onChange={(e) => setCustomClassInput(e.target.value.toUpperCase())}
                  placeholder="Thêm tên lớp khác (VD: 11A2)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={() => {
                    const c = customClassInput.trim().toUpperCase();
                    if (c && !selectedClassesDraft.includes(c)) {
                      setSelectedClassesDraft((prev) => [...prev, c]);
                    }
                    setCustomClassInput('');
                  }}
                  className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                >
                  Thêm
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAssignModalExamId(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveAssign}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Lưu phân lớp
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Teacher Exam Security & Contest Mode Modal */}
      {isTeacher && securityModalExamId && securityDraft && contestDraft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Cài đặt Phòng thi &amp; Kỳ thi Contest
              </h3>
            </div>

            {/* Contest Mode & Room Code */}
            <div className="rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-amber-50/40 dark:bg-amber-500/10 p-3.5 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-extrabold text-amber-900 dark:text-amber-200">
                  Chế độ phát hành &amp; Mã phòng thi
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-950 border font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                    {contestDraft.roomCode}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setContestDraft({ ...contestDraft, roomCode: generateRoomCode(6) })
                    }
                    className="p-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer"
                    title="Tạo mã mới"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'practice', label: 'Luyện tập tự do' },
                    { id: 'contest', label: 'Kỳ thi tập trung (Contest)' },
                  ] as Array<{ id: ExamReleaseMode; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setContestDraft({ ...contestDraft, releaseMode: m.id })}
                    className={`py-2 px-3 rounded-xl border font-bold cursor-pointer ${
                      contestDraft.releaseMode === m.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {contestDraft.releaseMode === 'contest' && (
                <div className="space-y-2.5 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Giờ mở đề
                      </label>
                      <input
                        type="datetime-local"
                        value={contestDraft.startTime ? contestDraft.startTime.slice(0, 16) : ''}
                        onChange={(e) =>
                          setContestDraft({
                            ...contestDraft,
                            startTime: e.target.value
                              ? new Date(e.target.value).toISOString()
                              : undefined,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-600 dark:text-slate-300 mb-1">
                        Giờ đóng đề
                      </label>
                      <input
                        type="datetime-local"
                        value={contestDraft.endTime ? contestDraft.endTime.slice(0, 16) : ''}
                        onChange={(e) =>
                          setContestDraft({
                            ...contestDraft,
                            endTime: e.target.value
                              ? new Date(e.target.value).toISOString()
                              : undefined,
                          })
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={contestDraft.freezeEnabled}
                        onChange={(e) =>
                          setContestDraft({ ...contestDraft, freezeEnabled: e.target.checked })
                        }
                        className="rounded text-sky-600"
                      />
                      <Snowflake className="w-3.5 h-3.5 text-sky-500" />
                      Đóng băng BXH cuối giờ:
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={contestDraft.freezeLastMinutes}
                        onChange={(e) =>
                          setContestDraft({
                            ...contestDraft,
                            freezeLastMinutes: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                          })
                        }
                        className="w-14 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-center"
                      />
                      <span>phút cuối</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={securityDraft.strictMode}
                  onChange={(e) =>
                    setSecurityDraft({ ...securityDraft, strictMode: e.target.checked })
                  }
                  className="mt-0.5 rounded text-indigo-600"
                />
                <span>
                  <strong>Chế độ thi nghiêm ngặt (Fullscreen + Anti-Cheat)</strong>
                  <span className="block text-xs text-slate-500 mt-0.5">
                    Bắt buộc Toàn màn hình, chặn chuột phải / copy-paste, ghi nhật ký rời tab.
                  </span>
                </span>
              </label>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Số lần vi phạm tối đa trước khi tự thu bài
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={securityDraft.maxViolations}
                  onChange={(e) =>
                    setSecurityDraft({
                      ...securityDraft,
                      maxViolations: Math.max(1, Math.min(10, Number(e.target.value) || 3)),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold"
                />
              </div>

              <div className="space-y-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={securityDraft.shuffleQuestions}
                    onChange={(e) =>
                      setSecurityDraft({ ...securityDraft, shuffleQuestions: e.target.checked })
                    }
                    className="rounded text-indigo-600"
                  />
                  Xáo trộn thứ tự câu hỏi theo mã thí sinh
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={securityDraft.shuffleOptions}
                    onChange={(e) =>
                      setSecurityDraft({ ...securityDraft, shuffleOptions: e.target.checked })
                    }
                    className="rounded text-indigo-600"
                  />
                  Xáo trộn phương án A, B, C, D
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Thời điểm mở xem đáp án &amp; lời giải
                </label>
                <select
                  value={securityDraft.resultReleasePolicy}
                  onChange={(e) =>
                    setSecurityDraft({
                      ...securityDraft,
                      resultReleasePolicy: e.target.value as ResultReleasePolicy,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                >
                  <option value="after_submit">Mở ngay sau khi học sinh nộp bài</option>
                  <option value="after_exam_end">Chỉ mở sau giờ đóng phòng thi</option>
                </select>
              </div>

              {securityDraft.resultReleasePolicy === 'after_exam_end' && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Giờ mở đáp án
                  </label>
                  <input
                    type="datetime-local"
                    value={securityDraft.examEndTime ? securityDraft.examEndTime.slice(0, 16) : ''}
                    onChange={(e) =>
                      setSecurityDraft({
                        ...securityDraft,
                        examEndTime: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : undefined,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSecurityModalExamId(null);
                  setSecurityDraft(null);
                  setContestDraft(null);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdateExamSecurity(securityModalExamId, securityDraft);
                  onUpdateExamContest(securityModalExamId, contestDraft);
                  setSecurityModalExamId(null);
                  setSecurityDraft(null);
                  setContestDraft(null);
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                Lưu cài đặt phòng thi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

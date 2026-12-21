import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  RefreshCw,
  Search,
  Trash2,
  Unlock,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { PhysicsProblem, ProblemSubmission, UserAccount } from '../types';
import { generateRandomPassword, normalizeUsername } from '../services/storage';
import { ClassroomMatrixPanel } from './ClassroomMatrixPanel';

interface StudentManagerViewProps {
  accounts: UserAccount[];
  attemptCountByStudent: Record<string, number>;
  problems?: PhysicsProblem[];
  problemSubmissions?: ProblemSubmission[];
  onCreateStudent: (input: {
    fullName: string;
    className: string;
    username: string;
    password: string;
  }) => { ok: boolean; error?: string; account?: UserAccount };
  onUpdateStudent: (
    userId: string,
    input: { fullName: string; className: string; username: string },
  ) => { ok: boolean; error?: string; account?: UserAccount };
  onBulkCreateStudents: (
    rows: Array<{ fullName: string; className: string; username?: string; password?: string }>,
    defaultPassword?: string,
  ) => { created: UserAccount[]; skipped: string[] };
  onToggleLock: (userId: string) => void;
  onResetPassword: (userId: string, newPassword: string) => void;
  onDeleteStudent: (userId: string, deleteRelatedData: boolean) => void;
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function suggestUsername(fullName: string, className: string): string {
  const words = fullName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '';
  const given = words[words.length - 1];
  const initials = words
    .slice(0, -1)
    .map((w) => w[0])
    .join('');
  const cls = normalizeUsername(className);
  return normalizeUsername(`${given}${initials}${cls ? `_${cls}` : ''}`);
}

const SAMPLE_STUDENTS_CSV = `\uFEFFHọ và tên,Lớp,Tên đăng nhập,Mật khẩu
Nguyễn Văn An,10A1,annv_10a1,123456
Trần Thị Bình,11A2,,
Lê Hoàng Cường,12A1,,123456`;

export const StudentManagerView: React.FC<StudentManagerViewProps> = ({
  accounts,
  attemptCountByStudent,
  problems = [],
  problemSubmissions = [],
  onCreateStudent,
  onUpdateStudent,
  onBulkCreateStudents,
  onToggleLock,
  onResetPassword,
  onDeleteStudent,
}) => {
  const [viewMode, setViewMode] = useState<'accounts' | 'matrix'>('accounts');
  const [createMode, setCreateMode] = useState<'single' | 'bulk'>('single');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('12A1');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(() => generateRandomPassword(6));

  // Bulk import state
  const [bulkDefaultClass, setBulkDefaultClass] = useState('12A1');
  const [bulkDefaultPassword, setBulkDefaultPassword] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const csvFileRef = useRef<HTMLInputElement | null>(null);

  // Filters & visibility
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visiblePwdIds, setVisiblePwdIds] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Edit student modal
  const [editingStudent, setEditingStudent] = useState<UserAccount | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editClassName, setEditClassName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editError, setEditError] = useState('');

  // Delete confirmation modal with cascade option
  const [deletingStudent, setDeletingStudent] = useState<UserAccount | null>(null);
  const [deleteRelatedData, setDeleteRelatedData] = useState(true);

  const students = useMemo(
    () => accounts.filter((a) => a.role === 'student'),
    [accounts],
  );

  const allClasses = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.className) set.add(s.className);
    });
    return Array.from(set).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      if (classFilter !== 'all' && s.className !== classFilter) return false;
      if (statusFilter === 'active' && s.locked) return false;
      if (statusFilter === 'locked' && !s.locked) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.username.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q)
      );
    });
  }, [students, classFilter, statusFilter, searchQuery]);

  const parsedBulkPreview = useMemo(() => {
    return bulkInput
      .replace(/^\uFEFF/, '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !/^(?:stt|họ\s*(?:và\s*)?tên)/i.test(line))
      .map((line) => {
        const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
        const cols = line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
        // Nếu cột đầu là số STT (ví dụ xuất từ Excel có cột STT), tự dịch sang cột kế
        const offset = /^\d+$/.test(cols[0]) && cols.length >= 2 ? 1 : 0;
        return {
          fullName: cols[offset] || '',
          className: (cols[offset + 1] || bulkDefaultClass || '12A1').toUpperCase(),
          username: cols[offset + 2] || undefined,
          password: cols[offset + 3] || undefined,
        };
      })
      .filter((r) => r.fullName.length > 0);
  }, [bulkInput, bulkDefaultClass]);

  const handleCreateSingle = (e: React.FormEvent) => {
    e.preventDefault();
    const finalUsername = username.trim() || suggestUsername(fullName, className);
    const res = onCreateStudent({
      fullName,
      className,
      username: finalUsername,
      password,
    });
    if (!res.ok) {
      setNotice({ type: 'err', text: res.error || 'Không thể tạo tài khoản.' });
      return;
    }
    setNotice({
      type: 'ok',
      text: `Đã cấp tài khoản cho ${res.account?.fullName} (${res.account?.username} / ${res.account?.password}).`,
    });
    setFullName('');
    setUsername('');
    setPassword(generateRandomPassword(6));
  };

  const handleCsvFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setBulkInput(text.replace(/^\uFEFF/, ''));
      setNotice({
        type: 'ok',
        text: `Đã đọc tệp "${file.name}". Kiểm tra số lượng nhận diện bên dưới rồi bấm Tạo hàng loạt.`,
      });
    } catch {
      setNotice({ type: 'err', text: 'Không thể đọc tệp CSV/TXT đã chọn.' });
    } finally {
      if (csvFileRef.current) csvFileRef.current.value = '';
    }
  };

  const handleBulkCreate = () => {
    if (parsedBulkPreview.length === 0) {
      setNotice({ type: 'err', text: 'Vui lòng dán danh sách hoặc tải tệp CSV học sinh.' });
      return;
    }
    if (bulkDefaultPassword.trim() && bulkDefaultPassword.trim().length < 4) {
      setNotice({ type: 'err', text: 'Mật khẩu mặc định chung phải có tối thiểu 4 ký tự (hoặc để trống để tự sinh).' });
      return;
    }
    const { created, skipped } = onBulkCreateStudents(
      parsedBulkPreview,
      bulkDefaultPassword.trim() || undefined,
    );
    setNotice({
      type: created.length > 0 ? 'ok' : 'err',
      text:
        `Đã cấp thành công ${created.length} tài khoản học sinh!` +
        (skipped.length > 0 ? ` (Bỏ qua ${skipped.length} dòng: ${skipped.join(', ')})` : ''),
    });
    if (created.length > 0) setBulkInput('');
  };

  const openEditModal = (st: UserAccount) => {
    setEditingStudent(st);
    setEditFullName(st.fullName);
    setEditClassName(st.className);
    setEditUsername(st.username);
    setEditError('');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const res = onUpdateStudent(editingStudent.id, {
      fullName: editFullName,
      className: editClassName,
      username: editUsername,
    });
    if (!res.ok) {
      setEditError(res.error || 'Không thể cập nhật thông tin.');
      return;
    }
    setNotice({
      type: 'ok',
      text: `Đã cập nhật thông tin tài khoản của ${res.account?.fullName} (${res.account?.className}).`,
    });
    setEditingStudent(null);
  };

  const handleResetPwd = (student: UserAccount) => {
    const suggested = generateRandomPassword(6);
    const input = window.prompt(
      `Nhập mật khẩu mới cho ${student.fullName} (${student.username})\n(Bấm OK để dùng mật khẩu tự sinh):`,
      suggested,
    );
    if (input === null) return;
    if (input.trim().length < 4) {
      setNotice({ type: 'err', text: 'Mật khẩu mới phải có ít nhất 4 ký tự.' });
      return;
    }
    onResetPassword(student.id, input.trim());
    setVisiblePwdIds((prev) => ({ ...prev, [student.id]: true }));
    setNotice({
      type: 'ok',
      text: `Đã đặt lại mật khẩu cho ${student.fullName} (${student.username}): ${input.trim()}`,
    });
  };

  const openDeleteModal = (student: UserAccount) => {
    setDeletingStudent(student);
    setDeleteRelatedData(true);
  };

  const handleConfirmDelete = () => {
    if (!deletingStudent) return;
    const name = deletingStudent.fullName;
    onDeleteStudent(deletingStudent.id, deleteRelatedData);
    setDeletingStudent(null);
    setNotice({
      type: 'ok',
      text: deleteRelatedData
        ? `Đã xóa tài khoản "${name}" cùng toàn bộ bài nộp & dữ liệu liên quan.`
        : `Đã xóa tài khoản "${name}" (giữ lại lịch sử bài nộp cũ để thống kê).`,
    });
  };

  const handleExportCsv = () => {
    const header = ['STT', 'Họ và tên', 'Lớp', 'Tên đăng nhập', 'Mật khẩu', 'Trạng thái'];
    const rows = filteredStudents.map((s, idx) => [
      String(idx + 1),
      `"${s.fullName.replace(/"/g, '""')}"`,
      `"${s.className}"`,
      s.username,
      s.password,
      s.locked ? 'Đang khóa' : 'Hoạt động',
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadFile(
      `danh-sach-tai-khoan-hs-${classFilter === 'all' ? 'tat-ca' : classFilter}.csv`,
      csv,
      'text/csv;charset=utf-8',
    );
  };

  const handleExportTxt = () => {
    const lines = [
      `DANH SÁCH TÀI KHOẢN HỌC SINH — VẬT LÍ THPT (${new Date().toLocaleDateString('vi-VN')})`,
      `Link đăng nhập: https://nguyenhuuthinhln-hihi.github.io/Vat-Li-THPT/`,
      '------------------------------------------------------------',
      ...filteredStudents.map(
        (s, i) =>
          `${i + 1}. ${s.fullName} (${s.className}) | Tài khoản: ${s.username} | Mật khẩu: ${s.password}${s.locked ? ' [ĐANG KHÓA]' : ''}`,
      ),
    ];
    downloadFile(
      `tai-khoan-hs-${classFilter === 'all' ? 'tat-ca' : classFilter}.txt`,
      lines.join('\n'),
      'text/plain;charset=utf-8',
    );
  };

  const copyCredential = (s: UserAccount) => {
    const text = `Tài khoản học Vật lí THPT của ${s.fullName} (${s.className}):\nLink: https://nguyenhuuthinhln-hihi.github.io/Vat-Li-THPT/\nTên đăng nhập: ${s.username}\nMật khẩu: ${s.password}`;
    navigator.clipboard?.writeText(text).then(() => {
      setNotice({ type: 'ok', text: `Đã sao chép thông tin đăng nhập của ${s.fullName}.` });
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Quản lý Lớp học, Tài khoản &amp; Bài tập về nhà
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Quản lý tài khoản học sinh theo lớp, giao bộ bài tập Problemset kèm hạn nộp và xem Bảng ma trận tiến độ lớp (Học sinh × Bài tập).
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('accounts')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              viewMode === 'accounts'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Tài khoản học sinh
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              viewMode === 'matrix'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Ma trận Bài tập Lớp
          </button>
        </div>
      </div>

      {viewMode === 'matrix' ? (
        <ClassroomMatrixPanel
          accounts={accounts}
          problems={problems}
          problemSubmissions={problemSubmissions}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Xuất .CSV (Excel)
          </button>
          <button
            type="button"
            onClick={handleExportTxt}
            disabled={filteredStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Xuất .TXT
          </button>
        </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Tổng học sinh</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {students.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Đang hoạt động</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {students.filter((s) => !s.locked).length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Đang bị khóa</div>
          <div className="mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {students.filter((s) => s.locked).length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Số lớp học</div>
          <div className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {allClasses.length}
          </div>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            notice.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      {/* Creation Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-indigo-500" />
            Cấp tài khoản học sinh mới
          </h2>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setCreateMode('single')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                createMode === 'single'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Tạo từng học sinh
            </button>
            <button
              type="button"
              onClick={() => setCreateMode('bulk')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                createMode === 'bulk'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Nhập hàng loạt (CSV / Excel)
            </button>
          </div>
        </div>

        {createMode === 'single' ? (
          <form
            onSubmit={handleCreateSingle}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
          >
            <div className="lg:col-span-4">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Họ và tên học sinh *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => {
                  const val = e.target.value;
                  setFullName(val);
                  if (!username || username === suggestUsername(fullName, className)) {
                    setUsername(suggestUsername(val, className));
                  }
                }}
                placeholder="VD: Lê Hoàng Nam"
                required
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Lớp *
              </label>
              <input
                type="text"
                value={className}
                onChange={(e) => {
                  const nextCls = e.target.value.toUpperCase();
                  setClassName(nextCls);
                  if (fullName && (!username || username === suggestUsername(fullName, className))) {
                    setUsername(suggestUsername(fullName, nextCls));
                  }
                }}
                placeholder="VD: 12A1"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold uppercase"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Tên đăng nhập (duy nhất) *
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                placeholder="namlh_12a1"
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
              />
            </div>

            <div className="lg:col-span-3">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Mật khẩu ban đầu *
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setPassword(generateRandomPassword(6))}
                  title="Tự sinh mật khẩu ngẫu nhiên"
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-12 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Cấp tài khoản
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Lớp mặc định
                </label>
                <input
                  type="text"
                  value={bulkDefaultClass}
                  onChange={(e) => setBulkDefaultClass(e.target.value.toUpperCase())}
                  placeholder="12A1"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold uppercase"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Mật khẩu mặc định chung (để trống = tự sinh ngẫu nhiên)
                </label>
                <input
                  type="text"
                  value={bulkDefaultPassword}
                  onChange={(e) => setBulkDefaultPassword(e.target.value)}
                  placeholder="VD: 123456 hoặc để trống"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
              </div>

              <div className="sm:col-span-5 flex flex-wrap items-center gap-2">
                <input
                  ref={csvFileRef}
                  type="file"
                  accept=".csv,.txt,text/csv,text/plain"
                  onChange={handleCsvFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => csvFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Tải tệp .CSV (Excel)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile('mau-danh-sach-hoc-sinh.csv', SAMPLE_STUDENTS_CSV, 'text/csv;charset=utf-8')
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Tải file CSV mẫu
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
              Dán mỗi học sinh 1 dòng theo dạng <code>Họ tên</code> hoặc <code>Họ tên, Lớp</code> hoặc{' '}
              <code>Họ tên, Lớp, username, mật khẩu</code> (hỗ trợ copy trực tiếp từ Excel/Google Sheets hoặc tải tệp <code>.csv</code>).
            </div>

            <textarea
              rows={5}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={`Phạm Gia Bảo, 11A1\nĐỗ Khánh Linh, 11A1\nVũ Quang Huy, 12A2, huyvq_12a2, 123456`}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Nhận diện sẵn sàng tạo: {parsedBulkPreview.length} học sinh
              </span>
              <button
                type="button"
                disabled={parsedBulkPreview.length === 0}
                onClick={handleBulkCreate}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                Tạo hàng loạt ({parsedBulkPreview.length} tài khoản)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Student List Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">Tất cả các lớp ({students.length})</option>
              {allClasses.map((cls) => (
                <option key={cls} value={cls}>
                  Lớp {cls}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'locked')}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đang bị khóa</option>
            </select>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm tên, username, lớp..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3 font-semibold">Học sinh</th>
                <th className="py-2.5 pr-3 font-semibold">Lớp</th>
                <th className="py-2.5 pr-3 font-semibold">Tên đăng nhập</th>
                <th className="py-2.5 pr-3 font-semibold">Mật khẩu</th>
                <th className="py-2.5 pr-3 font-semibold">Trạng thái</th>
                <th className="py-2.5 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    {students.length === 0
                      ? 'Chưa có tài khoản học sinh nào. Hãy sử dụng khung "Cấp tài khoản học sinh mới" phía trên để tạo lẻ hoặc nhập danh sách CSV.'
                      : 'Không có học sinh nào khớp bộ lọc.'}
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => {
                  const showPwd = Boolean(visiblePwdIds[st.id]);
                  const subCount = attemptCountByStudent[st.id] || 0;
                  return (
                    <tr key={st.id} className={st.locked ? 'opacity-65' : ''}>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900 dark:text-white">{st.fullName}</div>
                        {subCount > 0 && (
                          <div className="text-[11px] text-slate-500">{subCount} bài đã nộp</div>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                          {st.className}
                        </span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-slate-700 dark:text-slate-300">
                        {st.username}
                      </td>
                      <td className="py-3 pr-3 font-mono">
                        <div className="inline-flex items-center gap-1.5">
                          <span>{showPwd ? st.password : '••••••'}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setVisiblePwdIds((prev) => ({ ...prev, [st.id]: !prev[st.id] }))
                            }
                            className="text-slate-400 hover:text-slate-600 cursor-pointer"
                            title={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          >
                            {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            st.locked
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                          }`}
                        >
                          {st.locked ? 'Đã khóa' : 'Hoạt động'}
                        </span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => copyCredential(st)}
                            title="Sao chép tài khoản gửi học sinh"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(st)}
                            title="Chỉnh sửa thông tin học sinh"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResetPwd(st)}
                            title="Đặt lại mật khẩu"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleLock(st.id)}
                            title={st.locked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {st.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteModal(st)}
                            title="Xóa tài khoản"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Chỉnh sửa tài khoản học sinh
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Lớp *
                </label>
                <input
                  type="text"
                  value={editClassName}
                  onChange={(e) => setEditClassName(e.target.value.toUpperCase())}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Tên đăng nhập (duy nhất) *
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(normalizeUsername(e.target.value))}
                  required
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
              </div>

              {editError && (
                <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {editError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Student Confirmation Modal (with Related Data Choice) */}
      {deletingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Xác nhận xóa tài khoản học sinh?
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Bạn đang xóa tài khoản <strong>{deletingStudent.fullName}</strong> (
                  <code>@{deletingStudent.username}</code> · Lớp {deletingStudent.className}).
                </p>
              </div>
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 cursor-pointer text-xs sm:text-sm">
              <input
                type="checkbox"
                checked={deleteRelatedData}
                onChange={(e) => setDeleteRelatedData(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong>Xóa luôn toàn bộ bài nộp và dữ liệu liên quan</strong> (
                {attemptCountByStudent[deletingStudent.id] || 0} bài nộp). Nếu bỏ chọn, các bài nộp cũ vẫn được giữ lại trong mục Chấm bài để phục vụ thống kê.
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeletingStudent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
};

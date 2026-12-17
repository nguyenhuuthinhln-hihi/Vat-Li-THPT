import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  KeyRound,
  Lock,
  RefreshCw,
  Search,
  Trash2,
  Unlock,
  UserPlus,
  Users,
} from 'lucide-react';
import type { UserAccount } from '../types';
import { generateRandomPassword, normalizeUsername } from '../services/storage';

interface StudentManagerViewProps {
  accounts: UserAccount[];
  onCreateStudent: (input: {
    fullName: string;
    className: string;
    username: string;
    password: string;
  }) => { ok: boolean; error?: string; account?: UserAccount };
  onBulkCreateStudents: (
    rows: Array<{ fullName: string; className: string; username?: string; password?: string }>,
  ) => { created: UserAccount[]; skipped: string[] };
  onToggleLock: (userId: string) => void;
  onResetPassword: (userId: string, newPassword: string) => void;
  onDeleteStudent: (userId: string) => void;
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

export const StudentManagerView: React.FC<StudentManagerViewProps> = ({
  accounts,
  onCreateStudent,
  onBulkCreateStudents,
  onToggleLock,
  onResetPassword,
  onDeleteStudent,
}) => {
  const [createMode, setCreateMode] = useState<'single' | 'bulk'>('single');
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('12A1');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(() => generateRandomPassword(6));
  const [bulkDefaultClass, setBulkDefaultClass] = useState('12A1');
  const [bulkInput, setBulkInput] = useState('');

  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'locked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visiblePwdIds, setVisiblePwdIds] = useState<Record<string, boolean>>({});
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !/^họ\s*tên/i.test(line))
      .map((line) => {
        const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
        const cols = line.split(sep).map((c) => c.trim());
        return {
          fullName: cols[0] || '',
          className: (cols[1] || bulkDefaultClass || '12A1').toUpperCase(),
          username: cols[2] || undefined,
          password: cols[3] || undefined,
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
      text: `Đã tạo tài khoản cho ${res.account?.fullName} (${res.account?.username} / ${res.account?.password}).`,
    });
    setFullName('');
    setUsername('');
    setPassword(generateRandomPassword(6));
  };

  const handleBulkCreate = () => {
    if (parsedBulkPreview.length === 0) {
      setNotice({ type: 'err', text: 'Vui lòng dán danh sách học sinh (mỗi dòng 1 em).' });
      return;
    }
    const { created, skipped } = onBulkCreateStudents(parsedBulkPreview);
    setNotice({
      type: created.length > 0 ? 'ok' : 'err',
      text:
        `Đã tạo thành công ${created.length} tài khoản học sinh!` +
        (skipped.length > 0 ? ` (Bỏ qua ${skipped.length} dòng: ${skipped.join(', ')})` : ''),
    });
    if (created.length > 0) setBulkInput('');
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
            Quản lý tài khoản học sinh
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Chỉ Giáo viên mới có quyền cấp, khóa, đặt lại mật khẩu và xuất danh sách tài khoản gửi học sinh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Xuất .TXT
          </button>
        </div>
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
              Tạo hàng loạt (Dán danh sách / CSV)
            </button>
          </div>
        </div>

        {createMode === 'single' ? (
          <form onSubmit={handleCreateSingle} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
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
                Tên đăng nhập *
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
                Mật khẩu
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
                Tạo tài khoản
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Lớp mặc định (nếu dòng không ghi lớp)
                </label>
                <input
                  type="text"
                  value={bulkDefaultClass}
                  onChange={(e) => setBulkDefaultClass(e.target.value.toUpperCase())}
                  placeholder="12A1"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold uppercase"
                />
              </div>
              <div className="sm:col-span-9 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                Dán mỗi học sinh 1 dòng theo dạng <code>Họ tên</code> hoặc{' '}
                <code>Họ tên, Lớp</code> hoặc <code>Họ tên, Lớp, username, mật khẩu</code> (hỗ trợ cả copy từ Excel/CSV). Hệ thống tự tạo username không dấu &amp; mật khẩu ngẫu nhiên nếu để trống.
              </div>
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
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Không có học sinh nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => {
                  const showPwd = Boolean(visiblePwdIds[st.id]);
                  return (
                    <tr key={st.id} className={st.locked ? 'opacity-65' : ''}>
                      <td className="py-3 pr-3 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {st.fullName}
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
                            onClick={() => {
                              if (window.confirm(`Xóa tài khoản học sinh "${st.fullName}" (${st.username})?`)) {
                                onDeleteStudent(st.id);
                              }
                            }}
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
    </div>
  );
};

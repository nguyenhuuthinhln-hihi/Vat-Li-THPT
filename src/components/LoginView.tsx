import React, { useState } from 'react';
import {
  Atom,
  Cloud,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
  User,
  UserCheck,
} from 'lucide-react';
import type { SyncConnectionState, ThemeMode } from '../types';

interface LoginViewProps {
  onLogin: (username: string, password: string) => { ok: boolean; error?: string };
  theme: ThemeMode;
  onToggleTheme: () => void;
  syncState: SyncConnectionState;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLogin,
  theme,
  onToggleTheme,
  syncState,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.');
      return;
    }
    const res = onLogin(username, password);
    if (!res.ok) {
      setError(res.error || 'Đăng nhập thất bại.');
    }
  };

  const quickFill = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
            <Atom className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-extrabold text-base tracking-tight">
              Vật lí <span className="text-indigo-600 dark:text-indigo-400">THPT</span>
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Hệ thống Giáo viên – Học sinh chuẩn GDPT mới
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {syncState === 'connected' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <Cloud className="w-3.5 h-3.5" />
              Đã đồng bộ Cloud
            </span>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Tối</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Centered Auth Card */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-200/50 dark:shadow-none">
          {/* Left Hero Column */}
          <div className="lg:col-span-5 bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Phân quyền Giáo viên – Học sinh
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Học tập, Giao đề &amp; Chấm bài Vật lí THPT
              </h1>
              <p className="text-sm text-indigo-100 leading-relaxed">
                Kho kiến thức LaTeX chuẩn SI cho Lớp 10, 11, 12; luyện đề đủ 4 dạng câu hỏi (Trắc nghiệm, Đúng/Sai, Trả lời ngắn, Tự luận) và chấm điểm trực tuyến.
              </p>
            </div>

            <div className="relative z-10 mt-6 pt-5 border-t border-white/20 space-y-2.5 text-xs text-indigo-100">
              <div className="flex items-start gap-2">
                <UserCheck className="w-4 h-4 shrink-0 mt-0.5 text-cyan-200" />
                <span>
                  <strong>Giáo viên:</strong> Soạn/up đề 4 dạng, giao theo lớp, tạo &amp; quản lý tài khoản học sinh, chấm tự luận, xuất bảng điểm CSV.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <GraduationCap className="w-4 h-4 shrink-0 mt-0.5 text-cyan-200" />
                <span>
                  <strong>Học sinh:</strong> Học lý thuyết, làm đề được giao, ôn Sổ câu sai và xem điểm cùng lời phê của giáo viên.
                </span>
              </div>
            </div>

            <div className="pointer-events-none absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-cyan-300/20 blur-2xl" />
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                Đăng nhập hệ thống
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Hệ thống không hỗ trợ học sinh tự đăng ký. Vui lòng sử dụng tài khoản do Giáo viên cấp.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tên đăng nhập
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Nhập tên đăng nhập (ví dụ: giaovien hoặc hs12a1)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-500/20 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Đăng nhập
              </button>
            </form>

            {/* Quick-Fill Demo Accounts */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Tài khoản mẫu có sẵn (bấm để điền nhanh):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickFill('giaovien', '123456')}
                  className="p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                    Giáo viên
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    giaovien / 123456
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('hs10a1', '123456')}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-sky-400 text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-bold text-sky-700 dark:text-sky-300">
                    Học sinh (10A1)
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    hs10a1 / 123456
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => quickFill('hs12a1', '123456')}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-emerald-400 text-left transition-colors cursor-pointer"
                >
                  <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    Học sinh (12A1)
                  </div>
                  <div className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    hs12a1 / 123456
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

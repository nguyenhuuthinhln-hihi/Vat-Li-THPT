import React from 'react';
import {
  Activity,
  Atom,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Cloud,
  Code2,
  FilePlus2,
  FlaskConical,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Moon,
  RotateCcw,
  Sun,
  Swords,
  Trophy,
  Users,
} from 'lucide-react';
import type { AppTab, SyncConnectionState, ThemeMode, UserAccount } from '../types';

interface NavbarProps {
  currentUser: UserAccount;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  wrongCount: number;
  pendingGradingCount: number;
  openReportsCount?: number;
  syncState: SyncConnectionState;
  onOpenChangePassword: () => void;
  onLogout: () => void;
}

interface NavItem {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}

const TEACHER_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: LayoutDashboard },
  { id: 'knowledge', label: 'Kho kiến thức', shortLabel: 'Kiến thức', icon: BookOpen },
  { id: 'lab', label: 'Phòng TN ảo', shortLabel: 'TN ảo', icon: FlaskConical },
  { id: 'problemset', label: 'Bài tập OJ', shortLabel: 'Bài tập', icon: Code2 },
  { id: 'arena', label: 'Đấu trường 1v1', shortLabel: 'Arena', icon: Swords },
  { id: 'status', label: 'Status', shortLabel: 'Status', icon: Activity },
  { id: 'exams', label: 'Đề thi', shortLabel: 'Đề thi', icon: ClipboardList },
  { id: 'leaderboard', label: 'Bảng xếp hạng', shortLabel: 'BXH', icon: Trophy },
  { id: 'builder', label: 'Tạo & Up đề', shortLabel: 'Tạo đề', icon: FilePlus2 },
  { id: 'grading', label: 'Chấm bài', shortLabel: 'Chấm bài', icon: ClipboardCheck },
  { id: 'students', label: 'Học sinh', shortLabel: 'Học sinh', icon: Users },
  { id: 'sync', label: 'AI & Đồng bộ', shortLabel: 'AI & Sync', icon: Cloud },
];

const STUDENT_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tổng quan', shortLabel: 'Tổng quan', icon: LayoutDashboard },
  { id: 'knowledge', label: 'Kho kiến thức', shortLabel: 'Kiến thức', icon: BookOpen },
  { id: 'lab', label: 'Phòng TN ảo', shortLabel: 'TN ảo', icon: FlaskConical },
  { id: 'problemset', label: 'Bài tập OJ', shortLabel: 'Bài tập', icon: Code2 },
  { id: 'arena', label: 'Đấu trường 1v1', shortLabel: 'Arena', icon: Swords },
  { id: 'status', label: 'Status', shortLabel: 'Status', icon: Activity },
  { id: 'exams', label: 'Đề thi', shortLabel: 'Đề thi', icon: ClipboardList },
  { id: 'leaderboard', label: 'Bảng xếp hạng', shortLabel: 'BXH', icon: Trophy },
  { id: 'wrongbook', label: 'Sổ câu sai', shortLabel: 'Câu sai', icon: RotateCcw },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  onTabChange,
  theme,
  onToggleTheme,
  wrongCount,
  pendingGradingCount,
  openReportsCount = 0,
  syncState,
  onOpenChangePassword,
  onLogout,
}) => {
  const isTeacher = currentUser.role === 'teacher';
  const navItems = isTeacher ? TEACHER_NAV_ITEMS : STUDENT_NAV_ITEMS;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-2 group focus:outline-none cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Atom className="w-5 h-5" />
            </div>
            <div className="text-left leading-tight">
              <div className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Vật lí <span className="text-indigo-600 dark:text-indigo-400">THPT</span>
              </div>
              <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hidden xl:block">
                {isTeacher ? 'Cổng Giáo viên' : `Học sinh · Lớp ${currentUser.className}`}
              </div>
            </div>
          </button>

          {/* Desktop Navigation — chống cắt chữ "AI & Sync" bằng min-w-0 flex-1 + shrink-0 từng nút */}
          <nav className="hidden md:flex items-center gap-0.5 bg-slate-100/90 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/60 dark:border-slate-800 min-w-0 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const badge =
                item.id === 'wrongbook'
                  ? wrongCount
                  : item.id === 'grading'
                    ? pendingGradingCount
                    : item.id === 'status' && isTeacher
                      ? openReportsCount
                      : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`relative shrink-0 flex items-center gap-1 px-2 xl:px-2.5 py-1.5 rounded-lg text-[11px] xl:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="2xl:hidden">{item.shortLabel}</span>
                  <span className="hidden 2xl:inline">{item.label}</span>
                  {badge > 0 && (
                    <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold rounded-full bg-rose-500 text-white">
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                  {item.id === 'sync' && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        syncState === 'connected'
                          ? 'bg-emerald-500'
                          : syncState === 'error'
                            ? 'bg-rose-500'
                            : 'bg-slate-400'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right User Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
              <div className="text-right leading-tight max-w-[115px]">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {currentUser.fullName}
                </div>
                <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                  {isTeacher ? 'Giáo viên' : `Lớp ${currentUser.className}`}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenChangePassword}
              title="Đổi mật khẩu"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              title="Đăng xuất"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Thoát</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center overflow-x-auto h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badge =
              item.id === 'wrongbook'
                ? wrongCount
                : item.id === 'grading'
                  ? pendingGradingCount
                  : item.id === 'status' && isTeacher
                    ? openReportsCount
                    : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex-1 min-w-[68px] flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-full px-1">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

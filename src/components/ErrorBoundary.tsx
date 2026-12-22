import React from 'react';
import { AlertTriangle, ArrowLeft, RotateCcw, Trash2 } from 'lucide-react';
import { examDraftStorage } from '../services/storage';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  scopeLabel?: string;
  /** Optional key để tự động reset ErrorBoundary khi đổi đề thi / phiên mới */
  resetKey?: string;
  /** Nếu cung cấp, nút "Quay lại danh sách đề" sẽ gọi callback này thay vì chỉ đổi hash */
  onBackToExams?: () => void;
  /** Nếu có examId + studentId, xóa riêng nháp lỗi này; nếu không thì xóa toàn bộ nháp lỗi */
  draftContext?: { studentId: string; examId: string } | null;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  componentStack: string;
}

/**
 * Lớp bảo vệ chống sập trang (màn hình trắng) cho toàn ứng dụng và Phòng thi:
 * - Tự động thoát Fullscreen khi có lỗi runtime
 * - Hiển thị chi tiết tên lỗi & nguyên nhân
 * - Cung cấp nút "Xóa nháp lỗi & Tải lại" và "Quay lại danh sách đề"
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, componentStack: '' };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error(`[ErrorBoundary:${this.props.scopeLabel || 'App'}]`, error, errorInfo);
    this.setState({ componentStack: errorInfo.componentStack || '' });
    // Tự động thoát Fullscreen ngay lập tức để người dùng không bị kẹt màn hình trắng
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null, componentStack: '' });
    }
  }

  private handleClearBadDraftAndReload = () => {
    try {
      if (this.props.draftContext) {
        examDraftStorage.clearDraft(
          this.props.draftContext.studentId,
          this.props.draftContext.examId,
        );
      } else {
        examDraftStorage.clearAllDrafts();
      }
      examDraftStorage.clearActiveSession();
    } catch {
      // Ignore storage cleanup errors
    }
    try {
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
    window.location.reload();
  };

  private handleBackToExams = () => {
    try {
      examDraftStorage.clearActiveSession();
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore
    }
    this.setState({ hasError: false, error: null, componentStack: '' });
    if (this.props.onBackToExams) {
      this.props.onBackToExams();
    } else {
      window.location.hash = '#/exams';
      window.location.reload();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const errName = this.state.error?.name || 'RuntimeError';
    const errMsg = this.state.error?.message || 'Đã xảy ra lỗi không mong muốn khi hiển thị giao diện.';

    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-xl rounded-3xl border-2 border-rose-300 dark:border-rose-500/40 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Hệ thống tự động bảo vệ · {this.props.scopeLabel || 'Ứng dụng Vật lí THPT'}
              </div>
              <h2 className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                Phát hiện sự cố hiển thị — Đã tự động thoát Toàn màn hình
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Rất xin lỗi vì sự cố này. Dữ liệu tài khoản của bạn vẫn an toàn; bạn có thể xóa bản nháp lỗi hoặc quay lại danh sách đề thi ngay bên dưới.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/30 p-4 space-y-1.5 text-xs">
            <div className="font-mono font-extrabold text-rose-800 dark:text-rose-200 break-words">
              {errName}: {errMsg}
            </div>
            {this.state.componentStack && (
              <details className="pt-1">
                <summary className="cursor-pointer font-semibold text-rose-700/80 dark:text-rose-300/80">
                  Xem chi tiết kỹ thuật (Stack trace)
                </summary>
                <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-slate-950 text-slate-200 p-2.5 text-[10px] leading-relaxed whitespace-pre-wrap">
                  {this.state.componentStack.trim()}
                </pre>
              </details>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleBackToExams}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs sm:text-sm font-bold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Quay lại danh sách đề
            </button>
            <button
              type="button"
              onClick={this.handleClearBadDraftAndReload}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Xóa nháp lỗi &amp; Tải lại
            </button>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, error: null, componentStack: '' })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Thử lại
            </button>
          </div>
        </div>
      </div>
    );
  }
}

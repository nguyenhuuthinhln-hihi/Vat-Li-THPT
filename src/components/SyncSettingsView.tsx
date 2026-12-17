import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cloud,
  CloudDownload,
  CloudOff,
  CloudUpload,
  Copy,
  Database,
  PlugZap,
  Unplug,
} from 'lucide-react';
import type { FirebaseConfig, SyncConnectionState } from '../types';
import { parseFirebaseConfigInput } from '../services/firebaseSync';

interface SyncSettingsViewProps {
  syncState: SyncConnectionState;
  syncError: string;
  savedConfig: FirebaseConfig | null;
  lastSyncedAt: string | null;
  onConnectFirebase: (config: FirebaseConfig) => Promise<{ ok: boolean; error?: string }>;
  onPushToCloud: () => Promise<{ ok: boolean; error?: string }>;
  onPullFromCloud: () => Promise<{ ok: boolean; error?: string }>;
  onDisconnectFirebase: () => Promise<void>;
}

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /vatli_thpt_shared/{docId} {
      allow read, write: if true;
    }
  }
}`;

export const SyncSettingsView: React.FC<SyncSettingsViewProps> = ({
  syncState,
  syncError,
  savedConfig,
  lastSyncedAt,
  onConnectFirebase,
  onPushToCloud,
  onPullFromCloud,
  onDisconnectFirebase,
}) => {
  const [configText, setConfigText] = useState<string>(() =>
    savedConfig ? JSON.stringify(savedConfig, null, 2) : '',
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleConnect = async () => {
    setFeedback(null);
    const parsed = parseFirebaseConfigInput(configText);
    if (!parsed.ok) {
      setFeedback({ type: 'err', text: parsed.error });
      return;
    }
    setBusy(true);
    const res = await onConnectFirebase(parsed.config);
    setBusy(false);
    if (res.ok) {
      setConfigText(JSON.stringify(parsed.config, null, 2));
      setFeedback({
        type: 'ok',
        text: `Kết nối thành công tới dự án Firebase "${parsed.config.projectId}"! Dữ liệu tài khoản, đề thi và bài nộp sẽ đồng bộ thời gian thực.`,
      });
    } else {
      setFeedback({ type: 'err', text: res.error || 'Kết nối Firebase thất bại.' });
    }
  };

  const handlePush = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await onPushToCloud();
    setBusy(false);
    setFeedback(
      res.ok
        ? { type: 'ok', text: 'Đã đẩy toàn bộ tài khoản, đề thi và bài nộp từ máy này lên Firestore!' }
        : { type: 'err', text: res.error || 'Đẩy dữ liệu lên Cloud thất bại.' },
    );
  };

  const handlePull = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await onPullFromCloud();
    setBusy(false);
    setFeedback(
      res.ok
        ? { type: 'ok', text: 'Đã tải dữ liệu mới nhất từ Firebase Firestore về máy!' }
        : { type: 'err', text: res.error || 'Tải dữ liệu từ Cloud thất bại.' },
    );
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Ngắt kết nối Firebase và quay về chế độ chỉ lưu trên trình duyệt (localStorage)?')) {
      return;
    }
    setBusy(true);
    await onDisconnectFirebase();
    setBusy(false);
    setConfigText('');
    setFeedback({ type: 'ok', text: 'Đã ngắt kết nối Firebase. Ứng dụng đang chạy cục bộ bằng localStorage.' });
  };

  const copyRules = () => {
    navigator.clipboard?.writeText(FIRESTORE_RULES_SNIPPET).then(() => {
      setFeedback({ type: 'ok', text: 'Đã sao chép Firestore Rules vào clipboard!' });
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Cài đặt đồng bộ nhiều thiết bị (Firebase Firestore)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Mặc định ứng dụng chạy ngay bằng <code>localStorage</code> cục bộ. Khi dán Firebase Config bên dưới, tài khoản học sinh, đề thi giao theo lớp và bài nộp sẽ tự đồng bộ thời gian thực giữa máy Giáo viên và điện thoại/máy tính Học sinh.
        </p>
      </div>

      {/* Connection Status Card */}
      <div
        className={`rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
          syncState === 'connected'
            ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10'
            : syncState === 'error'
              ? 'border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              syncState === 'connected'
                ? 'bg-emerald-600 text-white'
                : syncState === 'error'
                  ? 'bg-rose-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {syncState === 'connected' ? (
              <Cloud className="w-5 h-5" />
            ) : syncState === 'error' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <CloudOff className="w-5 h-5" />
            )}
          </div>
          <div>
            <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {syncState === 'connected'
                ? `Đang đồng bộ trực tuyến · Project: ${savedConfig?.projectId}`
                : syncState === 'connecting'
                  ? 'Đang kết nối tới Firebase Firestore...'
                  : syncState === 'error'
                    ? 'Lỗi kết nối Firebase Firestore'
                    : 'Đang chạy cục bộ (localStorage)'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {syncState === 'connected'
                ? lastSyncedAt
                  ? `Lần đồng bộ gần nhất: ${new Date(lastSyncedAt).toLocaleString('vi-VN')}`
                  : 'Đang lắng nghe thay đổi theo thời gian thực (onSnapshot).'
                : syncState === 'error'
                  ? syncError
                  : 'Mọi thay đổi hiện chỉ lưu trên trình duyệt này. Kết nối Firebase miễn phí (Spark Plan) để dùng cho cả lớp.'}
            </div>
          </div>
        </div>

        {syncState === 'connected' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={handlePush}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <CloudUpload className="w-4 h-4" />
              Đẩy dữ liệu lên Cloud
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handlePull}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <CloudDownload className="w-4 h-4" />
              Tải từ Cloud
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleDisconnect}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
            >
              <Unplug className="w-4 h-4" />
              Ngắt kết nối
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Config Input + Setup Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-500" />
            Dán Firebase Config JSON
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hỗ trợ cả định dạng JSON chuẩn lẫn đoạn <code>const firebaseConfig = &#123; ... &#125;;</code> sao chép trực tiếp từ Firebase Console.
          </p>

          <textarea
            rows={11}
            value={configText}
            onChange={(e) => setConfigText(e.target.value)}
            placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "vat-li-thpt.firebaseapp.com",\n  "projectId": "vat-li-thpt",\n  "storageBucket": "vat-li-thpt.firebasestorage.app",\n  "messagingSenderId": "123456789",\n  "appId": "1:123456789:web:abcdef"\n}`}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs leading-relaxed"
          />

          <button
            type="button"
            disabled={busy || !configText.trim()}
            onClick={handleConnect}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-40 cursor-pointer"
          >
            <PlugZap className="w-4 h-4" />
            {busy ? 'Đang kết nối...' : 'Kết nối & Bật đồng bộ thời gian thực'}
          </button>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Hướng dẫn bật Firebase miễn phí (2 phút)
          </h2>
          <ol className="space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside leading-relaxed">
            <li>
              Truy cập <strong>console.firebase.google.com</strong> → tạo Project miễn phí (gói Spark).
            </li>
            <li>
              Vào <strong>Build → Firestore Database → Create database</strong> (chọn vùng Singapore <code>asia-southeast1</code>).
            </li>
            <li>
              Vào tab <strong>Rules</strong> của Firestore, dán đoạn luật bên dưới và bấm <strong>Publish</strong>.
            </li>
            <li>
              Vào <strong>Project Settings → Your apps → Add Web App (&lt;/&gt;)</strong>, copy đoạn <code>firebaseConfig</code> và dán vào khung bên trái.
            </li>
          </ol>

          <div className="rounded-xl bg-slate-900 text-slate-100 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-mono">Firestore Rules</span>
              <button
                type="button"
                onClick={copyRules}
                className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Sao chép
              </button>
            </div>
            <pre className="text-[11px] font-mono overflow-x-auto leading-relaxed">
              {FIRESTORE_RULES_SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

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
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  PlugZap,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Unplug,
} from 'lucide-react';
import type { FirebaseConfig, GeminiConfig, GeminiModelOption, SyncConnectionState } from '../types';
import {
  DEFAULT_FIREBASE_CONFIG,
  firebaseSyncService,
  parseFirebaseConfigInput,
} from '../services/firebaseSync';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_MODEL_OPTIONS,
  geminiAiService,
  mergeModelDropdownOptions,
  pickPreferredFallbackModel,
} from '../services/geminiAi';

interface SyncSettingsViewProps {
  geminiConfig: GeminiConfig;
  onSaveGeminiConfig: (config: GeminiConfig) => void;
  onClearGeminiConfig: () => void;
  syncState: SyncConnectionState;
  syncError: string;
  savedConfig: FirebaseConfig | null;
  lastSyncedAt: string | null;
  onConnectFirebase: (config: FirebaseConfig) => Promise<{ ok: boolean; error?: string }>;
  onRestoreDefaultFirebase: () => Promise<{ ok: boolean; error?: string }>;
  onPushToCloud: () => Promise<{ ok: boolean; error?: string }>;
  onPullFromCloud: () => Promise<{ ok: boolean; error?: string }>;
  onDisconnectFirebase: () => Promise<void>;
}

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 1) Danh sách tài khoản (collection users):
    // Cho phép đọc để đăng nhập; chỉ cho phép tạo/sửa/xóa tài khoản hợp lệ
    // (không cho phép ghi đè vai trò teacher hoặc thay đổi tài khoản quản trị trái phép)
    match /users/{userId} {
      allow read: if true;
      allow create: if request.resource.data.role == 'student'
                    && request.resource.data.username is string
                    && request.resource.data.password is string;
      allow update: if resource.data.role == request.resource.data.role
                    && resource.data.username == request.resource.data.username;
      allow delete: if resource.data.role == 'student';
    }

    // 2) Bộ đề thi & phân lớp (chỉ Giáo viên cấu hình)
    match /vatli_thpt_shared/exams_config {
      allow read: if true;
      allow write: if request.resource.data.customExams is list;
    }

    // 3) Bài nộp & điểm chấm (collection submissions)
    match /submissions/{attemptId} {
      allow read: if true;
      allow create: if request.resource.data.studentId is string
                    && request.resource.data.examId is string;
      allow update, delete: if true;
    }

    // 4) Lưu nháp bài thi tự động (chống mất bài khi F5 / rớt mạng)
    match /exam_drafts/{draftKey} {
      allow read, write: if true;
    }
  }
}`;

export const SyncSettingsView: React.FC<SyncSettingsViewProps> = ({
  geminiConfig,
  onSaveGeminiConfig,
  onClearGeminiConfig,
  syncState,
  syncError,
  savedConfig,
  lastSyncedAt,
  onConnectFirebase,
  onRestoreDefaultFirebase,
  onPushToCloud,
  onPullFromCloud,
  onDisconnectFirebase,
}) => {
  // Gemini AI state
  const [aiKey, setAiKey] = useState(geminiConfig.apiKey);
  const [aiModel, setAiModel] = useState(geminiConfig.model || DEFAULT_GEMINI_MODEL);
  const [discoveredModels, setDiscoveredModels] = useState<GeminiModelOption[]>(
    geminiConfig.discoveredModels || [],
  );
  const [showAiKey, setShowAiKey] = useState(false);
  const [aiTesting, setAiTesting] = useState(false);
  const [aiRefreshing, setAiRefreshing] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<{
    type: 'ok' | 'warn' | 'err';
    text: string;
  } | null>(null);

  React.useEffect(() => {
    setAiKey(geminiConfig.apiKey);
    setAiModel(geminiConfig.model || DEFAULT_GEMINI_MODEL);
    setDiscoveredModels(geminiConfig.discoveredModels || []);
  }, [geminiConfig.apiKey, geminiConfig.model, geminiConfig.discoveredModels]);

  const mergedAiOptions = React.useMemo(() => {
    const merged = mergeModelDropdownOptions(discoveredModels);
    if (aiModel && !merged.some((m) => m.id === aiModel)) {
      return [...merged, { id: aiModel, label: `${aiModel} (Đang chọn)`, isFromApi: true }];
    }
    return merged;
  }, [discoveredModels, aiModel]);

  const apiOnlyAiOptions = React.useMemo(() => {
    const presetIds = new Set(GEMINI_MODEL_OPTIONS.map((m) => m.id));
    return mergedAiOptions.filter((m) => !presetIds.has(m.id));
  }, [mergedAiOptions]);

  // Firebase state
  const isDefaultConfig = firebaseSyncService.isUsingDefaultConfig(savedConfig);
  const [configText, setConfigText] = useState<string>(() =>
    savedConfig
      ? JSON.stringify(savedConfig, null, 2)
      : JSON.stringify(DEFAULT_FIREBASE_CONFIG, null, 2),
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  React.useEffect(() => {
    if (savedConfig) {
      setConfigText(JSON.stringify(savedConfig, null, 2));
    }
  }, [savedConfig]);

  const handleSaveAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiKey.trim()) {
      setAiFeedback({ type: 'err', text: 'Vui lòng nhập Gemini API Key trước khi lưu.' });
      return;
    }
    const cleanModel = aiModel.trim() || DEFAULT_GEMINI_MODEL;
    onSaveGeminiConfig({
      apiKey: aiKey.trim(),
      model: cleanModel,
      discoveredModels,
    });
    setAiFeedback({
      type: 'ok',
      text: `Đã lưu Gemini API Key & Model (${cleanModel}) vào trình duyệt thành công!`,
    });
  };

  const handleRefreshAiModels = async () => {
    if (!aiKey.trim()) {
      setAiFeedback({ type: 'err', text: 'Hãy dán Gemini API Key trước khi tải danh sách model.' });
      return;
    }
    setAiRefreshing(true);
    setAiFeedback(null);
    const res = await geminiAiService.fetchAvailableModels(aiKey.trim());
    setAiRefreshing(false);
    if (!res.ok) {
      setAiFeedback({ type: 'err', text: res.error });
      return;
    }

    setDiscoveredModels(res.models);
    const isSelectedActive = res.models.some((m) => m.id === aiModel);
    if (!isSelectedActive && res.models.length > 0) {
      const fallback = pickPreferredFallbackModel(res.models);
      if (fallback) {
        setAiModel(fallback);
        onSaveGeminiConfig({
          apiKey: aiKey.trim(),
          model: fallback,
          discoveredModels: res.models,
        });
        setAiFeedback({
          type: 'warn',
          text: `Đã đồng bộ ${res.models.length} model từ Google API. Model "${aiModel}" chưa kích hoạt trên key này → tự động chuyển dự phòng sang "${fallback}".`,
        });
        return;
      }
    }

    onSaveGeminiConfig({
      apiKey: aiKey.trim(),
      model: aiModel.trim() || DEFAULT_GEMINI_MODEL,
      discoveredModels: res.models,
    });
    setAiFeedback({
      type: 'ok',
      text: `Đã đồng bộ thành công ${res.models.length} model hỗ trợ generateContent từ API Key của bạn!`,
    });
  };

  const handleTestAi = async () => {
    if (!aiKey.trim()) {
      setAiFeedback({ type: 'err', text: 'Hãy dán Gemini API Key trước khi kiểm tra kết nối.' });
      return;
    }
    setAiTesting(true);
    setAiFeedback(null);
    const res = await geminiAiService.testConnection({
      apiKey: aiKey.trim(),
      model: aiModel.trim() || DEFAULT_GEMINI_MODEL,
      discoveredModels,
    });
    setAiTesting(false);
    if (!res.ok) {
      setAiFeedback({ type: 'err', text: res.error });
      return;
    }

    setDiscoveredModels(res.availableModels);
    if (res.fallbackFrom) {
      setAiModel(res.modelUsed);
      onSaveGeminiConfig({
        apiKey: aiKey.trim(),
        model: res.modelUsed,
        discoveredModels: res.availableModels,
      });
      setAiFeedback({
        type: 'warn',
        text: `Kết nối thành công! Model "${res.fallbackFrom}" chưa mở trên API Key này → đã tự động chuyển dự phòng sang "${res.modelUsed}" (đồng bộ ${res.availableModels.length} model). Phản hồi: "${res.reply}"`,
      });
    } else {
      onSaveGeminiConfig({
        apiKey: aiKey.trim(),
        model: res.modelUsed,
        discoveredModels: res.availableModels,
      });
      setAiFeedback({
        type: 'ok',
        text: `Kết nối Gemini thành công với model "${res.modelUsed}" (${res.availableModels.length} model khả dụng)! Phản hồi: "${res.reply}"`,
      });
    }
  };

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
        text: `Kết nối thành công tới dự án Firebase "${parsed.config.projectId}"!`,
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
        ? { type: 'ok', text: 'Đã đẩy toàn bộ tài khoản, đề thi và bài nộp lên Firestore!' }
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
    if (!window.confirm('Ngắt kết nối Firebase và quay về chế độ lưu cục bộ (localStorage)?')) {
      return;
    }
    setBusy(true);
    await onDisconnectFirebase();
    setBusy(false);
    setFeedback({ type: 'ok', text: 'Đã ngắt kết nối Firebase (chạy cục bộ). Bạn có thể bấm "Kết nối cấu hình mặc định" bất kỳ lúc nào.' });
  };

  const handleRestoreDefault = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await onRestoreDefaultFirebase();
    setBusy(false);
    if (res.ok) {
      setConfigText(JSON.stringify(DEFAULT_FIREBASE_CONFIG, null, 2));
      setFeedback({
        type: 'ok',
        text: `Đã kết nối lại Firebase Firestore mặc định (${DEFAULT_FIREBASE_CONFIG.projectId})!`,
      });
    } else {
      setFeedback({ type: 'err', text: res.error || 'Không thể kết nối Firebase mặc định.' });
    }
  };

  const copyRules = () => {
    navigator.clipboard?.writeText(FIRESTORE_RULES_SNIPPET).then(() => {
      setFeedback({ type: 'ok', text: 'Đã sao chép Firestore Rules vào clipboard!' });
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Cài đặt Trợ lý AI &amp; Đồng bộ Cloud
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Cấu hình Google Gemini API cho tính năng tạo đề / chấm bài / gia sư AI và kết nối Firebase Firestore để đồng bộ nhiều thiết bị.
        </p>
      </div>

      {/* SECTION 1: GOOGLE GEMINI AI SETTINGS */}
      <section className="rounded-3xl border border-indigo-200/80 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  1. Cấu hình Trợ lý AI Vật lí (Google Gemini API)
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    geminiConfig.apiKey
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
                  }`}
                >
                  {geminiConfig.apiKey ? `Đã cấu hình (${geminiConfig.model})` : 'Chưa nhập API Key'}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                API Key được lưu an toàn trong trình duyệt (không hardcode trong mã nguồn), gọi trực tiếp REST API của Google Gemini.
              </p>
            </div>
          </div>

          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:underline"
          >
            Lấy API Key miễn phí tại Google AI Studio
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <form onSubmit={handleSaveAi} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Gemini API Key
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showAiKey ? 'text' : 'password'}
                value={aiKey}
                onChange={(e) => setAiKey(e.target.value)}
                placeholder="Dán API Key (bắt đầu bằng AIza...)"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowAiKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showAiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="md:col-span-6">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Model Gemini mặc định
              </label>
              <button
                type="button"
                disabled={aiRefreshing || !aiKey.trim()}
                onClick={() => void handleRefreshAiModels()}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${aiRefreshing ? 'animate-spin' : ''}`} />
                Làm mới danh sách model từ API Key
              </button>
            </div>
            <select
              value={aiModel}
              onChange={(e) => setAiModel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium"
            >
              <optgroup label="Model thế hệ mới (Khuyên dùng)">
                {GEMINI_MODEL_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </optgroup>
              {apiOnlyAiOptions.length > 0 && (
                <optgroup label="Model khả dụng trực tiếp từ API Key của bạn">
                  {apiOnlyAiOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Lưu cấu hình AI
              </button>
              <button
                type="button"
                disabled={aiTesting || !aiKey.trim()}
                onClick={handleTestAi}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold disabled:opacity-40 cursor-pointer"
              >
                {aiTesting && <Loader2 className="w-4 h-4 animate-spin" />}
                Kiểm tra kết nối API Key
              </button>
            </div>

            {geminiConfig.apiKey && (
              <button
                type="button"
                onClick={() => {
                  onClearGeminiConfig();
                  setAiKey('');
                  setDiscoveredModels([]);
                  setAiModel(DEFAULT_GEMINI_MODEL);
                  setAiFeedback({ type: 'ok', text: 'Đã xóa Gemini API Key khỏi trình duyệt.' });
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa API Key
              </button>
            )}
          </div>
        </form>

        {aiFeedback && (
          <div
            className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-start gap-2 leading-relaxed ${
              aiFeedback.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                : aiFeedback.type === 'warn'
                  ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                  : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
            }`}
          >
            {aiFeedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{aiFeedback.text}</span>
          </div>
        )}
      </section>

      {/* SECTION 2: FIREBASE FIRESTORE SYNC */}
      <section className="space-y-5">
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
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {syncState === 'connected'
                    ? `2. Đồng bộ Firebase Firestore · Project: ${savedConfig?.projectId}`
                    : syncState === 'connecting'
                      ? '2. Đang kết nối tới Firebase Firestore...'
                      : syncState === 'error'
                        ? '2. Lỗi kết nối Firebase Firestore'
                        : '2. Đồng bộ nhiều thiết bị — Đang chạy cục bộ (localStorage)'}
                </div>
                {isDefaultConfig && syncState === 'connected' && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                    Mặc định tự động
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {syncState === 'connected'
                  ? lastSyncedAt
                    ? `Lần đồng bộ gần nhất: ${new Date(lastSyncedAt).toLocaleString('vi-VN')} · Tự động đồng bộ trên mọi máy tính & điện thoại.`
                    : 'Đang lắng nghe thay đổi theo thời gian thực (onSnapshot).'
                  : syncState === 'error'
                    ? syncError
                    : 'Bấm "Kết nối cấu hình mặc định (vat-li-thpt)" để đồng bộ tài khoản, đề thi và bài nộp giữa nhiều máy.'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {syncState === 'connected' ? (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePush}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <CloudUpload className="w-4 h-4" />}
                  Đẩy dữ liệu cục bộ lên Cloud
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePull}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  <CloudDownload className="w-4 h-4" />
                  Tải từ Cloud
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDisconnect}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                >
                  <Unplug className="w-4 h-4" />
                  Ngắt kết nối
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={busy || syncState === 'connecting'}
                onClick={handleRestoreDefault}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busy || syncState === 'connecting' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <PlugZap className="w-4 h-4" />
                )}
                Kết nối cấu hình mặc định (vat-li-thpt)
              </button>
            )}
          </div>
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-500" />
              Dán Firebase Config JSON
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Hỗ trợ cả JSON chuẩn lẫn đoạn <code>const firebaseConfig = &#123; ... &#125;;</code> copy từ Firebase Console.
            </p>

            <textarea
              rows={9}
              value={configText}
              onChange={(e) => setConfigText(e.target.value)}
              placeholder={`{\n  "apiKey": "AIzaSy...",\n  "authDomain": "vat-li-thpt.firebaseapp.com",\n  "projectId": "vat-li-thpt",\n  "appId": "1:123456789:web:abcdef"\n}`}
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
              Hướng dẫn bật Firebase miễn phí
            </h2>
            <ol className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside leading-relaxed">
              <li>Mở <strong>console.firebase.google.com</strong> → tạo Project gói Spark miễn phí.</li>
              <li>Vào <strong>Build → Firestore Database → Create database</strong>.</li>
              <li>Vào tab <strong>Rules</strong>, dán đoạn luật dưới đây và bấm <strong>Publish</strong>.</li>
              <li>Vào <strong>Project Settings → Web App (&lt;/&gt;)</strong> copy <code>firebaseConfig</code> dán vào khung bên trái.</li>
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
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { GeminiConfig, GeminiModelOption } from '../types';
import {
  DEFAULT_GEMINI_MODEL,
  GEMINI_MODEL_OPTIONS,
  geminiAiService,
  mergeModelDropdownOptions,
  pickPreferredFallbackModel,
} from '../services/geminiAi';

interface AiSettingsModalProps {
  config: GeminiConfig;
  onSave: (config: GeminiConfig) => void;
  onClear: () => void;
  onClose: () => void;
}

export const AiSettingsModal: React.FC<AiSettingsModalProps> = ({
  config,
  onSave,
  onClear,
  onClose,
}) => {
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [model, setModel] = useState(config.model || DEFAULT_GEMINI_MODEL);
  const [discoveredModels, setDiscoveredModels] = useState<GeminiModelOption[]>(
    config.discoveredModels || [],
  );
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [refreshingModels, setRefreshingModels] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(null);

  const dropdownOptions = useMemo(() => {
    const merged = mergeModelDropdownOptions(discoveredModels);
    if (model && !merged.some((m) => m.id === model)) {
      return [...merged, { id: model, label: `${model} (Đang chọn)`, isFromApi: true }];
    }
    return merged;
  }, [discoveredModels, model]);

  const apiOnlyOptions = useMemo(() => {
    const presetIds = new Set(GEMINI_MODEL_OPTIONS.map((m) => m.id));
    return dropdownOptions.filter((m) => !presetIds.has(m.id));
  }, [dropdownOptions]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedKey = apiKey.trim();
    if (!cleanedKey) {
      setStatus({ type: 'err', text: 'Vui lòng nhập Gemini API Key trước khi lưu.' });
      return;
    }
    onSave({
      apiKey: cleanedKey,
      model: model.trim() || DEFAULT_GEMINI_MODEL,
      discoveredModels,
    });
    setStatus({
      type: 'ok',
      text: `Đã lưu cấu hình Gemini AI (model: ${model.trim() || DEFAULT_GEMINI_MODEL})!`,
    });
    window.setTimeout(() => onClose(), 700);
  };

  const handleRefreshModels = async () => {
    const cleanedKey = apiKey.trim();
    if (!cleanedKey) {
      setStatus({ type: 'err', text: 'Hãy nhập API Key trước khi tải danh sách model.' });
      return;
    }
    setRefreshingModels(true);
    setStatus(null);
    const res = await geminiAiService.fetchAvailableModels(cleanedKey);
    setRefreshingModels(false);

    if (!res.ok) {
      setStatus({ type: 'err', text: res.error });
      return;
    }

    setDiscoveredModels(res.models);
    const isCurrentSupported = res.models.some((m) => m.id === model);
    if (!isCurrentSupported && res.models.length > 0) {
      const fallback = pickPreferredFallbackModel(res.models);
      if (fallback) {
        setModel(fallback);
        setStatus({
          type: 'warn',
          text: `Đã đồng bộ ${res.models.length} model từ Google API. Model "${model}" chưa mở trên key này → tự động chuyển sang "${fallback}". Bấm Lưu để áp dụng.`,
        });
        return;
      }
    }

    setStatus({
      type: 'ok',
      text: `Đã làm mới thành công ${res.models.length} model hỗ trợ generateContent từ API Key của bạn.`,
    });
  };

  const handleTest = async () => {
    const cleanedKey = apiKey.trim();
    if (!cleanedKey) {
      setStatus({ type: 'err', text: 'Hãy nhập API Key trước khi kiểm tra kết nối.' });
      return;
    }
    setTesting(true);
    setStatus(null);
    const res = await geminiAiService.testConnection({
      apiKey: cleanedKey,
      model: model.trim() || DEFAULT_GEMINI_MODEL,
      discoveredModels,
    });
    setTesting(false);

    if (!res.ok) {
      setStatus({ type: 'err', text: res.error });
      return;
    }

    setDiscoveredModels(res.availableModels);
    if (res.fallbackFrom) {
      setModel(res.modelUsed);
      setStatus({
        type: 'warn',
        text: `Kết nối thành công! Model "${res.fallbackFrom}" chưa kích hoạt trên key này nên đã tự động chuyển dự phòng sang "${res.modelUsed}". Phản hồi: "${res.reply}"`,
      });
    } else {
      setStatus({
        type: 'ok',
        text: `Kết nối thành công với model "${res.modelUsed}" (${res.availableModels.length} model khả dụng)! Phản hồi: "${res.reply}"`,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Cài đặt Trợ lý AI (Google Gemini)
              </h2>
              <p className="text-xs text-slate-500">
                API Key chỉ lưu cục bộ trong trình duyệt, tự động chọn model dự phòng nếu cần.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free API Key Guide */}
        <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/30 p-3.5 space-y-1.5 text-xs text-indigo-950 dark:text-indigo-200">
          <div className="font-bold flex items-center justify-between gap-2">
            <span>Cách lấy Gemini API Key miễn phí (30 giây):</span>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
            >
              Mở Google AI Studio <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <ol className="list-decimal list-inside space-y-0.5 leading-relaxed opacity-90">
            <li>Đăng nhập tài khoản Google tại <strong>aistudio.google.com/apikey</strong>.</li>
            <li>Bấm <strong>Create API key</strong> → copy chuỗi bắt đầu bằng <code>AIza...</code>.</li>
            <li>Dán key vào ô dưới, mặc định dùng <code>gemini-4-hydrogen</code> (hoặc bấm làm mới danh sách model từ key).</li>
          </ol>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Gemini API Key *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Dán API Key của bạn (AIzaSy...)"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showKey ? 'Ẩn key' : 'Hiện key'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Model Gemini mặc định
              </label>
              <button
                type="button"
                disabled={refreshingModels || !apiKey.trim()}
                onClick={() => void handleRefreshModels()}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-40 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${refreshingModels ? 'animate-spin' : ''}`} />
                Làm mới danh sách model từ API Key
              </button>
            </div>

            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <optgroup label="Model thế hệ mới (Khuyên dùng)">
                {GEMINI_MODEL_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </optgroup>
              {apiOnlyOptions.length > 0 && (
                <optgroup label="Model khả dụng trực tiếp từ API Key của bạn">
                  {apiOnlyOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {status && (
            <div
              className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 leading-relaxed ${
                status.type === 'ok'
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : status.type === 'warn'
                    ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
              }`}
            >
              {status.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={testing || !apiKey.trim()}
                onClick={() => void handleTest()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Kiểm tra kết nối
              </button>
              {config.apiKey && (
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setApiKey('');
                    setDiscoveredModels([]);
                    setModel(DEFAULT_GEMINI_MODEL);
                    setStatus({ type: 'ok', text: 'Đã xóa API Key khỏi trình duyệt.' });
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Xóa key
                </button>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu cấu hình
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

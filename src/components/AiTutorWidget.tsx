import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  ExternalLink,
  KeyRound,
  Loader2,
  Send,
  Settings,
  Sigma,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { AiChatMessage, AiExplainRequest, GeminiConfig, UserAccount } from '../types';
import { geminiAiService } from '../services/geminiAi';
import { MathRenderer } from './MathRenderer';
import {
  insertPhysicsSnippetIntoText,
  PhysicsMathToolbar,
  type PhysicsSymbolItem,
} from './PhysicsMathToolbar';

interface AiTutorWidgetProps {
  currentUser: UserAccount;
  geminiConfig: GeminiConfig;
  pendingExplain: AiExplainRequest | null;
  onConsumeExplain: () => void;
  onOpenAiSettings: () => void;
}

const QUICK_PROMPTS = [
  'Tóm tắt nhanh các công thức Dao động điều hòa lớp 11',
  'Mẹo nhớ quy ước dấu trong Định luật I Nhiệt động lực học $\\Delta U = A + Q$',
  'Phân biệt lực và phản lực theo định luật III Newton với hai lực cân bằng',
  'Cách đổi đơn vị áp suất, thể tích và nhiệt độ Kelvin khi giải bài Khí lí tưởng',
];

export const AiTutorWidget: React.FC<AiTutorWidgetProps> = ({
  currentUser,
  geminiConfig,
  pendingExplain,
  onConsumeExplain,
  onOpenAiSettings,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [showSymbolBar, setShowSymbolBar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const chatInputRef = useRef<HTMLInputElement | null>(null);

  const handleInsertChatSymbol = (item: PhysicsSymbolItem) => {
    const el = chatInputRef.current;
    const { nextValue, nextCursorPos } = insertPhysicsSnippetIntoText(
      input,
      item,
      el?.selectionStart,
      el?.selectionEnd,
    );
    setInput(nextValue);
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(nextCursorPos, nextCursorPos);
      }
    });
  };

  const hasApiKey = Boolean(geminiConfig.apiKey.trim());
  const roleLabel =
    currentUser.role === 'teacher'
      ? `Giáo viên (${currentUser.fullName})`
      : `Học sinh ${currentUser.fullName} (Lớp ${currentUser.className})`;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isOpen]);

  const sendMessageText = async (promptText: string, displayUserText?: string) => {
    const cleanPrompt = promptText.trim();
    if (!cleanPrompt || loading) return;

    setError('');
    const userMsg: AiChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: displayUserText || cleanPrompt,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');

    if (!geminiConfig.apiKey.trim()) {
      setError('Chưa nhập Gemini API Key. Bấm nút Cài đặt (bánh răng) để nhập key miễn phí từ Google AI Studio.');
      return;
    }

    setLoading(true);
    try {
      const res = await geminiAiService.chatTutor(
        geminiConfig,
        messages,
        cleanPrompt,
        roleLabel,
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `m_${Date.now()}`,
          role: 'model',
          text: res.text,
          modelUsed: res.modelUsed,
          fallbackNotice: res.fallbackFrom
            ? `Model "${res.fallbackFrom}" chưa mở trên key này → đã chuyển dự phòng sang "${res.modelUsed}".`
            : undefined,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi xảy ra khi gọi Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-handle "Hỏi AI giải thích câu này" clicks from ExamResultView / WrongBookView
  useEffect(() => {
    if (!pendingExplain) return;
    setIsOpen(true);
    const fullPrompt = geminiAiService.buildExplainPrompt(pendingExplain);
    const shortDisplay = `Giải thích câu hỏi${pendingExplain.sourceLabel ? ` (${pendingExplain.sourceLabel})` : ''}: ${pendingExplain.question.prompt}${
      pendingExplain.userAnswerText ? `\n• Em đã chọn: ${pendingExplain.userAnswerText}` : ''
    }\n• Đáp án đúng: ${pendingExplain.correctAnswerText}`;

    onConsumeExplain();
    void sendMessageText(fullPrompt, shortDisplay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingExplain]);

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 group flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 text-white font-bold text-sm shadow-xl shadow-indigo-500/35 hover:scale-105 transition-all cursor-pointer"
          aria-label="Mở Gia sư AI Vật lí"
        >
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span>Gia sư AI</span>
          {!hasApiKey && (
            <span className="w-2 h-2 rounded-full bg-amber-300" title="Chưa nhập Gemini API Key" />
          )}
        </button>
      )}

      {/* Floating Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 md:bottom-6 right-3 md:right-6 z-50 w-[calc(100vw-24px)] sm:w-[420px] h-[72vh] max-h-[620px] flex flex-col rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0 leading-tight">
                <div className="font-extrabold text-sm truncate">Gia sư AI Vật lí</div>
                <div className="text-[11px] text-indigo-100 truncate font-mono">
                  {hasApiKey ? geminiConfig.model : 'Chưa cấu hình API Key'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onOpenAiSettings}
                title="Cài đặt Gemini API Key & Model"
                className="p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError('');
                  }}
                  title="Xóa cuộc trò chuyện"
                  className="p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Thu gọn"
                className="p-2 rounded-xl hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70 dark:bg-slate-950/60">
            {/* Missing Key Guide Banner */}
            {!hasApiKey && (
              <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 space-y-2.5 text-xs text-amber-950 dark:text-amber-200">
                <div className="font-bold flex items-center gap-1.5 text-sm">
                  <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Cần nhập Gemini API Key miễn phí
                </div>
                <p className="leading-relaxed opacity-90">
                  Để trò chuyện với Gia sư AI Vật lí, bạn lấy khóa miễn phí tại{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold inline-flex items-center gap-0.5"
                  >
                    Google AI Studio <ExternalLink className="w-3 h-3" />
                  </a>{' '}
                  rồi dán vào Cài đặt AI.
                </p>
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Nhập Gemini API Key ngay
                </button>
              </div>
            )}

            {/* Empty Welcome + Quick Prompts */}
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  Xin chào <strong>{currentUser.fullName}</strong>! Mình là{' '}
                  <strong>Gia sư AI Vật lí THPT</strong>. Hãy hỏi mình bất kỳ công thức, bài tập hay câu làm sai nào — mọi công thức sẽ hiển thị sắc nét bằng KaTeX!
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-1">
                    Gợi ý hỏi nhanh:
                  </div>
                  {QUICK_PROMPTS.map((qp, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => void sendMessageText(qp)}
                      className="w-full text-left px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      <MathRenderer text={qp} />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Conversation Messages */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-md whitespace-pre-wrap'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-md shadow-2xs'
                  }`}
                >
                  <MathRenderer text={msg.text} />
                  {msg.role === 'model' && msg.modelUsed && (
                    <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] font-mono text-slate-400">
                      {msg.fallbackNotice ? (
                        <span className="text-amber-600 dark:text-amber-400">{msg.fallbackNotice}</span>
                      ) : (
                        <span>Xử lý bởi: {msg.modelUsed}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gia sư AI đang phân tích bài toán...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300 space-y-2">
                <div>{error}</div>
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="underline font-bold cursor-pointer"
                >
                  Mở cài đặt Gemini API Key →
                </button>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Quick Physics Symbol Bar for Chat */}
          {showSymbolBar && (
            <div className="px-3 pt-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
              <PhysicsMathToolbar
                onInsert={handleInsertChatSymbol}
                disabled={loading}
                compact
                label="Ký hiệu:"
              />
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessageText(input);
            }}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={() => setShowSymbolBar((prev) => !prev)}
              title="Bật/tắt thanh chèn nhanh ký hiệu Vật lí (KaTeX)"
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                showSymbolBar
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
              aria-label="Chèn ký hiệu Vật lí"
            >
              <Sigma className="w-4 h-4" />
            </button>
            <input
              ref={chatInputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder={'Hỏi bài tập hoặc công thức ($\\vec{F}=m\\vec{a}$)...'}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              aria-label="Gửi câu hỏi"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

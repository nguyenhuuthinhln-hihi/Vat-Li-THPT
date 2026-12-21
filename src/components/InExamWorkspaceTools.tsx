import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Eraser,
  Grid,
  GripHorizontal,
  LineChart,
  Minus,
  PenTool,
  RotateCcw,
  Ruler,
  Trash2,
  Undo2,
  Wrench,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  checkFormulaDimensions,
  DIM_SYMBOL_TABLE,
  evaluateScientificExpression,
  solveLinearSystem,
  WORKSPACE_CODATA_CONSTANTS,
} from '../utils/physicsWorkspaceMath';
import { MathRenderer } from './MathRenderer';

interface InExamWorkspaceToolsProps {
  /** Khóa lưu tạm bảng nháp theo từng câu hỏi / bài tập */
  contextKey: string;
}

type ToolTab = 'calc' | 'plotter' | 'scratchpad' | 'dimension';

interface StrokeShape {
  kind: 'pen' | 'line' | 'arrow' | 'eraser';
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}

const SCRATCHPAD_PREFIX = 'vatli_thpt_scratchpad_v1_';

/**
 * Bộ Công cụ hỗ trợ làm bài tích hợp (In-Exam Workspace Tools):
 * Cửa sổ nổi kéo thả ngay trong DOM (không mở popup/tab mới -> KHÔNG làm mất focus hay kích hoạt cảnh báo chống gian lận).
 */
export const InExamWorkspaceTools: React.FC<InExamWorkspaceToolsProps> = ({ contextKey }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ToolTab>('calc');

  // Floating draggable position
  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 460) : 40,
    y: 92,
  }));
  const dragOffsetRef = useRef<{ dx: number; dy: number } | null>(null);

  // ================= 1. SCIENTIFIC CALCULATOR STATE =================
  const [calcExpr, setCalcExpr] = useState('');
  const [calcAngleMode, setCalcAngleMode] = useState<'DEG' | 'RAD'>('DEG');
  const [calcAns, setCalcAns] = useState<number>(0);
  const [calcResult, setCalcResult] = useState<string>('');
  const [calcError, setCalcError] = useState<string>('');
  const [calcSubMode, setCalcSubMode] = useState<'expr' | 'quad' | 'sys' | 'vec'>('expr');
  // Quadratic ax² + bx + c = 0
  const [qA, setQA] = useState('1');
  const [qB, setQB] = useState('-5');
  const [qC, setQC] = useState('6');
  // Linear system 2x2 / 3x3
  const [sysSize, setSysSize] = useState<2 | 3>(2);
  const [sysMat, setSysMat] = useState<number[][]>([
    [2, 1, 0, 5],
    [1, -1, 0, 1],
    [0, 1, 1, 4],
  ]);
  // Vector 2D/3D
  const [vecA, setVecA] = useState<[string, string, string]>(['3', '4', '0']);
  const [vecB, setVecB] = useState<[string, string, string]>(['1', '-2', '0']);

  // ================= 2. MINI FUNCTION PLOTTER STATE =================
  const [plotExpr, setPlotExpr] = useState('5*cos(2*pi*x + pi/3)');
  const [plotXMin, setPlotXMin] = useState(-2);
  const [plotXMax, setPlotXMax] = useState(2);
  const [plotAngleMode, setPlotAngleMode] = useState<'RAD' | 'DEG'>('RAD');
  const [plotInfo, setPlotInfo] = useState<{
    yIntercept: string;
    xIntercepts: string[];
    extrema: string[];
    error?: string;
  }>({ yIntercept: '—', xIntercepts: [], extrema: [] });
  const plotCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // ================= 3. SCRATCHPAD CANVAS STATE =================
  const [padTool, setPadTool] = useState<'pen' | 'line' | 'arrow' | 'eraser'>('pen');
  const [padColor, setPadColor] = useState('#4f46e5');
  const [padGrid, setPadGrid] = useState(true);
  const [strokes, setStrokes] = useState<StrokeShape[]>([]);
  const drawingStrokeRef = useRef<StrokeShape | null>(null);
  const padCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // ================= 4. DIMENSIONAL CHECKER STATE =================
  const [dimFormula, setDimFormula] = useState('v = sqrt(2*g*h)');
  const dimResult = checkFormulaDimensions(dimFormula);

  // Dragging window header
  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragOffsetRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOffsetRef.current) return;
    const maxX = Math.max(12, window.innerWidth - 360);
    const maxY = Math.max(12, window.innerHeight - 120);
    setPos({
      x: Math.max(8, Math.min(maxX, e.clientX - dragOffsetRef.current.dx)),
      y: Math.max(64, Math.min(maxY, e.clientY - dragOffsetRef.current.dy)),
    });
  };
  const handleHeaderPointerUp = () => {
    dragOffsetRef.current = null;
  };

  // Load/save scratchpad strokes per question contextKey
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SCRATCHPAD_PREFIX + contextKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setStrokes(Array.isArray(parsed) ? (parsed as StrokeShape[]) : []);
      } else {
        setStrokes([]);
      }
    } catch {
      setStrokes([]);
    }
  }, [contextKey]);

  useEffect(() => {
    try {
      localStorage.setItem(SCRATCHPAD_PREFIX + contextKey, JSON.stringify(strokes));
    } catch {
      // ignore storage full
    }
  }, [contextKey, strokes]);

  // Draw Plotter Canvas
  useEffect(() => {
    if (!isOpen || activeTab !== 'plotter') return;
    const canvas = plotCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = 390;
    const h = 230;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
    ctx.fillRect(0, 0, w, h);

    const samples = 260;
    const pts: Array<{ x: number; y: number }> = [];
    let yMin = Infinity;
    let yMax = -Infinity;
    try {
      for (let i = 0; i <= samples; i++) {
        const x = plotXMin + ((plotXMax - plotXMin) * i) / samples;
        const y = evaluateScientificExpression(plotExpr, {
          angleMode: plotAngleMode,
          ans: calcAns,
          vars: { x },
        });
        if (Number.isFinite(y) && Math.abs(y) < 1e6) {
          pts.push({ x, y });
          if (y < yMin) yMin = y;
          if (y > yMax) yMax = y;
        }
      }
    } catch (err) {
      setPlotInfo({
        yIntercept: '—',
        xIntercepts: [],
        extrema: [],
        error: err instanceof Error ? err.message : 'Lỗi biểu thức f(x)',
      });
      return;
    }

    if (pts.length < 2) {
      setPlotInfo({ yIntercept: '—', xIntercepts: [], extrema: [], error: 'Không vẽ được hàm trên miền này.' });
      return;
    }

    const spanY = Math.max(0.5, yMax - yMin);
    const yLo = yMin - spanY * 0.15;
    const yHi = yMax + spanY * 0.15;
    const toPxX = (x: number) => ((x - plotXMin) / (plotXMax - plotXMin)) * w;
    const toPxY = (y: number) => h - ((y - yLo) / (yHi - yLo)) * h;

    // Grid
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.15)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo((w * i) / 8, 0);
      ctx.lineTo((w * i) / 8, h);
      ctx.moveTo(0, (h * i) / 8);
      ctx.lineTo(w, (h * i) / 8);
      ctx.stroke();
    }

    // Axes Ox, Oy
    ctx.strokeStyle = isDark ? '#475569' : '#94a3b8';
    ctx.lineWidth = 1.5;
    if (yLo <= 0 && yHi >= 0) {
      const zy = toPxY(0);
      ctx.beginPath();
      ctx.moveTo(0, zy);
      ctx.lineTo(w, zy);
      ctx.stroke();
    }
    if (plotXMin <= 0 && plotXMax >= 0) {
      const zx = toPxX(0);
      ctx.beginPath();
      ctx.moveTo(zx, 0);
      ctx.lineTo(zx, h);
      ctx.stroke();
    }

    // Curve
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    pts.forEach((p, idx) => {
      const px = toPxX(p.x);
      const py = toPxY(p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Detect x-intercepts & local extrema
    const xIntercepts: string[] = [];
    const extrema: string[] = [];
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const next = pts[i + 1];
      if ((prev.y <= 0 && cur.y >= 0) || (prev.y >= 0 && cur.y <= 0)) {
        const xZero = prev.x + ((0 - prev.y) * (cur.x - prev.x)) / (cur.y - prev.y || 1);
        if (xIntercepts.length < 4) {
          xIntercepts.push(xZero.toFixed(2));
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(toPxX(xZero), toPxY(0), 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if ((cur.y > prev.y && cur.y > next.y) || (cur.y < prev.y && cur.y < next.y)) {
        if (extrema.length < 4) {
          extrema.push(`(${cur.x.toFixed(2)}; ${cur.y.toFixed(2)})`);
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(toPxX(cur.x), toPxY(cur.y), 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    let yIntStr = '—';
    try {
      const y0 = evaluateScientificExpression(plotExpr, {
        angleMode: plotAngleMode,
        ans: calcAns,
        vars: { x: 0 },
      });
      if (Number.isFinite(y0)) yIntStr = `(0; ${y0.toFixed(3)})`;
    } catch {
      // ignore
    }

    setPlotInfo({ yIntercept: yIntStr, xIntercepts, extrema });
  }, [isOpen, activeTab, plotExpr, plotXMin, plotXMax, plotAngleMode, calcAns]);

  // Draw Scratchpad Canvas
  const renderScratchpad = (currentStrokes: StrokeShape[], preview?: StrokeShape | null) => {
    const canvas = padCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = 390;
    const h = 250;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = isDark ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    if (padGrid) {
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1;
      for (let gx = 20; gx < w; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 20; gy < h; gy += 20) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
    }

    const all = preview ? [...currentStrokes, preview] : currentStrokes;
    for (const st of all) {
      if (st.points.length < 2) continue;
      ctx.save();
      ctx.strokeStyle = st.kind === 'eraser' ? (isDark ? '#0f172a' : '#ffffff') : st.color;
      ctx.fillStyle = st.color;
      ctx.lineWidth = st.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (st.kind === 'pen' || st.kind === 'eraser') {
        ctx.beginPath();
        st.points.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      } else {
        const p1 = st.points[0];
        const p2 = st.points[st.points.length - 1];
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        if (st.kind === 'arrow') {
          const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          const head = 10;
          ctx.beginPath();
          ctx.moveTo(p2.x, p2.y);
          ctx.lineTo(p2.x - head * Math.cos(ang - Math.PI / 6), p2.y - head * Math.sin(ang - Math.PI / 6));
          ctx.lineTo(p2.x - head * Math.cos(ang + Math.PI / 6), p2.y - head * Math.sin(ang + Math.PI / 6));
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'scratchpad') {
      renderScratchpad(strokes);
    }
  }, [isOpen, activeTab, strokes, padGrid]);

  const getPadPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 390,
      y: ((e.clientY - rect.top) / rect.height) * 250,
    };
  };

  const handleComputeCalc = () => {
    setCalcError('');
    try {
      const val = evaluateScientificExpression(calcExpr, {
        angleMode: calcAngleMode,
        ans: calcAns,
      });
      setCalcAns(val);
      const formatted =
        Math.abs(val) !== 0 && (Math.abs(val) >= 1e6 || Math.abs(val) < 1e-4)
          ? val.toExponential(6)
          : Number(val.toPrecision(10)).toString();
      setCalcResult(formatted);
    } catch (err) {
      setCalcError(err instanceof Error ? err.message : 'Lỗi tính toán');
    }
  };

  // Quadratic solver readout
  const quadSolution = (() => {
    const a = Number(qA);
    const b = Number(qB);
    const c = Number(qC);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c) || a === 0) {
      return 'Nhập hệ số a ≠ 0';
    }
    const delta = b * b - 4 * a * c;
    if (delta > 0) {
      const x1 = (-b + Math.sqrt(delta)) / (2 * a);
      const x2 = (-b - Math.sqrt(delta)) / (2 * a);
      return `Δ = ${delta.toFixed(4)} > 0 → x₁ = ${x1.toFixed(5)}, x₂ = ${x2.toFixed(5)}`;
    }
    if (delta === 0) {
      return `Δ = 0 → Nghiệm kép x = ${(-b / (2 * a)).toFixed(5)}`;
    }
    const re = -b / (2 * a);
    const im = Math.sqrt(-delta) / (2 * a);
    return `Δ = ${delta.toFixed(4)} < 0 → x = ${re.toFixed(4)} ± ${Math.abs(im).toFixed(4)}i`;
  })();

  // Linear system solver readout
  const sysSolution = (() => {
    const A = sysMat.slice(0, sysSize).map((row) => row.slice(0, sysSize));
    const b = sysMat.slice(0, sysSize).map((row) => row[3]);
    const sol = solveLinearSystem(A, b);
    if (!sol) return 'Hệ vô nghiệm hoặc vô số nghiệm (det = 0)';
    const names = ['x', 'y', 'z'];
    return sol.map((v, i) => `${names[i]} = ${v.toFixed(5)}`).join(' · ');
  })();

  // Vector calculator readout
  const vecInfo = (() => {
    const a = vecA.map((s) => Number(s) || 0);
    const b = vecB.map((s) => Number(s) || 0);
    const magA = Math.hypot(a[0], a[1], a[2]);
    const magB = Math.hypot(b[0], b[1], b[2]);
    const sum = [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const magSum = Math.hypot(sum[0], sum[1], sum[2]);
    const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cosTheta = magA > 0 && magB > 0 ? Math.max(-1, Math.min(1, dot / (magA * magB))) : 0;
    const angDeg = (Math.acos(cosTheta) * 180) / Math.PI;
    return { magA, magB, sum, magSum, dot, angDeg };
  })();

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-20 md:bottom-6 left-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-700 hover:to-cyan-700 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-indigo-500/30 cursor-pointer"
        title="Mở bộ công cụ tính toán, vẽ đồ thị, nháp & kiểm tra thứ nguyên (không rời phòng thi)"
      >
        <Wrench className="w-4 h-4" />
        Công cụ làm bài (Máy tính · Đồ thị · Nháp)
      </button>
    );
  }

  return (
    <div
      style={{ left: pos.x, top: pos.y }}
      className="fixed z-50 w-[min(95vw,430px)] rounded-2xl border border-indigo-300 dark:border-indigo-500/40 bg-white dark:bg-slate-900 shadow-2xl shadow-slate-900/25 overflow-hidden select-text"
    >
      {/* Draggable Title Bar */}
      <div
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        className="px-3.5 py-2.5 bg-gradient-to-r from-indigo-600 to-cyan-600 text-white flex items-center justify-between gap-2 cursor-move select-none touch-none"
      >
        <div className="flex items-center gap-2 text-xs font-extrabold">
          <GripHorizontal className="w-4 h-4 opacity-80" />
          Công cụ làm bài Vật lí (Kéo thả tự do)
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
          title="Thu gọn cửa sổ"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 4 Tool Tabs */}
      <div className="grid grid-cols-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[11px] font-bold">
        {(
          [
            { id: 'calc', label: 'Máy tính', icon: Calculator },
            { id: 'plotter', label: 'Đồ thị', icon: LineChart },
            { id: 'scratchpad', label: 'Bảng nháp', icon: PenTool },
            { id: 'dimension', label: 'Thứ nguyên', icon: Ruler },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`py-2 flex items-center justify-center gap-1 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-3.5 max-h-[70vh] overflow-y-auto space-y-3 text-xs">
        {/* ================= TAB 1: PHYSICS SCIENTIFIC CALCULATOR ================= */}
        {activeTab === 'calc' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex gap-1">
                {(
                  [
                    { id: 'expr', label: 'Biểu thức' },
                    { id: 'quad', label: 'PT bậc 2' },
                    { id: 'sys', label: 'Hệ 2–3 ẩn' },
                    { id: 'vec', label: 'Vectơ' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCalcSubMode(m.id)}
                    className={`px-2 py-1 rounded-lg font-bold cursor-pointer ${
                      calcSubMode === m.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCalcAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'))}
                className="px-2 py-1 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-mono font-extrabold cursor-pointer"
              >
                {calcAngleMode}
              </button>
            </div>

            {calcSubMode === 'expr' && (
              <>
                <div className="space-y-1.5">
                  <input
                    type="text"
                    value={calcExpr}
                    onChange={(e) => setCalcExpr(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleComputeCalc();
                    }}
                    placeholder="VD: sqrt(2*g*10) hoặc h*c/(550*10^-9)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
                  />
                  <div className="flex items-center justify-between rounded-xl bg-slate-900 text-emerald-400 px-3 py-2 font-mono">
                    <span className="text-[10px] text-slate-400">Ans = {calcAns.toPrecision(6)}</span>
                    <span className="text-base font-extrabold">{calcResult || '0'}</span>
                  </div>
                  {calcError && <div className="text-rose-600 font-semibold">{calcError}</div>}
                </div>

                {/* Quick functions */}
                <div className="grid grid-cols-5 gap-1">
                  {[
                    { label: 'sin(', ins: 'sin(' },
                    { label: 'cos(', ins: 'cos(' },
                    { label: 'tan(', ins: 'tan(' },
                    { label: 'sqrt(', ins: 'sqrt(' },
                    { label: '10^', ins: '*10^' },
                    { label: 'log(', ins: 'log(' },
                    { label: 'ln(', ins: 'ln(' },
                    { label: 'Ans', ins: 'Ans' },
                    { label: 'Xóa', ins: '__CLR__' },
                    { label: '=', ins: '__EQ__' },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => {
                        if (btn.ins === '__CLR__') {
                          setCalcExpr('');
                          setCalcResult('');
                          setCalcError('');
                        } else if (btn.ins === '__EQ__') {
                          handleComputeCalc();
                        } else {
                          setCalcExpr((s) => s + btn.ins);
                        }
                      }}
                      className={`py-1.5 rounded-lg font-mono font-bold cursor-pointer ${
                        btn.ins === '__EQ__'
                          ? 'bg-indigo-600 text-white'
                          : btn.ins === '__CLR__'
                            ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>

                {/* 1-tap CODATA Constants */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold uppercase text-slate-500">
                    Chèn 1 chạm Hằng số CODATA:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {WORKSPACE_CODATA_CONSTANTS.map((item) => (
                      <button
                        key={item.token}
                        type="button"
                        onClick={() => setCalcExpr((s) => s + item.token)}
                        title={`${item.label} = ${item.value} ${item.unit}`}
                        className="px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-mono font-bold hover:bg-indigo-100 cursor-pointer"
                      >
                        {item.symbol}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {calcSubMode === 'quad' && (
              <div className="space-y-2.5">
                <div className="font-bold">Giải phương trình bậc 2: ax² + bx + c = 0</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { l: 'a', v: qA, set: setQA },
                    { l: 'b', v: qB, set: setQB },
                    { l: 'c', v: qC, set: setQC },
                  ].map((f) => (
                    <label key={f.l} className="space-y-1">
                      <span className="font-bold text-slate-500">Hệ số {f.l}</span>
                      <input
                        type="number"
                        step="any"
                        value={f.v}
                        onChange={(e) => f.set(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                    </label>
                  ))}
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 font-mono font-bold text-indigo-800 dark:text-indigo-200">
                  {quadSolution}
                </div>
              </div>
            )}

            {calcSubMode === 'sys' && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Hệ phương trình tuyến tính</span>
                  <div className="flex gap-1">
                    {([2, 3] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSysSize(sz)}
                        className={`px-2 py-0.5 rounded font-bold cursor-pointer ${
                          sysSize === sz ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                      >
                        {sz} ẩn
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  {Array.from({ length: sysSize }).map((_, r) => (
                    <div key={r} className="flex items-center gap-1">
                      {Array.from({ length: sysSize }).map((__, c) => (
                        <input
                          key={c}
                          type="number"
                          step="any"
                          value={sysMat[r][c]}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            setSysMat((prev) =>
                              prev.map((row, ri) =>
                                ri === r ? row.map((cell, ci) => (ci === c ? val : cell)) : row,
                              ),
                            );
                          }}
                          className="w-14 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                        />
                      ))}
                      <span className="font-bold">=</span>
                      <input
                        type="number"
                        step="any"
                        value={sysMat[r][3]}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setSysMat((prev) =>
                            prev.map((row, ri) =>
                              ri === r ? [row[0], row[1], row[2], val] : row,
                            ),
                          );
                        }}
                        className="w-16 px-1.5 py-1 rounded border border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950 font-mono"
                      />
                    </div>
                  ))}
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 font-mono font-bold text-indigo-800 dark:text-indigo-200">
                  {sysSolution}
                </div>
              </div>
            )}

            {calcSubMode === 'vec' && (
              <div className="space-y-2.5">
                <div className="font-bold">Tổng hợp &amp; Độ lớn Vectơ 2D/3D</div>
                {[
                  { label: 'Vectơ A (x, y, z)', arr: vecA, set: setVecA },
                  { label: 'Vectơ B (x, y, z)', arr: vecB, set: setVecB },
                ].map((v) => (
                  <div key={v.label} className="space-y-1">
                    <div className="text-[11px] font-semibold text-slate-500">{v.label}</div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[0, 1, 2].map((idx) => (
                        <input
                          key={idx}
                          type="number"
                          step="any"
                          value={v.arr[idx]}
                          onChange={(e) => {
                            const next = [...v.arr] as [string, string, string];
                            next[idx] = e.target.value;
                            v.set(next);
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                        />
                      ))}
                    </div>
                  </div>
                ))}
                <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 font-mono text-[11px] space-y-1 text-indigo-900 dark:text-indigo-200">
                  <div>|A| = {vecInfo.magA.toFixed(4)} · |B| = {vecInfo.magB.toFixed(4)}</div>
                  <div>A + B = ({vecInfo.sum.map((n) => n.toFixed(2)).join(', ')}) · |A+B| = {vecInfo.magSum.toFixed(4)}</div>
                  <div>A·B = {vecInfo.dot.toFixed(4)} · Góc (A, B) = {vecInfo.angDeg.toFixed(2)}°</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: MINI FUNCTION PLOTTER ================= */}
        {activeTab === 'plotter' && (
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-indigo-600">y =</span>
              <input
                type="text"
                value={plotExpr}
                onChange={(e) => setPlotExpr(e.target.value)}
                placeholder="5*cos(2*pi*x + pi/3)"
                className="flex-1 px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
              />
              <button
                type="button"
                onClick={() => setPlotAngleMode((m) => (m === 'RAD' ? 'DEG' : 'RAD'))}
                className="px-2 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-mono font-bold cursor-pointer"
              >
                {plotAngleMode}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[11px] font-mono">
                x ∈ [{plotXMin.toFixed(1)}, {plotXMax.toFixed(1)}]
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const mid = (plotXMin + plotXMax) / 2;
                    const half = Math.max(0.25, (plotXMax - plotXMin) * 0.35);
                    setPlotXMin(mid - half);
                    setPlotXMax(mid + half);
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  title="Phóng to"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const mid = (plotXMin + plotXMax) / 2;
                    const half = Math.min(50, (plotXMax - plotXMin) * 0.75);
                    setPlotXMin(mid - half);
                    setPlotXMax(mid + half);
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  title="Thu nhỏ"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlotXMin(-2);
                    setPlotXMax(2);
                  }}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  title="Đặt lại"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <canvas
              ref={plotCanvasRef}
              className="w-full h-[215px] rounded-xl border border-slate-200 dark:border-slate-800 block"
            />

            {plotInfo.error ? (
              <div className="text-rose-600 font-semibold">{plotInfo.error}</div>
            ) : (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 font-mono text-[11px] space-y-1">
                <div>Giao trục Oy: <strong>{plotInfo.yIntercept}</strong></div>
                <div>
                  Giao trục Ox (chấm xanh):{' '}
                  <strong>{plotInfo.xIntercepts.length > 0 ? plotInfo.xIntercepts.join(', ') : 'Không có trong miền'}</strong>
                </div>
                <div>
                  Cực trị (chấm vàng):{' '}
                  <strong>{plotInfo.extrema.length > 0 ? plotInfo.extrema.join(' · ') : 'Không có'}</strong>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: SCRATCHPAD CANVAS ================= */}
        {activeTab === 'scratchpad' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'pen', label: 'Bút', icon: PenTool },
                    { id: 'line', label: 'Đoạn', icon: Minus },
                    { id: 'arrow', label: 'Vectơ', icon: ArrowUpRight },
                    { id: 'eraser', label: 'Tẩy', icon: Eraser },
                  ] as const
                ).map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setPadTool(t.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold cursor-pointer ${
                        padTool === t.id
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPadGrid((g) => !g)}
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    padGrid ? 'border-indigo-500 text-indigo-600' : 'border-slate-200 dark:border-slate-700'
                  }`}
                  title="Bật/tắt lưới ô vuông"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setStrokes((prev) => prev.slice(0, -1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  title="Hoàn tác"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setStrokes([])}
                  className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 cursor-pointer"
                  title="Xóa nháp câu này"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {['#4f46e5', '#ef4444', '#10b981', '#f59e0b', '#0ea5e9', '#64748b'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPadColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-5 h-5 rounded-full cursor-pointer ${
                    padColor === c ? 'ring-2 ring-offset-2 ring-indigo-500' : ''
                  }`}
                />
              ))}
              <span className="ml-auto text-[10px] text-slate-500">
                Tự lưu riêng cho từng câu hỏi
              </span>
            </div>

            <canvas
              ref={padCanvasRef}
              onPointerDown={(e) => {
                const pt = getPadPoint(e);
                drawingStrokeRef.current = {
                  kind: padTool,
                  color: padColor,
                  width: padTool === 'eraser' ? 14 : 2.2,
                  points: [pt, pt],
                };
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                renderScratchpad(strokes, drawingStrokeRef.current);
              }}
              onPointerMove={(e) => {
                if (!drawingStrokeRef.current) return;
                const pt = getPadPoint(e);
                if (drawingStrokeRef.current.kind === 'pen' || drawingStrokeRef.current.kind === 'eraser') {
                  drawingStrokeRef.current.points.push(pt);
                } else {
                  drawingStrokeRef.current.points = [drawingStrokeRef.current.points[0], pt];
                }
                renderScratchpad(strokes, drawingStrokeRef.current);
              }}
              onPointerUp={() => {
                if (!drawingStrokeRef.current) return;
                const finished = drawingStrokeRef.current;
                drawingStrokeRef.current = null;
                setStrokes((prev) => [...prev, finished]);
              }}
              className="w-full h-[235px] rounded-xl border border-slate-300 dark:border-slate-700 cursor-crosshair touch-none block"
            />
          </div>
        )}

        {/* ================= TAB 4: DIMENSIONAL CHECKER ================= */}
        {activeTab === 'dimension' && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="font-bold text-slate-700 dark:text-slate-200">
                Nhập công thức Vật lí cần kiểm tra thứ nguyên SI:
              </label>
              <input
                type="text"
                value={dimFormula}
                onChange={(e) => setDimFormula(e.target.value)}
                placeholder="VD: v = sqrt(2*g*h)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                'v = sqrt(2*g*h)',
                'T = 2*pi*sqrt(l/g)',
                'F = m*v^2/r',
                'P = I^2*R',
                'f = 1/(2*pi*sqrt(L*C))',
                'E = m*c^2',
              ].map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setDimFormula(ex)}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 font-mono text-[11px] cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>

            <div
              className={`rounded-xl border p-3 space-y-2 ${
                dimResult.ok && dimResult.homogeneous
                  ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50/80 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/30 text-rose-900 dark:text-rose-200'
              }`}
            >
              <div className="flex items-center gap-1.5 font-extrabold">
                {dimResult.ok && dimResult.homogeneous ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{dimResult.message}</span>
              </div>
              {dimResult.lhsLatex && dimResult.rhsLatex && (
                <div className="space-y-1 pt-1 text-[11px]">
                  <div className="rounded-lg bg-white/80 dark:bg-slate-900/70 px-2.5 py-1.5">
                    <strong>Vế trái: </strong>
                    <MathRenderer latex={dimResult.lhsLatex} />
                  </div>
                  <div className="rounded-lg bg-white/80 dark:bg-slate-900/70 px-2.5 py-1.5">
                    <strong>Vế phải: </strong>
                    <MathRenderer latex={dimResult.rhsLatex} />
                  </div>
                </div>
              )}
            </div>

            <div className="text-[10px] text-slate-500 leading-relaxed">
              <strong>Ký hiệu hỗ trợ:</strong>{' '}
              {Object.keys(DIM_SYMBOL_TABLE).slice(0, 28).join(', ')}...
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

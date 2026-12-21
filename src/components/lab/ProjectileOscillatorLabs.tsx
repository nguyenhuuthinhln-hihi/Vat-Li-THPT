import React, { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Pause, Play, RotateCcw } from 'lucide-react';
import { downloadCsv, drawCanvasArrow } from './labUtils';

const PLANETS = [
  { id: 'earth', label: 'Trái Đất (9,81)', g: 9.81 },
  { id: 'moon', label: 'Mặt Trăng (1,62)', g: 1.62 },
  { id: 'mars', label: 'Sao Hỏa (3,71)', g: 3.71 },
];

interface ProjSample {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  v: number;
}

/**
 * Mô phỏng 1: Ném xiên & Quỹ đạo (60fps HTML5 Canvas)
 * Chỉnh v0, góc alpha, độ cao h, g (Trái Đất/Mặt Trăng/Sao Hỏa), bật/tắt lực cản không khí.
 */
export const ProjectileLab: React.FC = () => {
  const [v0, setV0] = useState(28);
  const [angleDeg, setAngleDeg] = useState(45);
  const [h0, setH0] = useState(5);
  const [gravity, setGravity] = useState(9.81);
  const [airDrag, setAirDrag] = useState(false);
  const [dragCoeff, setDragCoeff] = useState(0.035);
  const [showVectors, setShowVectors] = useState(true);
  const [running, setRunning] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const samplesRef = useRef<ProjSample[]>([]);
  const [metrics, setMetrics] = useState({
    t: 0,
    x: 0,
    y: h0,
    v: v0,
    hMax: h0,
    range: 0,
    flightTime: 0,
  });

  // Reset simulation whenever parameters change
  useEffect(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const vx0 = v0 * Math.cos(rad);
    const vy0 = v0 * Math.sin(rad);

    // Precompute ideal trajectory (no air drag) for comparison & auto-scaling
    const tFlightIdeal = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gravity * h0)) / gravity;
    const idealPoints: Array<{ x: number; y: number }> = [];
    const N = 160;
    let maxX = 20;
    let maxY = Math.max(15, h0 + 5);
    for (let i = 0; i <= N; i++) {
      const ti = (tFlightIdeal * i) / N;
      const xi = vx0 * ti;
      const yi = Math.max(0, h0 + vy0 * ti - 0.5 * gravity * ti * ti);
      idealPoints.push({ x: xi, y: yi });
      if (xi > maxX) maxX = xi;
      if (yi > maxY) maxY = yi;
    }

    // Live simulation state
    let t = 0;
    let x = 0;
    let y = h0;
    let vx = vx0;
    let vy = vy0;
    let landed = false;
    let hMax = h0;
    const trail: ProjSample[] = [{ t: 0, x, y, vx, vy, v: v0 }];
    samplesRef.current = trail;

    let rafId = 0;
    let lastTs = performance.now();
    let lastMetricTs = 0;

    const stepPhysics = (dt: number) => {
      if (landed) return;
      const subSteps = 6;
      const subDt = dt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        const speed = Math.hypot(vx, vy);
        const ax = airDrag ? -dragCoeff * speed * vx : 0;
        const ay = -gravity + (airDrag ? -dragCoeff * speed * vy : 0);
        vx += ax * subDt;
        vy += ay * subDt;
        x += vx * subDt;
        y += vy * subDt;
        t += subDt;
        if (y > hMax) hMax = y;
        if (y <= 0 && t > 0.02) {
          y = 0;
          landed = true;
          break;
        }
      }
      trail.push({ t, x, y, vx, vy, v: Math.hypot(vx, vy) });
      if (trail.length > 1500) trail.shift();
    };

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(240, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const padL = 46;
      const padR = 24;
      const padT = 24;
      const padB = 36;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      const worldW = Math.max(maxX * 1.12, 10);
      const worldH = Math.max(maxY * 1.2, 10);
      const scale = Math.min(plotW / worldW, plotH / worldH);

      const toPxX = (wx: number) => padL + wx * scale;
      const toPxY = (wy: number) => h - padB - wy * scale;

      // Grid
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.15)';
      ctx.lineWidth = 1;
      const gridStep = Math.pow(10, Math.floor(Math.log10(worldW / 5))) * 2;
      const step = Math.max(1, gridStep);
      ctx.font = '10px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';

      for (let gx = 0; gx <= worldW; gx += step) {
        const px = toPxX(gx);
        ctx.beginPath();
        ctx.moveTo(px, padT);
        ctx.lineTo(px, h - padB);
        ctx.stroke();
        ctx.fillText(`${Math.round(gx)}m`, px - 8, h - padB + 16);
      }
      for (let gy = 0; gy <= worldH; gy += step) {
        const py = toPxY(gy);
        ctx.beginPath();
        ctx.moveTo(padL, py);
        ctx.lineTo(w - padR, py);
        ctx.stroke();
        ctx.fillText(`${Math.round(gy)}m`, 6, py + 3);
      }

      // Ground
      ctx.strokeStyle = isDark ? '#334155' : '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padL, toPxY(0));
      ctx.lineTo(w - padR, toPxY(0));
      ctx.stroke();

      // Launch pedestal
      if (h0 > 0) {
        ctx.fillStyle = isDark ? '#1e293b' : '#cbd5e1';
        ctx.fillRect(padL - 10, toPxY(h0), 20, toPxY(0) - toPxY(h0));
      }

      // Ideal dashed trajectory (always visible when air drag enabled, subtle otherwise)
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = airDrag
        ? isDark
          ? 'rgba(148,163,184,0.45)'
          : 'rgba(100,116,139,0.5)'
        : isDark
          ? 'rgba(99,102,241,0.35)'
          : 'rgba(79,70,229,0.28)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      idealPoints.forEach((pt, i) => {
        const px = toPxX(pt.x);
        const py = toPxY(pt.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();

      // Actual live trail
      ctx.strokeStyle = airDrag ? '#f97316' : '#4f46e5';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      trail.forEach((pt, i) => {
        const px = toPxX(pt.x);
        const py = toPxY(pt.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Projectile ball
      const bx = toPxX(x);
      const by = toPxY(y);
      ctx.beginPath();
      ctx.arc(bx, by, 7, 0, Math.PI * 2);
      ctx.fillStyle = airDrag ? '#f97316' : '#4f46e5';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // Vectors
      if (showVectors && !landed) {
        const vScale = Math.min(2.6, 55 / Math.max(10, v0));
        drawCanvasArrow(ctx, bx, by, bx + vx * vScale, by - vy * vScale, '#10b981', 'v');
        drawCanvasArrow(ctx, bx, by, bx + vx * vScale, by, '#0ea5e9', 'vx', 1.6);
        drawCanvasArrow(ctx, bx, by, bx, by - vy * vScale, '#a855f7', 'vy', 1.6);
        drawCanvasArrow(ctx, bx, by, bx, by + gravity * 3.5, '#ef4444', 'g', 2);
        if (airDrag) {
          const speed = Math.hypot(vx, vy);
          const fdx = -dragCoeff * speed * vx * 6;
          const fdy = -dragCoeff * speed * vy * 6;
          drawCanvasArrow(ctx, bx, by, bx + fdx, by - fdy, '#f59e0b', 'Fc', 1.8);
        }
      }

      // Legend top right
      ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
      ctx.fillText(
        airDrag ? '— Có lực cản (cam)  --- Lí tưởng (nét đứt)' : '— Quỹ đạo parabol lí tưởng',
        Math.max(padL, w - 260),
        18,
      );
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      if (running && !landed) {
        stepPhysics(dt);
      }
      draw();
      if (now - lastMetricTs > 80 || landed) {
        lastMetricTs = now;
        setMetrics({
          t,
          x,
          y,
          v: Math.hypot(vx, vy),
          hMax,
          range: x,
          flightTime: t,
        });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [v0, angleDeg, h0, gravity, airDrag, dragCoeff, showVectors, running, resetTick]);

  const handleExportCsv = () => {
    const rows = samplesRef.current.map((s) => [
      s.t.toFixed(3),
      s.x.toFixed(3),
      s.y.toFixed(3),
      s.vx.toFixed(3),
      s.vy.toFixed(3),
      s.v.toFixed(3),
    ]);
    downloadCsv('nem-xien-quy-dao.csv', ['t (s)', 'x (m)', 'y (m)', 'vx (m/s)', 'vy (m/s)', 'v (m/s)'], rows);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              1. Ném xiên &amp; Quỹ đạo (60fps)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Tạm dừng' : 'Chạy'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(true);
                  setResetTick((k) => k + 1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Ném lại
              </button>
              <button
                type="button"
                onClick={() => setShowVectors((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  showVectors
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {showVectors ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                Vectơ
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .CSV
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="w-full h-[340px] sm:h-[380px] block" />
        </div>

        {/* Live Telemetry */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { label: 'Thời gian t', val: `${metrics.t.toFixed(2)} s` },
            { label: 'Tầm xa x', val: `${metrics.x.toFixed(2)} m` },
            { label: 'Độ cao y', val: `${metrics.y.toFixed(2)} m` },
            { label: 'Độ cao cực đại', val: `${metrics.hMax.toFixed(2)} m` },
            { label: 'Tốc độ v', val: `${metrics.v.toFixed(2)} m/s` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <div className="text-[10px] font-semibold text-slate-500">{item.label}</div>
              <div className="text-sm font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                {item.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Thông số Ném xiên
        </h3>

        <div className="space-y-3 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between font-bold">
              <span>Vận tốc đầu v₀</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{v0} m/s</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={v0}
              onChange={(e) => setV0(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between font-bold">
              <span>Góc ném α</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{angleDeg}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={85}
              step={1}
              value={angleDeg}
              onChange={(e) => setAngleDeg(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between font-bold">
              <span>Độ cao ban đầu h</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{h0} m</span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={h0}
              onChange={(e) => setH0(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </label>

          <div className="space-y-1.5">
            <div className="flex justify-between font-bold">
              <span>Gia tốc trọng trường g</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{gravity.toFixed(2)} m/s²</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {PLANETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setGravity(p.g)}
                  className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    Math.abs(gravity - p.g) < 0.05
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {p.label.split(' ')[0]} {p.label.split(' ')[1]}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={1}
              max={25}
              step={0.1}
              value={gravity}
              onChange={(e) => setGravity(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Bật lực cản không khí (F_c ∝ v²)
              </span>
              <input
                type="checkbox"
                checked={airDrag}
                onChange={(e) => setAirDrag(e.target.checked)}
                className="w-4 h-4 accent-orange-500"
              />
            </label>
            {airDrag && (
              <label className="block space-y-1">
                <div className="flex justify-between font-semibold text-orange-600 dark:text-orange-400">
                  <span>Hệ số cản k/m</span>
                  <span className="font-mono">{dragCoeff.toFixed(3)} m⁻¹</span>
                </div>
                <input
                  type="range"
                  min={0.005}
                  max={0.1}
                  step={0.005}
                  value={dragCoeff}
                  onChange={(e) => setDragCoeff(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </label>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

interface OscSample {
  t: number;
  x: number;
  v: number;
  a: number;
  ke: number;
  pe: number;
}

/**
 * Mô phỏng 2: Con lắc lò xo & Con lắc đơn (60fps)
 * Đồ thị thời gian thực x(t), v(t), a(t) và cột bảo toàn cơ năng (W_đ, W_t, W).
 */
export const OscillatorLab: React.FC = () => {
  const [mode, setMode] = useState<'spring' | 'pendulum'>('spring');
  const [mass, setMass] = useState(1.0);
  const [springK, setSpringK] = useState(25);
  const [amplitude, setAmplitude] = useState(0.25); // m
  const [lengthL, setLengthL] = useState(1.2); // m
  const [angle0Deg, setAngle0Deg] = useState(25);
  const [damping, setDamping] = useState(0);
  const [showVectors, setShowVectors] = useState(true);
  const [running, setRunning] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const samplesRef = useRef<OscSample[]>([]);
  const [readout, setReadout] = useState({ T: 0, omega: 0, ke: 0, pe: 0, total: 0 });

  useEffect(() => {
    const g = 9.81;
    const omega = mode === 'spring' ? Math.sqrt(springK / mass) : Math.sqrt(g / lengthL);
    const period = (2 * Math.PI) / omega;

    let t = 0;
    let q = mode === 'spring' ? amplitude : (angle0Deg * Math.PI) / 180;
    let qDot = 0;
    const history: OscSample[] = [];
    samplesRef.current = history;

    let rafId = 0;
    let lastTs = performance.now();
    let lastUi = 0;

    const accel = (pos: number, vel: number) => {
      if (mode === 'spring') {
        return -(springK / mass) * pos - (damping / mass) * vel;
      }
      return -(g / lengthL) * Math.sin(pos) - damping * vel;
    };

    const computeEnergies = (pos: number, vel: number) => {
      if (mode === 'spring') {
        const ke = 0.5 * mass * vel * vel;
        const pe = 0.5 * springK * pos * pos;
        return { ke, pe };
      }
      const vLin = lengthL * vel;
      const ke = 0.5 * mass * vLin * vLin;
      const pe = mass * g * lengthL * (1 - Math.cos(pos));
      return { ke, pe };
    };

    const eMaxRef = Math.max(0.001, computeEnergies(q, 0).pe);

    const step = (dt: number) => {
      const sub = 6;
      const h = dt / sub;
      for (let i = 0; i < sub; i++) {
        // RK4
        const k1q = qDot;
        const k1v = accel(q, qDot);
        const k2q = qDot + 0.5 * h * k1v;
        const k2v = accel(q + 0.5 * h * k1q, k2q);
        const k3q = qDot + 0.5 * h * k2v;
        const k3v = accel(q + 0.5 * h * k2q, k3q);
        const k4q = qDot + h * k3v;
        const k4v = accel(q + h * k3q, k4q);
        q += (h / 6) * (k1q + 2 * k2q + 2 * k3q + k4q);
        qDot += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        t += h;
      }
      const aNow = accel(q, qDot);
      const { ke, pe } = computeEnergies(q, qDot);
      const xVal = mode === 'spring' ? q : lengthL * q;
      const vVal = mode === 'spring' ? qDot : lengthL * qDot;
      const aVal = mode === 'spring' ? aNow : lengthL * aNow;
      history.push({ t, x: xVal, v: vVal, a: aVal, ke, pe });
      if (history.length > 360) history.shift();
    };

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, rect.width);
      const h = Math.max(280, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.classList.contains('dark');
      ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const splitX = Math.min(w * 0.45, 310);

      // Divider
      ctx.strokeStyle = isDark ? '#1e293b' : '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, h - 12);
      ctx.stroke();

      const { ke, pe } = computeEnergies(q, qDot);
      const aNow = accel(q, qDot);

      // LEFT: Physical Oscillator + Energy Bars
      const animCenterX = splitX * 0.45;
      if (mode === 'spring') {
        const eqY = h * 0.48;
        const pxPerM = Math.min(260, (h * 0.3) / Math.max(0.15, amplitude));
        const bobY = eqY + q * pxPerM;
        const topY = 26;

        // Ceiling
        ctx.fillStyle = isDark ? '#334155' : '#94a3b8';
        ctx.fillRect(animCenterX - 36, topY - 6, 72, 6);

        // Zigzag Spring
        const coils = 12;
        const springLen = Math.max(30, bobY - 18 - topY);
        ctx.strokeStyle = isDark ? '#94a3b8' : '#475569';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(animCenterX, topY);
        for (let i = 1; i <= coils; i++) {
          const sy = topY + (springLen * i) / (coils + 1);
          const sx = animCenterX + (i % 2 === 0 ? -12 : 12);
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(animCenterX, bobY - 18);
        ctx.stroke();

        // Equilibrium dashed line
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isDark ? 'rgba(99,102,241,0.4)' : 'rgba(79,70,229,0.4)';
        ctx.beginPath();
        ctx.moveTo(animCenterX - 48, eqY);
        ctx.lineTo(animCenterX + 48, eqY);
        ctx.stroke();
        ctx.restore();

        // Mass block
        ctx.fillStyle = '#4f46e5';
        ctx.fillRect(animCenterX - 18, bobY - 18, 36, 36);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText(`${mass.toFixed(1)}kg`, animCenterX - 15, bobY + 4);

        if (showVectors) {
          drawCanvasArrow(ctx, animCenterX + 26, bobY, animCenterX + 26, bobY + qDot * 28, '#10b981', 'v');
          drawCanvasArrow(ctx, animCenterX - 26, bobY, animCenterX - 26, bobY + aNow * 4, '#ef4444', 'F');
        }
      } else {
        const pivotX = animCenterX;
        const pivotY = 34;
        const rodPx = Math.min(h * 0.62, 190);
        const bobX = pivotX + rodPx * Math.sin(q);
        const bobY = pivotY + rodPx * Math.cos(q);

        ctx.fillStyle = isDark ? '#334155' : '#94a3b8';
        ctx.fillRect(pivotX - 36, pivotY - 6, 72, 6);

        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.3)' : 'rgba(100,116,139,0.35)';
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX, pivotY + rodPx + 20);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = isDark ? '#cbd5e1' : '#334155';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bobX, bobY, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#4f46e5';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        if (showVectors) {
          const tx = Math.cos(q);
          const ty = -Math.sin(q);
          const vScale = lengthL * qDot * 26;
          drawCanvasArrow(ctx, bobX, bobY, bobX + tx * vScale, bobY + ty * vScale, '#10b981', 'v');
          const fScale = lengthL * aNow * 7;
          drawCanvasArrow(ctx, bobX, bobY, bobX + tx * fScale, bobY + ty * fScale, '#ef4444', 'Ft');
        }
      }

      // Energy Bars (between animation and divider)
      const barAreaX = splitX - 88;
      const barBaseY = h - 38;
      const barMaxH = h - 90;
      const bars = [
        { label: 'Wđ', val: ke, color: '#10b981' },
        { label: 'Wt', val: pe, color: '#f59e0b' },
        { label: 'W', val: ke + pe, color: '#6366f1' },
      ];
      ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
      bars.forEach((b, idx) => {
        const bx = barAreaX + idx * 26;
        const bh = Math.min(barMaxH, (b.val / eMaxRef) * barMaxH);
        ctx.fillStyle = isDark ? 'rgba(30,41,59,0.8)' : 'rgba(226,232,240,0.8)';
        ctx.fillRect(bx, barBaseY - barMaxH, 18, barMaxH);
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, barBaseY - bh, 18, bh);
        ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
        ctx.fillText(b.label, bx + 2, barBaseY + 14);
      });

      // RIGHT: Real-time x(t), v(t), a(t) oscilloscope
      const gx0 = splitX + 18;
      const gw = w - gx0 - 16;
      const midY = h * 0.52;
      const plotHalfH = h * 0.36;

      ctx.strokeStyle = isDark ? '#334155' : '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx0, midY);
      ctx.lineTo(gx0 + gw, midY);
      ctx.stroke();

      const maxXNorm = Math.max(0.05, mode === 'spring' ? amplitude : lengthL * ((angle0Deg * Math.PI) / 180));
      const maxVNorm = maxXNorm * omega;
      const maxANorm = maxXNorm * omega * omega;

      const drawSeries = (getter: (s: OscSample) => number, norm: number, color: string) => {
        if (history.length < 2) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        history.forEach((s, idx) => {
          const px = gx0 + (idx / 360) * gw;
          const py = midY - Math.max(-1, Math.min(1, getter(s) / norm)) * plotHalfH;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      };

      drawSeries((s) => s.x, maxXNorm, '#6366f1');
      drawSeries((s) => s.v, maxVNorm, '#10b981');
      drawSeries((s) => s.a, maxANorm, '#ef4444');

      ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = '#6366f1';
      ctx.fillText('— x(t)', gx0, 20);
      ctx.fillStyle = '#10b981';
      ctx.fillText('— v(t)', gx0 + 54, 20);
      ctx.fillStyle = '#ef4444';
      ctx.fillText('— a(t)', gx0 + 108, 20);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - lastTs) / 1000);
      lastTs = now;
      if (running) step(dt);
      draw();
      if (now - lastUi > 100) {
        lastUi = now;
        const { ke, pe } = computeEnergies(q, qDot);
        setReadout({ T: period, omega, ke, pe, total: ke + pe });
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [mode, mass, springK, amplitude, lengthL, angle0Deg, damping, showVectors, running, resetTick]);

  const handleExportCsv = () => {
    const rows = samplesRef.current.map((s) => [
      s.t.toFixed(3),
      s.x.toFixed(4),
      s.v.toFixed(4),
      s.a.toFixed(4),
      s.ke.toFixed(4),
      s.pe.toFixed(4),
      (s.ke + s.pe).toFixed(4),
    ]);
    downloadCsv(
      `con-lac-${mode}.csv`,
      ['t (s)', 'x (m)', 'v (m/s)', 'a (m/s2)', 'Wd (J)', 'Wt (J)', 'W (J)'],
      rows,
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              2. Con lắc Lò xo &amp; Con lắc Đơn — Đồ thị &amp; Cơ năng
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Tạm dừng' : 'Chạy'}
              </button>
              <button
                type="button"
                onClick={() => setResetTick((k) => k + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowVectors((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  showVectors
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {showVectors ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                Vectơ
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .CSV
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="w-full h-[340px] sm:h-[380px] block" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { label: 'Chu kì T', val: `${readout.T.toFixed(2)} s` },
            { label: 'Tần số góc ω', val: `${readout.omega.toFixed(2)} rad/s` },
            { label: 'Động năng Wđ', val: `${readout.ke.toFixed(3)} J` },
            { label: 'Thế năng Wt', val: `${readout.pe.toFixed(3)} J` },
            { label: 'Cơ năng W', val: `${readout.total.toFixed(3)} J` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2"
            >
              <div className="text-[10px] font-semibold text-slate-500">{item.label}</div>
              <div className="text-sm font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                {item.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 shadow-xs text-xs">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setMode('spring')}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              mode === 'spring'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Con lắc Lò xo
          </button>
          <button
            type="button"
            onClick={() => setMode('pendulum')}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              mode === 'pendulum'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Con lắc Đơn
          </button>
        </div>

        {mode === 'spring' ? (
          <div className="space-y-3">
            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Độ cứng lò xo k</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{springK} N/m</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={1}
                value={springK}
                onChange={(e) => setSpringK(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Khối lượng m</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{mass.toFixed(1)} kg</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={5}
                step={0.1}
                value={mass}
                onChange={(e) => setMass(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Biên độ A</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{(amplitude * 100).toFixed(0)} cm</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={0.4}
                step={0.01}
                value={amplitude}
                onChange={(e) => setAmplitude(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Chiều dài dây ℓ</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{lengthL.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={3.0}
                step={0.05}
                value={lengthL}
                onChange={(e) => setLengthL(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Biên độ góc α₀</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{angle0Deg}°</span>
              </div>
              <input
                type="range"
                min={5}
                max={75}
                step={1}
                value={angle0Deg}
                onChange={(e) => setAngle0Deg(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>
          </div>
        )}

        <label className="block space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex justify-between font-bold">
            <span>Hệ số tắt dần (ma sát)</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">{damping.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.05}
            value={damping}
            onChange={(e) => setDamping(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>
      </div>
    </div>
  );
};

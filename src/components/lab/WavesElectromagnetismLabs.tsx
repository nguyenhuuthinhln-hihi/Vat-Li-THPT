import React, { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { downloadCsv, drawCanvasArrow, wavelengthToRgb } from './labUtils';

/**
 * Mô phỏng 3: Giao thoa sóng & Khe Young (60fps HTML5 Canvas)
 * Chỉnh λ (380–750nm), a (mm), D (m) -> hiển thị sóng giao thoa + vân sáng/tối đúng dải màu quang phổ thực tế.
 */
export const YoungInterferenceLab: React.FC = () => {
  const [lambdaNm, setLambdaNm] = useState(550);
  const [slitAMm, setSlitAMm] = useState(1.0);
  const [screenDM, setScreenDM] = useState(2.0);
  const [showVectors, setShowVectors] = useState(true);
  const [running, setRunning] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rgb = wavelengthToRgb(lambdaNm);
  const fringeSpacingMm = ((lambdaNm * 1e-6) * (screenDM * 1000)) / slitAMm; // mm

  useEffect(() => {
    let phase = 0;
    let rafId = 0;
    let lastTs = performance.now();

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
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, w, h);

      const slitX = 74;
      const screenX = Math.max(slitX + 120, w - 165);
      const midY = h / 2;
      const slitGapPx = Math.min(72, Math.max(18, slitAMm * 24));
      const s1Y = midY - slitGapPx / 2;
      const s2Y = midY + slitGapPx / 2;

      // Animated circular wavefronts from S1 & S2
      const wavePx = Math.max(14, (lambdaNm / 550) * 24);
      const maxR = screenX - slitX + 20;
      ctx.save();
      ctx.beginPath();
      ctx.rect(slitX, 0, screenX - slitX, h);
      ctx.clip();

      for (const sy of [s1Y, s2Y]) {
        const startR = (((phase * wavePx) % wavePx) + wavePx) % wavePx;
        for (let r = startR; r < maxR; r += wavePx) {
          if (r <= 0.5) continue;
          const alpha = Math.max(0.06, 0.52 * (1 - r / maxR));
          ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(slitX, sy, r, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Barrier with two slits
      ctx.fillStyle = '#334155';
      ctx.fillRect(slitX - 4, 0, 8, s1Y - 4);
      ctx.fillRect(slitX - 4, s1Y + 4, 8, slitGapPx - 8);
      ctx.fillRect(slitX - 4, s2Y + 4, 8, h - (s2Y + 4));

      // Slit markers
      ctx.fillStyle = rgb.hex;
      ctx.beginPath();
      ctx.arc(slitX, s1Y, 4, 0, Math.PI * 2);
      ctx.arc(slitX, s2Y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('S₁', slitX - 24, s1Y + 4);
      ctx.fillText('S₂', slitX - 24, s2Y + 4);

      // Interference Screen (band of actual spectral RGB fringes)
      const bandX = screenX;
      const bandW = 54;
      const halfSpanMm = 6.0; // screen shows x in [-6mm, +6mm]
      for (let py = 12; py < h - 12; py++) {
        const xMm = ((midY - py) / (h / 2 - 12)) * halfSpanMm;
        const deltaPhi = (Math.PI * xMm) / Math.max(0.05, fringeSpacingMm);
        const intensity = Math.pow(Math.cos(deltaPhi), 2);
        // Subtle single-slit diffraction envelope
        const env = Math.exp(-Math.pow(xMm / 7.5, 2));
        const val = intensity * (0.25 + 0.75 * env);
        ctx.fillStyle = `rgb(${Math.round(rgb.r * val)}, ${Math.round(rgb.g * val)}, ${Math.round(rgb.b * val)})`;
        ctx.fillRect(bandX, py, bandW, 1.5);
      }

      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bandX, 12, bandW, h - 24);

      // Intensity Curve I(x) on far right
      const graphX0 = bandX + bandW + 10;
      const graphW = w - graphX0 - 14;
      if (graphW > 30) {
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(graphX0, 12);
        ctx.lineTo(graphX0, h - 12);
        ctx.stroke();

        ctx.strokeStyle = rgb.hex;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let py = 12; py <= h - 12; py += 2) {
          const xMm = ((midY - py) / (h / 2 - 12)) * halfSpanMm;
          const deltaPhi = (Math.PI * xMm) / Math.max(0.05, fringeSpacingMm);
          const intensity = Math.pow(Math.cos(deltaPhi), 2);
          const gx = graphX0 + intensity * graphW;
          if (py === 12) ctx.moveTo(gx, py);
          else ctx.lineTo(gx, py);
        }
        ctx.stroke();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 10px ui-sans-serif, system-ui, sans-serif';
        ctx.fillText('I(x)', graphX0 + 4, 24);
      }

      // Ray vectors to first bright fringe k = 1
      if (showVectors) {
        const yFirstBright = midY - (fringeSpacingMm / halfSpanMm) * (h / 2 - 12);
        const clampedY = Math.max(24, Math.min(h - 24, yFirstBright));
        drawCanvasArrow(ctx, slitX, s1Y, bandX - 2, clampedY, '#38bdf8', 'r₁', 1.6);
        drawCanvasArrow(ctx, slitX, s2Y, bandX - 2, clampedY, '#f59e0b', 'r₂', 1.6);
        // Central fringe marker
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px ui-monospace, monospace';
        ctx.fillText('k=0', bandX + 4, midY + 3);
      }

      // Top overlay badge
      ctx.fillStyle = isDark ? 'rgba(15,23,42,0.82)' : 'rgba(15,23,42,0.78)';
      ctx.fillRect(10, 10, 215, 24);
      ctx.fillStyle = rgb.hex;
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.fillText(`λ=${lambdaNm}nm (${rgb.colorName}) · i=${fringeSpacingMm.toFixed(2)}mm`, 16, 26);
    };

    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(0.04, (now - lastTs) / 1000));
      lastTs = now;
      if (running) phase += dt * 1.4;
      draw();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [lambdaNm, slitAMm, screenDM, showVectors, running, resetTick, rgb.r, rgb.g, rgb.b, rgb.hex, rgb.colorName, fringeSpacingMm]);

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [];
    for (let x = -6; x <= 6.001; x += 0.1) {
      const I = Math.pow(Math.cos((Math.PI * x) / Math.max(0.05, fringeSpacingMm)), 2);
      rows.push([x.toFixed(2), I.toFixed(4)]);
    }
    downloadCsv('giao-thoa-khe-young.csv', ['x (mm)', 'I / I0'], rows);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              3. Giao thoa Sóng &amp; Khe Young (Quang phổ thực tế)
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
                  setLambdaNm(550);
                  setSlitAMm(1.0);
                  setScreenDM(2.0);
                  setResetTick((k) => k + 1);
                }}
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
                Tia r₁, r₂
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

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: 'Màu quang phổ', val: `${rgb.colorName} (${lambdaNm} nm)` },
            { label: 'Khoảng vân i = λD/a', val: `${fringeSpacingMm.toFixed(3)} mm` },
            { label: 'Vân sáng bậc 1', val: `±${fringeSpacingMm.toFixed(2)} mm` },
            { label: 'Vân tối thứ 1', val: `±${(fringeSpacingMm / 2).toFixed(2)} mm` },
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
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
          Thông số Khe Young
        </h3>

        <label className="block space-y-1.5">
          <div className="flex justify-between font-bold">
            <span>Bước sóng ánh sáng λ</span>
            <span className="font-mono" style={{ color: rgb.hex }}>
              {lambdaNm} nm ({rgb.colorName})
            </span>
          </div>
          <input
            type="range"
            min={380}
            max={750}
            step={5}
            value={lambdaNm}
            onChange={(e) => setLambdaNm(Number(e.target.value))}
            className="w-full"
          />
          <div
            className="h-2.5 rounded-full w-full"
            style={{
              background:
                'linear-gradient(90deg, #7c3aed 0%, #2563eb 22%, #06b6d4 35%, #22c55e 50%, #eab308 65%, #f97316 80%, #dc2626 100%)',
            }}
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Khoảng cách 2 khe a</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">{slitAMm.toFixed(2)} mm</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={3.0}
            step={0.05}
            value={slitAMm}
            onChange={(e) => setSlitAMm(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Khoảng cách tới màn D</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">{screenDM.toFixed(2)} m</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={4.0}
            step={0.1}
            value={screenDM}
            onChange={(e) => setScreenDM(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </label>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
          <div className="font-bold text-slate-600 dark:text-slate-300">Chọn nhanh vạch phổ:</div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Tím 410nm', nm: 410 },
              { label: 'Lam 486nm', nm: 486 },
              { label: 'Lục 532nm', nm: 532 },
              { label: 'Vàng Na 589nm', nm: 589 },
              { label: 'Đỏ He-Ne 633nm', nm: 633 },
            ].map((p) => (
              <button
                key={p.nm}
                type="button"
                onClick={() => setLambdaNm(p.nm)}
                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-[11px] font-bold cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface PointCharge {
  id: string;
  x: number; // normalized [0.05, 0.95]
  y: number; // normalized [0.05, 0.95]
  q: number; // +1 or -1
}

/**
 * Mô phỏng 4: Điện trường (Đặt/kéo điện tích vẽ đường sức) & Lực Lorentz (Hạt mang điện trong từ trường B)
 */
export const FieldLorentzLab: React.FC = () => {
  const [subTab, setSubTab] = useState<'field' | 'lorentz'>('field');

  // --- Sub-mode A: Electric Field ---
  const [charges, setCharges] = useState<PointCharge[]>([
    { id: 'c1', x: 0.34, y: 0.5, q: 1 },
    { id: 'c2', x: 0.66, y: 0.5, q: -1 },
  ]);
  const [nextChargeSign, setNextChargeSign] = useState<1 | -1>(1);
  const [showVectors, setShowVectors] = useState(true);
  const draggingIdRef = useRef<string | null>(null);
  const fieldCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // --- Sub-mode B: Lorentz Force ---
  const [chargeSign, setChargeSign] = useState<1 | -1>(1);
  const [speedV, setSpeedV] = useState(140);
  const [bField, setBField] = useState(1.2); // Tesla (positive = into screen)
  const [massRatio, setMassRatio] = useState(1.0);
  const [running, setRunning] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const lorentzCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lorentzTrailRef = useRef<Array<{ t: number; x: number; y: number; vx: number; vy: number }>>([]);

  // Render Electric Field
  useEffect(() => {
    if (subTab !== 'field') return;
    const canvas = fieldCanvasRef.current;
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

    const pxCharges = charges.map((c) => ({ x: c.x * w, y: c.y * h, q: c.q, id: c.id }));

    const fieldAt = (x: number, y: number) => {
      let ex = 0;
      let ey = 0;
      for (const c of pxCharges) {
        const dx = x - c.x;
        const dy = y - c.y;
        const r2 = dx * dx + dy * dy + 25;
        const r = Math.sqrt(r2);
        const mag = (c.q * 6000) / r2;
        ex += mag * (dx / r);
        ey += mag * (dy / r);
      }
      return { ex, ey };
    };

    // Draw vector grid if showVectors
    if (showVectors) {
      const step = 36;
      for (let gx = 20; gx < w - 12; gx += step) {
        for (let gy = 20; gy < h - 12; gy += step) {
          const { ex, ey } = fieldAt(gx, gy);
          const mag = Math.hypot(ex, ey);
          if (mag < 0.01) continue;
          const len = Math.min(18, 5 + Math.log10(1 + mag * 3) * 8);
          drawCanvasArrow(
            ctx,
            gx,
            gy,
            gx + (ex / mag) * len,
            gy + (ey / mag) * len,
            isDark ? 'rgba(148,163,184,0.35)' : 'rgba(100,116,139,0.38)',
            undefined,
            1.2,
          );
        }
      }
    }

    // Draw field lines seeded around charges
    const traceLine = (sx: number, sy: number, dir: 1 | -1) => {
      ctx.beginPath();
      let cx = sx;
      let cy = sy;
      ctx.moveTo(cx, cy);
      for (let step = 0; step < 260; step++) {
        const { ex, ey } = fieldAt(cx, cy);
        const mag = Math.hypot(ex, ey);
        if (mag < 1e-4) break;
        cx += dir * (ex / mag) * 4.2;
        cy += dir * (ey / mag) * 4.2;
        ctx.lineTo(cx, cy);
        if (cx < -10 || cx > w + 10 || cy < -10 || cy > h + 10) break;
        let hitCharge = false;
        for (const c of pxCharges) {
          if (Math.hypot(cx - c.x, cy - c.y) < 12) {
            hitCharge = true;
            break;
          }
        }
        if (hitCharge) break;
      }
      ctx.stroke();
    };

    ctx.strokeStyle = isDark ? 'rgba(99,102,241,0.75)' : 'rgba(79,70,229,0.68)';
    ctx.lineWidth = 1.6;
    const raysPerCharge = 14;
    for (const c of pxCharges) {
      const dir: 1 | -1 = c.q > 0 ? 1 : -1;
      for (let i = 0; i < raysPerCharge; i++) {
        const ang = (i / raysPerCharge) * Math.PI * 2;
        traceLine(c.x + Math.cos(ang) * 14, c.y + Math.sin(ang) * 14, dir);
      }
    }

    // Draw charge spheres
    for (const c of pxCharges) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 13, 0, Math.PI * 2);
      ctx.fillStyle = c.q > 0 ? '#ef4444' : '#3b82f6';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px ui-sans-serif, system-ui, sans-serif';
      ctx.fillText(c.q > 0 ? '+' : '−', c.x - 4.5, c.y + 5);
    }
  }, [subTab, charges, showVectors]);

  // Pointer handlers for Electric Field canvas (drag existing or click to add)
  const handleFieldPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = fieldCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;

    const hit = charges.find(
      (c) => Math.hypot((c.x - nx) * rect.width, (c.y - ny) * rect.height) < 22,
    );
    if (hit) {
      draggingIdRef.current = hit.id;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } else if (charges.length < 10) {
      setCharges((prev) => [
        ...prev,
        { id: `c-${Date.now()}`, x: Math.max(0.05, Math.min(0.95, nx)), y: Math.max(0.05, Math.min(0.95, ny)), q: nextChargeSign },
      ]);
    }
  };

  const handleFieldPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingIdRef.current) return;
    const canvas = fieldCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    const id = draggingIdRef.current;
    setCharges((prev) => prev.map((c) => (c.id === id ? { ...c, x: nx, y: ny } : c)));
  };

  const handleFieldPointerUp = () => {
    draggingIdRef.current = null;
  };

  // Lorentz Force 60fps Simulation
  useEffect(() => {
    if (subTab !== 'lorentz') return;

    let t = 0;
    let x = 70;
    let y = 190;
    let vx = speedV;
    let vy = 0;
    const trail: Array<{ t: number; x: number; y: number; vx: number; vy: number }> = [
      { t: 0, x, y, vx, vy },
    ];
    lorentzTrailRef.current = trail;

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.03, (now - lastTs) / 1000);
      lastTs = now;

      const canvas = lorentzCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = window.devicePixelRatio || 1;
          const rect = canvas.getBoundingClientRect();
          const w = Math.max(320, rect.width);
          const h = Math.max(280, rect.height);
          if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            y = h * 0.52;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const fieldStartX = w * 0.28;
          if (running) {
            const sub = 8;
            const sh = dt / sub;
            for (let i = 0; i < sub; i++) {
              // Uniform B region starts at fieldStartX
              const inB = x >= fieldStartX;
              const omegaC = inB ? (chargeSign * bField * 1.45) / massRatio : 0;
              // F = q (v x B) with B along +z (into screen -> screen coordinates: x right, y down, z into screen)
              // v x B = (vy*Bz, -vx*Bz) -> ax = omegaC * vy, ay = -omegaC * vx
              const ax = omegaC * vy;
              const ay = -omegaC * vx;
              vx += ax * sh;
              vy += ay * sh;
              // Keep speed strictly constant in pure magnetic field
              const curV = Math.hypot(vx, vy);
              if (curV > 0) {
                vx = (vx / curV) * speedV;
                vy = (vy / curV) * speedV;
              }
              x += vx * sh;
              y += vy * sh;
              t += sh;
            }
            trail.push({ t, x, y, vx, vy });
            if (trail.length > 700) trail.shift();
            if (x < -40 || x > w + 40 || y < -40 || y > h + 40) {
              x = 40;
              y = h * 0.52;
              vx = speedV;
              vy = 0;
              t = 0;
              trail.length = 0;
            }
          }

          const isDark = document.documentElement.classList.contains('dark');
          ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
          ctx.fillRect(0, 0, w, h);

          // B-field zone
          ctx.fillStyle = isDark ? 'rgba(14,165,233,0.08)' : 'rgba(14,165,233,0.1)';
          ctx.fillRect(fieldStartX, 10, w - fieldStartX - 10, h - 20);
          ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.4)' : 'rgba(2,132,199,0.45)';
          ctx.setLineDash([6, 4]);
          ctx.strokeRect(fieldStartX, 10, w - fieldStartX - 10, h - 20);
          ctx.setLineDash([]);

          // Draw B field symbols (× into page, • out of page)
          ctx.fillStyle = isDark ? 'rgba(56,189,248,0.45)' : 'rgba(2,132,199,0.5)';
          ctx.font = 'bold 13px ui-monospace, monospace';
          for (let gx = fieldStartX + 24; gx < w - 20; gx += 44) {
            for (let gy = 34; gy < h - 20; gy += 44) {
              ctx.fillText(bField >= 0 ? '⊗' : '⊙', gx, gy);
            }
          }

          // Trail
          ctx.strokeStyle = chargeSign > 0 ? '#ef4444' : '#3b82f6';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();

          // Particle
          ctx.beginPath();
          ctx.arc(x, y, 8, 0, Math.PI * 2);
          ctx.fillStyle = chargeSign > 0 ? '#ef4444' : '#3b82f6';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          if (showVectors) {
            drawCanvasArrow(ctx, x, y, x + (vx / speedV) * 42, y + (vy / speedV) * 42, '#10b981', 'v');
            if (x >= fieldStartX && Math.abs(bField) > 0.05) {
              const sgn = Math.sign(chargeSign * bField);
              const fx = sgn * (vy / speedV) * 40;
              const fy = -sgn * (vx / speedV) * 40;
              drawCanvasArrow(ctx, x, y, x + fx, y + fy, '#f59e0b', 'FL');
            }
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [subTab, chargeSign, speedV, bField, massRatio, running, showVectors, resetTick]);

  const larmorRadius = Math.abs(bField) > 0.05 ? (massRatio * speedV) / (Math.abs(bField) * 1.45) : Infinity;

  const handleExportCsv = () => {
    if (subTab === 'field') {
      const rows = charges.map((c, idx) => [idx + 1, c.x.toFixed(3), c.y.toFixed(3), c.q]);
      downloadCsv('dien-truong-dien-tich.csv', ['STT', 'x_norm', 'y_norm', 'q (e)'], rows);
    } else {
      const rows = lorentzTrailRef.current.map((p) => [
        p.t.toFixed(3),
        p.x.toFixed(2),
        p.y.toFixed(2),
        p.vx.toFixed(2),
        p.vy.toFixed(2),
      ]);
      downloadCsv('luc-lorentz-quy-dao.csv', ['t (s)', 'x (px)', 'y (px)', 'vx', 'vy'], rows);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              4. {subTab === 'field' ? 'Đường sức Điện trường (Click thêm / Kéo điện tích)' : 'Quỹ đạo Hạt mang điện — Lực Lorentz'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {subTab === 'lorentz' && (
                <>
                  <button
                    type="button"
                    onClick={() => setRunning((r) => !r)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {running ? 'Dừng' : 'Bắn'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetTick((k) => k + 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Bắn lại
                  </button>
                </>
              )}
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .CSV
              </button>
            </div>
          </div>

          {subTab === 'field' ? (
            <canvas
              ref={fieldCanvasRef}
              onPointerDown={handleFieldPointerDown}
              onPointerMove={handleFieldPointerMove}
              onPointerUp={handleFieldPointerUp}
              className="w-full h-[340px] sm:h-[380px] block cursor-crosshair touch-none"
            />
          ) : (
            <canvas ref={lorentzCanvasRef} className="w-full h-[340px] sm:h-[380px] block" />
          )}
        </div>
      </div>

      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 shadow-xs text-xs">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setSubTab('field')}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              subTab === 'field' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Điện trường E
          </button>
          <button
            type="button"
            onClick={() => setSubTab('lorentz')}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              subTab === 'lorentz' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Lực Lorentz B
          </button>
        </div>

        {subTab === 'field' ? (
          <div className="space-y-3">
            <p className="text-slate-500 dark:text-slate-400">
              Nhấp vào vùng trống để đặt thêm điện tích (tối đa 10), hoặc <strong>kéo trực tiếp</strong> điện tích để quan sát đường sức điện trường thay đổi tức thì.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNextChargeSign(1)}
                className={`inline-flex items-center justify-center gap-1 py-2 rounded-xl border font-bold cursor-pointer ${
                  nextChargeSign === 1
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> Đặt điện tích +q
              </button>
              <button
                type="button"
                onClick={() => setNextChargeSign(-1)}
                className={`inline-flex items-center justify-center gap-1 py-2 rounded-xl border font-bold cursor-pointer ${
                  nextChargeSign === -1
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <Plus className="w-3.5 h-3.5" /> Đặt điện tích −q
              </button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="font-bold">Cấu hình mẫu:</div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCharges([
                      { id: 'd1', x: 0.34, y: 0.5, q: 1 },
                      { id: 'd2', x: 0.66, y: 0.5, q: -1 },
                    ])
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  Lưỡng cực (+ −)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCharges([
                      { id: 's1', x: 0.34, y: 0.5, q: 1 },
                      { id: 's2', x: 0.66, y: 0.5, q: 1 },
                    ])
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  Cùng dấu (+ +)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCharges([
                      { id: 'q1', x: 0.35, y: 0.32, q: 1 },
                      { id: 'q2', x: 0.65, y: 0.32, q: -1 },
                      { id: 'q3', x: 0.35, y: 0.68, q: -1 },
                      { id: 'q4', x: 0.65, y: 0.68, q: 1 },
                    ])
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  Tứ cực
                </button>
                <button
                  type="button"
                  onClick={() => setCharges([])}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-rose-600 border border-rose-200 dark:border-rose-500/30 font-bold cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Xóa hết
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChargeSign(1)}
                className={`py-2 rounded-xl border font-bold cursor-pointer ${
                  chargeSign === 1 ? 'bg-rose-600 text-white border-rose-600' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                Hạt dương (+q)
              </button>
              <button
                type="button"
                onClick={() => setChargeSign(-1)}
                className={`py-2 rounded-xl border font-bold cursor-pointer ${
                  chargeSign === -1 ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                Electron (−q)
              </button>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Cảm ứng từ B (⊗ dương / ⊙ âm)</span>
                <span className="font-mono text-sky-600 dark:text-sky-400">{bField.toFixed(2)} T</span>
              </div>
              <input
                type="range"
                min={-2.5}
                max={2.5}
                step={0.1}
                value={bField}
                onChange={(e) => setBField(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Vận tốc bắn v₀</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{speedV} đv</span>
              </div>
              <input
                type="range"
                min={60}
                max={240}
                step={10}
                value={speedV}
                onChange={(e) => setSpeedV(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between font-bold">
                <span>Khối lượng tương đối m</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{massRatio.toFixed(1)} m₀</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={massRatio}
                onChange={(e) => setMassRatio(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 space-y-1">
              <div className="font-bold text-slate-700 dark:text-slate-200">
                Bán kính quỹ đạo Larmor: R = mv / (|q|B)
              </div>
              <div className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400 text-sm">
                {Number.isFinite(larmorRadius) ? `${larmorRadius.toFixed(1)} px` : '∞ (Chuyển động thẳng)'}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

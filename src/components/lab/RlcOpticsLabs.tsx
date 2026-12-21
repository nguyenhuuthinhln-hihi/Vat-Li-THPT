import React, { useEffect, useRef, useState } from 'react';
import { Download, Eye, EyeOff, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import { downloadCsv, drawCanvasArrow } from './labUtils';

/**
 * Mô phỏng 5: Mạch điện RLC xoay chiều (60fps)
 * Chỉnh R, L, C, f -> vẽ giản đồ vectơ Fresnel quay, đồ thị u(t), i(t) và báo cộng hưởng điện.
 */
export const RlcAcLab: React.FC = () => {
  const [resR, setResR] = useState(60); // Ohm
  const [indLMh, setIndLMh] = useState(250); // mH
  const [capCUf, setCapCUf] = useState(40); // uF
  const [freqHz, setFreqHz] = useState(50); // Hz
  const [u0Volts, setU0Volts] = useState(220); // V
  const [showVectors, setShowVectors] = useState(true);
  const [running, setRunning] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const L = indLMh * 1e-3;
  const C = capCUf * 1e-6;
  const omega = 2 * Math.PI * freqHz;
  const zL = omega * L;
  const zC = 1 / Math.max(1e-9, omega * C);
  const zTotal = Math.sqrt(resR * resR + Math.pow(zL - zC, 2));
  const i0 = u0Volts / Math.max(1e-6, zTotal);
  const phiRad = Math.atan2(zL - zC, resR);
  const phiDeg = (phiRad * 180) / Math.PI;
  const cosPhi = Math.cos(phiRad);
  const fResonance = 1 / (2 * Math.PI * Math.sqrt(L * C));
  const isResonant = Math.abs(freqHz - fResonance) / fResonance < 0.03;
  const powerAvg = 0.5 * u0Volts * i0 * cosPhi;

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
      ctx.fillStyle = isDark ? '#0b1120' : '#f8fafc';
      ctx.fillRect(0, 0, w, h);

      const splitX = Math.min(w * 0.45, 290);
      ctx.strokeStyle = isDark ? '#1e293b' : '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, h - 12);
      ctx.stroke();

      // LEFT: Fresnel Phasor Diagram
      const cx = splitX * 0.5;
      const cy = h * 0.54;
      const maxRadius = Math.min(splitX * 0.38, h * 0.36);

      // Reference circle & axes
      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(100,116,139,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - maxRadius - 14, cy);
      ctx.lineTo(cx + maxRadius + 14, cy);
      ctx.moveTo(cx, cy - maxRadius - 14);
      ctx.lineTo(cx, cy + maxRadius + 14);
      ctx.stroke();

      const uR = i0 * resR;
      const uL = i0 * zL;
      const uC = i0 * zC;
      const maxU = Math.max(u0Volts, uR, uL, uC, 1);
      const uScale = maxRadius / maxU;

      // Rotating phasor angles (I along phase, U along phase + phiRad)
      const angI = -phase;
      const angUR = angI;
      const angUL = angI - Math.PI / 2;
      const angUC = angI + Math.PI / 2;
      const angU = angI - phiRad;

      if (showVectors) {
        drawCanvasArrow(ctx, cx, cy, cx + Math.cos(angI) * (maxRadius * 0.62), cy + Math.sin(angI) * (maxRadius * 0.62), '#10b981', 'I', 2.4);
        drawCanvasArrow(ctx, cx, cy, cx + Math.cos(angUR) * uR * uScale, cy + Math.sin(angUR) * uR * uScale, '#0ea5e9', 'UR', 2);
        drawCanvasArrow(ctx, cx, cy, cx + Math.cos(angUL) * uL * uScale, cy + Math.sin(angUL) * uL * uScale, '#f59e0b', 'UL', 2);
        drawCanvasArrow(ctx, cx, cy, cx + Math.cos(angUC) * uC * uScale, cy + Math.sin(angUC) * uC * uScale, '#a855f7', 'UC', 2);
        drawCanvasArrow(ctx, cx, cy, cx + Math.cos(angU) * u0Volts * uScale, cy + Math.sin(angU) * u0Volts * uScale, '#ef4444', 'U', 3);
      }

      ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
      ctx.fillText('Giản đồ vectơ Fresnel', 14, 22);

      // RIGHT: Oscilloscope u(t) and i(t)
      const gx0 = splitX + 18;
      const gw = w - gx0 - 16;
      const midY = h * 0.54;
      const ampY = h * 0.34;

      ctx.strokeStyle = isDark ? '#334155' : '#cbd5e1';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(gx0, midY);
      ctx.lineTo(gx0 + gw, midY);
      ctx.stroke();

      // u(t)
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= gw; px += 2) {
        const theta = phase + (px / gw) * Math.PI * 4;
        const y = midY - Math.cos(theta + phiRad) * ampY;
        if (px === 0) ctx.moveTo(gx0 + px, y);
        else ctx.lineTo(gx0 + px, y);
      }
      ctx.stroke();

      // i(t) scaled to 72% height so phase difference is crystal clear
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 0; px <= gw; px += 2) {
        const theta = phase + (px / gw) * Math.PI * 4;
        const y = midY - Math.cos(theta) * (ampY * 0.72);
        if (px === 0) ctx.moveTo(gx0 + px, y);
        else ctx.lineTo(gx0 + px, y);
      }
      ctx.stroke();

      ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.fillText('— u(t)', gx0, 22);
      ctx.fillStyle = '#10b981';
      ctx.fillText('— i(t)', gx0 + 54, 22);
      ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
      ctx.fillText(`φ = ${phiDeg.toFixed(1)}°`, gx0 + 112, 22);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      if (running) phase += dt * 2.2;
      draw();
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [resR, indLMh, capCUf, freqHz, u0Volts, showVectors, running, zL, zC, i0, phiRad, phiDeg]);

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [];
    const T = 1 / Math.max(1, freqHz);
    for (let k = 0; k <= 100; k++) {
      const t = (T * k) / 50;
      const wt = omega * t;
      const iVal = i0 * Math.cos(wt);
      const uVal = u0Volts * Math.cos(wt + phiRad);
      rows.push([t.toFixed(5), uVal.toFixed(2), iVal.toFixed(4)]);
    }
    downloadCsv('mach-rlc-xoay-chieu.csv', ['t (s)', 'u (V)', 'i (A)'], rows);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                5. Mạch điện RLC Xoay chiều &amp; Giản đồ Fresnel
              </span>
              {isResonant && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold animate-pulse">
                  <Zap className="w-3 h-3" /> CỘNG HƯỞNG!
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? 'Dừng' : 'Chạy'}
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                .CSV
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="w-full h-[340px] sm:h-[380px] block" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
          {[
            { label: 'Cảm kháng ZL', val: `${zL.toFixed(1)} Ω` },
            { label: 'Dung kháng ZC', val: `${zC.toFixed(1)} Ω` },
            { label: 'Tổng trở Z', val: `${zTotal.toFixed(1)} Ω` },
            { label: 'Dòng cực đại I₀', val: `${i0.toFixed(2)} A` },
            { label: 'Hệ số cos φ', val: `${cosPhi.toFixed(3)}` },
            { label: 'Công suất P', val: `${powerAvg.toFixed(1)} W` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2"
            >
              <div className="text-[10px] font-semibold text-slate-500">{item.label}</div>
              <div className="text-xs sm:text-sm font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                {item.val}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3.5 shadow-xs text-xs">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            Thông số Mạch RLC
          </h3>
          <button
            type="button"
            onClick={() => setFreqHz(Math.max(10, Math.min(200, Number(fResonance.toFixed(1)))))}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold cursor-pointer"
          >
            <Zap className="w-3 h-3" />
            Về f₀ = {fResonance.toFixed(1)} Hz
          </button>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Điện trở R</span>
            <span className="font-mono text-sky-600 dark:text-sky-400">{resR} Ω</span>
          </div>
          <input type="range" min={10} max={200} step={5} value={resR} onChange={(e) => setResR(Number(e.target.value))} className="w-full accent-sky-600" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Độ tự cảm L</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">{indLMh} mH</span>
          </div>
          <input type="range" min={50} max={800} step={10} value={indLMh} onChange={(e) => setIndLMh(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Điện dung C</span>
            <span className="font-mono text-purple-600 dark:text-purple-400">{capCUf} μF</span>
          </div>
          <input type="range" min={10} max={200} step={5} value={capCUf} onChange={(e) => setCapCUf(Number(e.target.value))} className="w-full accent-purple-600" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Tần số f</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">{freqHz.toFixed(1)} Hz</span>
          </div>
          <input type="range" min={10} max={200} step={0.5} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} className="w-full accent-indigo-600" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Điện áp cực đại U₀</span>
            <span className="font-mono text-rose-600 dark:text-rose-400">{u0Volts} V</span>
          </div>
          <input type="range" min={50} max={311} step={5} value={u0Volts} onChange={(e) => setU0Volts(Number(e.target.value))} className="w-full accent-rose-600" />
        </label>

        <div
          className={`rounded-xl p-3 border text-xs font-semibold ${
            isResonant
              ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-200'
              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
          }`}
        >
          {isResonant
            ? `⚡ Đang xảy ra CỘNG HƯỞNG ĐIỆN (ZL ≈ ZC, φ ≈ 0°, cos φ ≈ 1, P đạt cực đại)!`
            : zL > zC
              ? `Mạch có tính cảm kháng (ZL > ZC): u sớm pha hơn i góc ${phiDeg.toFixed(1)}°. Tần số cộng hưởng f₀ = ${fResonance.toFixed(1)} Hz.`
              : `Mạch có tính dung kháng (ZC > ZL): u trễ pha hơn i góc ${Math.abs(phiDeg).toFixed(1)}°. Tần số cộng hưởng f₀ = ${fResonance.toFixed(1)} Hz.`}
        </div>
      </div>
    </div>
  );
};

/**
 * Mô phỏng 6: Quang hình học — Thấu kính Hội tụ / Phân kì (SVG tương tác kéo thả trực tiếp vật AB)
 */
export const OpticsLensLab: React.FC = () => {
  const [lensType, setLensType] = useState<'converging' | 'diverging'>('converging');
  const [focalMag, setFocalMag] = useState(14); // cm
  const [objDist, setObjDist] = useState(26); // cm (>0, left of lens)
  const [objHeight, setObjHeight] = useState(6); // cm
  const [showRays, setShowRays] = useState(true);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const draggingRef = useRef(false);

  const f = lensType === 'converging' ? focalMag : -focalMag;
  const isAtFocus = Math.abs(objDist - f) < 0.25;
  const imgDist = isAtFocus ? Infinity : (objDist * f) / (objDist - f);
  const magK = isAtFocus ? Infinity : -imgDist / objDist;
  const imgHeight = isAtFocus ? Infinity : magK * objHeight;

  const W = 720;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2;
  const pxPerCm = 7.2;

  const objX = cx - objDist * pxPerCm;
  const objTopY = cy - objHeight * pxPerCm;
  const imgX = Number.isFinite(imgDist) ? cx + imgDist * pxPerCm : cx + 300;
  const imgTopY = Number.isFinite(imgHeight) ? cy - imgHeight * pxPerCm : cy;

  const fLeftX = cx - focalMag * pxPerCm;
  const fRightX = cx + focalMag * pxPerCm;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const sx = ((clientX - rect.left) / rect.width) * W;
    const sy = ((clientY - rect.top) / rect.height) * H;
    const newD = Math.max(3, Math.min(44, (cx - sx) / pxPerCm));
    const newH = Math.max(2, Math.min(14, (cy - sy) / pxPerCm));
    setObjDist(Number(newD.toFixed(1)));
    setObjHeight(Number(newH.toFixed(1)));
  };

  const handleExportCsv = () => {
    const rows: Array<Array<string | number>> = [];
    for (let d = 4; d <= 44; d += 2) {
      const dp = Math.abs(d - f) < 0.01 ? 'Inf' : ((d * f) / (d - f)).toFixed(2);
      const k = Math.abs(d - f) < 0.01 ? 'Inf' : (-(d * f) / (d - f) / d).toFixed(3);
      rows.push([d, f, dp, k]);
    }
    downloadCsv(`quang-hinh-${lensType}.csv`, ['d (cm)', 'f (cm)', "d' (cm)", 'k'], rows);
  };

  const natureLabel = isAtFocus
    ? 'Ảnh ở vô cực (chùm tia ló song song)'
    : `${imgDist > 0 ? 'Ảnh THẬT' : 'Ảnh ẢO'} · ${magK < 0 ? 'Ngược chiều' : 'Cùng chiều'} · ${
        Math.abs(magK) > 1.02 ? 'Lớn hơn vật' : Math.abs(magK) < 0.98 ? 'Nhỏ hơn vật' : 'Bằng vật'
      }`;

  // Ray 1 (parallel to axis -> through F' or appears from F')
  const ray1TargetX = lensType === 'converging' ? fRightX : fLeftX;
  const ray1Slope = (cy - objTopY) / (ray1TargetX - cx);
  const ray1EndX = W - 10;
  const ray1EndY = objTopY + ray1Slope * (ray1EndX - cx);

  // Ray 2 (through optical center O -> straight)
  const ray2Slope = (cy - objTopY) / (cx - objX);
  const ray2EndX = W - 10;
  const ray2EndY = cy + ray2Slope * (ray2EndX - cx);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-8 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              6. Quang hình học — Kéo trực tiếp đầu mũi tên vật AB
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setObjDist(26);
                  setObjHeight(6);
                  setFocalMag(14);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={() => setShowRays((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                  showRays
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-500'
                }`}
              >
                {showRays ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                Tia sáng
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

          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            onPointerMove={(e) => {
              if (draggingRef.current) updateFromPointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onPointerLeave={() => {
              draggingRef.current = false;
            }}
            className="w-full h-[340px] sm:h-[380px] bg-slate-50 dark:bg-slate-950 select-none touch-none"
          >
            {/* Optical axis */}
            <line x1={12} y1={cy} x2={W - 12} y2={cy} stroke="#64748b" strokeWidth={1.5} strokeDasharray="6 4" />

            {/* Lens */}
            <line x1={cx} y1={32} x2={cx} y2={H - 32} stroke="#38bdf8" strokeWidth={4} strokeLinecap="round" />
            {lensType === 'converging' ? (
              <>
                <polyline points={`${cx - 9},44 ${cx},30 ${cx + 9},44`} fill="none" stroke="#0284c7" strokeWidth={3} />
                <polyline points={`${cx - 9},${H - 44} ${cx},${H - 30} ${cx + 9},${H - 44}`} fill="none" stroke="#0284c7" strokeWidth={3} />
              </>
            ) : (
              <>
                <polyline points={`${cx - 9},28 ${cx},42 ${cx + 9},28`} fill="none" stroke="#0284c7" strokeWidth={3} />
                <polyline points={`${cx - 9},${H - 28} ${cx},${H - 42} ${cx + 9},${H - 28}`} fill="none" stroke="#0284c7" strokeWidth={3} />
              </>
            )}

            {/* Focal points F, F' and 2F */}
            {[
              { x: fLeftX, label: lensType === 'converging' ? 'F' : "F'" },
              { x: fRightX, label: lensType === 'converging' ? "F'" : 'F' },
              { x: cx - 2 * focalMag * pxPerCm, label: '2F' },
              { x: cx + 2 * focalMag * pxPerCm, label: "2F'" },
            ].map((pt) => (
              <g key={pt.label}>
                <circle cx={pt.x} cy={cy} r={3.5} fill="#f59e0b" />
                <text x={pt.x - 6} y={cy + 18} fontSize={11} fontWeight="bold" fill="#f59e0b">
                  {pt.label}
                </text>
              </g>
            ))}
            <text x={cx + 6} y={cy + 16} fontSize={11} fontWeight="bold" fill="#64748b">O</text>

            {/* Rays */}
            {showRays && (
              <g>
                {/* Ray 1: Parallel to axis -> refracted */}
                <line x1={objX} y1={objTopY} x2={cx} y2={objTopY} stroke="#f59e0b" strokeWidth={2} />
                <line x1={cx} y1={objTopY} x2={ray1EndX} y2={ray1EndY} stroke="#f59e0b" strokeWidth={2} />
                {/* Virtual backward extension if virtual image */}
                {!isAtFocus && imgDist < 0 && (
                  <line x1={cx} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#f59e0b" strokeWidth={1.6} strokeDasharray="5 4" />
                )}

                {/* Ray 2: Through optical center O */}
                <line x1={objX} y1={objTopY} x2={ray2EndX} y2={ray2EndY} stroke="#10b981" strokeWidth={2} />
                {!isAtFocus && imgDist < 0 && (
                  <line x1={objX} y1={objTopY} x2={imgX} y2={imgTopY} stroke="#10b981" strokeWidth={1.6} strokeDasharray="5 4" />
                )}
              </g>
            )}

            {/* Image A'B' */}
            {!isAtFocus && imgX > -120 && imgX < W + 120 && (
              <g>
                <line
                  x1={imgX}
                  y1={cy}
                  x2={imgX}
                  y2={imgTopY}
                  stroke="#a855f7"
                  strokeWidth={3.5}
                  strokeDasharray={imgDist < 0 ? '6 4' : undefined}
                />
                <circle cx={imgX} cy={imgTopY} r={4.5} fill="#a855f7" />
                <text x={imgX + 6} y={imgTopY + (imgHeight > 0 ? -4 : 14)} fontSize={12} fontWeight="bold" fill="#a855f7">
                  B&apos; ({imgDist > 0 ? 'Thật' : 'Ảo'})
                </text>
              </g>
            )}

            {/* Draggable Object AB */}
            <g
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                draggingRef.current = true;
                (e.currentTarget as Element).setPointerCapture(e.pointerId);
              }}
            >
              <line x1={objX} y1={cy} x2={objX} y2={objTopY} stroke="#4f46e5" strokeWidth={4} />
              <circle cx={objX} cy={objTopY} r={9} fill="#4f46e5" fillOpacity={0.22} />
              <circle cx={objX} cy={objTopY} r={5} fill="#4f46e5" stroke="#ffffff" strokeWidth={1.5} />
              <text x={objX - 18} y={objTopY - 8} fontSize={12} fontWeight="bold" fill="#4f46e5">
                B (Kéo)
              </text>
              <text x={objX - 5} y={cy + 16} fontSize={11} fontWeight="bold" fill="#4f46e5">
                A
              </text>
            </g>
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: 'Khoảng cách vật d', val: `${objDist.toFixed(1)} cm` },
            { label: "Vị trí ảnh d'", val: isAtFocus ? '∞' : `${imgDist.toFixed(1)} cm` },
            { label: 'Độ phóng đại k', val: isAtFocus ? '∞' : `${magK.toFixed(2)}×` },
            { label: 'Tính chất ảnh', val: isAtFocus ? 'Ở vô cực' : imgDist > 0 ? 'Ảnh thật' : 'Ảnh ảo' },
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
            onClick={() => setLensType('converging')}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              lensType === 'converging' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Thấu kính Hội tụ
          </button>
          <button
            type="button"
            onClick={() => setLensType('diverging')}
            className={`py-2 rounded-lg font-bold cursor-pointer ${
              lensType === 'diverging' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Thấu kính Phân kì
          </button>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Tiêu cự f</span>
            <span className="font-mono text-amber-600 dark:text-amber-400">
              {f > 0 ? `+${f}` : f} cm
            </span>
          </div>
          <input type="range" min={6} max={24} step={1} value={focalMag} onChange={(e) => setFocalMag(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Khoảng cách vật d</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">{objDist.toFixed(1)} cm</span>
          </div>
          <input type="range" min={3} max={44} step={0.5} value={objDist} onChange={(e) => setObjDist(Number(e.target.value))} className="w-full accent-indigo-600" />
        </label>

        <label className="block space-y-1">
          <div className="flex justify-between font-bold">
            <span>Chiều cao vật h</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">{objHeight.toFixed(1)} cm</span>
          </div>
          <input type="range" min={2} max={14} step={0.5} value={objHeight} onChange={(e) => setObjHeight(Number(e.target.value))} className="w-full accent-indigo-600" />
        </label>

        <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 p-3 font-bold text-indigo-800 dark:text-indigo-200">
          {natureLabel}
        </div>
      </div>
    </div>
  );
};

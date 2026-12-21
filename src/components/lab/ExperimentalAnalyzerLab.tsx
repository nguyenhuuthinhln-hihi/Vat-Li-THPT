import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { MathRenderer } from '../MathRenderer';
import { downloadCsv } from './labUtils';

interface DataRow {
  id: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface PresetDataset {
  id: string;
  label: string;
  xLabel: string;
  yLabel: string;
  rows: Array<Omit<DataRow, 'id'>>;
}

const IPHO_PRESETS: PresetDataset[] = [
  {
    id: 'pendulum',
    label: 'Đo g bằng Con lắc đơn (T² theo ℓ)',
    xLabel: 'ℓ (m)',
    yLabel: 'T² (s²)',
    rows: [
      { x: 0.20, y: 0.82, dx: 0.005, dy: 0.04 },
      { x: 0.40, y: 1.61, dx: 0.005, dy: 0.05 },
      { x: 0.60, y: 2.43, dx: 0.005, dy: 0.06 },
      { x: 0.80, y: 3.21, dx: 0.005, dy: 0.07 },
      { x: 1.00, y: 4.04, dx: 0.005, dy: 0.08 },
      { x: 1.20, y: 4.82, dx: 0.005, dy: 0.09 },
    ],
  },
  {
    id: 'ohm',
    label: 'Định luật Ohm (U theo I)',
    xLabel: 'I (A)',
    yLabel: 'U (V)',
    rows: [
      { x: 0.10, y: 1.48, dx: 0.01, dy: 0.08 },
      { x: 0.20, y: 3.05, dx: 0.01, dy: 0.10 },
      { x: 0.30, y: 4.46, dx: 0.01, dy: 0.12 },
      { x: 0.40, y: 6.02, dx: 0.01, dy: 0.12 },
      { x: 0.50, y: 7.58, dx: 0.01, dy: 0.15 },
    ],
  },
  {
    id: 'hooke',
    label: 'Định luật Hooke (F theo Δℓ)',
    xLabel: 'Δℓ (cm)',
    yLabel: 'F (N)',
    rows: [
      { x: 2.0, y: 0.49, dx: 0.1, dy: 0.03 },
      { x: 4.1, y: 0.98, dx: 0.1, dy: 0.04 },
      { x: 6.0, y: 1.47, dx: 0.1, dy: 0.04 },
      { x: 8.2, y: 1.96, dx: 0.1, dy: 0.05 },
      { x: 10.1, y: 2.45, dx: 0.1, dy: 0.05 },
    ],
  },
];

function makeInitialRows(preset: PresetDataset): DataRow[] {
  return preset.rows.map((r, idx) => ({ ...r, id: `r-${idx}-${Date.now()}` }));
}

/**
 * Công cụ Phân tích số liệu thực nghiệm chuẩn IPhO:
 * Nhập bảng (x_i, y_i, Δx_i, Δy_i) hoặc dán CSV -> đồ thị có thanh sai số (error bars),
 * hồi quy tuyến tính OLS / WLS (y = ax + b), R², Δa, Δb và χ² rút gọn.
 */
export const ExperimentalAnalyzerLab: React.FC = () => {
  const [xLabel, setXLabel] = useState(IPHO_PRESETS[0].xLabel);
  const [yLabel, setYLabel] = useState(IPHO_PRESETS[0].yLabel);
  const [rows, setRows] = useState<DataRow[]>(() => makeInitialRows(IPHO_PRESETS[0]));
  const [useWeighted, setUseWeighted] = useState(true);
  const [showExtremeLines, setShowExtremeLines] = useState(true);
  const [csvText, setCsvText] = useState('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [copiedLatex, setCopiedLatex] = useState(false);

  const stats = useMemo(() => {
    const valid = rows.filter(
      (r) => Number.isFinite(r.x) && Number.isFinite(r.y),
    );
    const n = valid.length;
    if (n < 2) return null;

    const allHaveDy = valid.every((r) => r.dy > 0);
    const weighted = useWeighted && allHaveDy;

    let a = 0;
    let b = 0;
    let da = 0;
    let db = 0;
    let r2 = 0;
    let pearsonR = 0;
    let chi2 = 0;
    let chi2Red = 0;

    // Pearson r (unweighted correlation)
    const meanX = valid.reduce((s, r) => s + r.x, 0) / n;
    const meanY = valid.reduce((s, r) => s + r.y, 0) / n;
    const sxx = valid.reduce((s, r) => s + (r.x - meanX) ** 2, 0);
    const syy = valid.reduce((s, r) => s + (r.y - meanY) ** 2, 0);
    const sxy = valid.reduce((s, r) => s + (r.x - meanX) * (r.y - meanY), 0);
    if (sxx <= 1e-18) return null;

    pearsonR = syy > 1e-18 ? sxy / Math.sqrt(sxx * syy) : 1;

    if (weighted) {
      let S = 0;
      let Sx = 0;
      let Sy = 0;
      let Sxx = 0;
      let Sxy = 0;
      for (const r of valid) {
        const w = 1 / (r.dy * r.dy);
        S += w;
        Sx += w * r.x;
        Sy += w * r.y;
        Sxx += w * r.x * r.x;
        Sxy += w * r.x * r.y;
      }
      const delta = S * Sxx - Sx * Sx;
      if (Math.abs(delta) < 1e-18) return null;
      a = (S * Sxy - Sx * Sy) / delta;
      b = (Sxx * Sy - Sx * Sxy) / delta;
      da = Math.sqrt(Math.max(0, S / delta));
      db = Math.sqrt(Math.max(0, Sxx / delta));

      chi2 = valid.reduce((sum, r) => sum + ((r.y - (a * r.x + b)) / r.dy) ** 2, 0);
      chi2Red = n > 2 ? chi2 / (n - 2) : 0;
    } else {
      a = sxy / sxx;
      b = meanY - a * meanX;
      const ssRes = valid.reduce((sum, r) => sum + (r.y - (a * r.x + b)) ** 2, 0);
      const sy = n > 2 ? Math.sqrt(ssRes / (n - 2)) : 0;
      da = sy / Math.sqrt(sxx);
      const sumX2 = valid.reduce((sum, r) => sum + r.x * r.x, 0);
      db = sy * Math.sqrt(sumX2 / (n * sxx));
      if (allHaveDy) {
        chi2 = valid.reduce((sum, r) => sum + ((r.y - (a * r.x + b)) / r.dy) ** 2, 0);
        chi2Red = n > 2 ? chi2 / (n - 2) : 0;
      }
    }

    const ssResTotal = valid.reduce((sum, r) => sum + (r.y - (a * r.x + b)) ** 2, 0);
    r2 = syy > 1e-18 ? Math.max(0, 1 - ssResTotal / syy) : 1;

    return {
      n,
      weighted,
      a,
      b,
      da,
      db,
      r2,
      pearsonR,
      chi2,
      chi2Red,
      hasChi2: allHaveDy && n > 2,
      valid,
    };
  }, [rows, useWeighted]);

  const handleLoadPreset = (preset: PresetDataset) => {
    setXLabel(preset.xLabel);
    setYLabel(preset.yLabel);
    setRows(makeInitialRows(preset));
  };

  const handleParseCsvText = () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed: DataRow[] = [];
    for (let i = 0; i < lines.length; i++) {
      const parts = lines[i].split(/[,;\t]+/).map((p) => p.trim());
      if (parts.length < 2) continue;
      const x = Number(parts[0].replace(',', '.'));
      const y = Number(parts[1].replace(',', '.'));
      const dx = parts[2] !== undefined ? Math.abs(Number(parts[2].replace(',', '.'))) : 0;
      const dy = parts[3] !== undefined ? Math.abs(Number(parts[3].replace(',', '.'))) : 0;
      if (Number.isFinite(x) && Number.isFinite(y)) {
        parsed.push({
          id: `csv-${i}-${Date.now()}`,
          x,
          y,
          dx: Number.isFinite(dx) ? dx : 0,
          dy: Number.isFinite(dy) ? dy : 0,
        });
      }
    }
    if (parsed.length >= 2) {
      setRows(parsed);
      setShowPasteBox(false);
      setCsvText('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setCsvText(text);
      setShowPasteBox(true);
    };
    reader.readAsText(file);
  };

  const handleExportReportCsv = () => {
    if (!stats) return;
    const exportRows = stats.valid.map((r) => {
      const yFit = stats.a * r.x + stats.b;
      const resid = r.y - yFit;
      return [
        r.x,
        r.y,
        r.dx,
        r.dy,
        yFit.toFixed(5),
        resid.toFixed(5),
      ];
    });
    downloadCsv(
      'phan-tich-so-lieu-ipho.csv',
      [xLabel, yLabel, 'dx', 'dy', 'y_fit', 'residual'],
      exportRows,
    );
  };

  // SVG plot geometry
  const W = 680;
  const H = 370;
  const padL = 62;
  const padR = 26;
  const padT = 24;
  const padB = 48;

  const plotGeom = useMemo(() => {
    if (!stats) return null;
    const xs = stats.valid.flatMap((r) => [r.x - r.dx, r.x + r.dx]);
    const ys = stats.valid.flatMap((r) => [r.y - r.dy, r.y + r.dy]);
    const minXRaw = Math.min(...xs);
    const maxXRaw = Math.max(...xs);
    const minYRaw = Math.min(...ys);
    const maxYRaw = Math.max(...ys);

    const spanX = Math.max(1e-6, maxXRaw - minXRaw);
    const spanY = Math.max(1e-6, maxYRaw - minYRaw);
    const minX = minXRaw - spanX * 0.12;
    const maxX = maxXRaw + spanX * 0.12;
    const minY = minYRaw - spanY * 0.14;
    const maxY = maxYRaw + spanY * 0.14;

    const toX = (v: number) => padL + ((v - minX) / (maxX - minX)) * (W - padL - padR);
    const toY = (v: number) => H - padB - ((v - minY) / (maxY - minY)) * (H - padT - padB);

    const xTicks = Array.from({ length: 6 }, (_, i) => minX + ((maxX - minX) * i) / 5);
    const yTicks = Array.from({ length: 6 }, (_, i) => minY + ((maxY - minY) * i) / 5);

    const lineX1 = minXRaw - spanX * 0.05;
    const lineX2 = maxXRaw + spanX * 0.05;
    const meanX = stats.valid.reduce((s, r) => s + r.x, 0) / stats.n;
    const meanY = stats.a * meanX + stats.b;

    return {
      minX,
      maxX,
      minY,
      maxY,
      toX,
      toY,
      xTicks,
      yTicks,
      lineX1,
      lineX2,
      meanX,
      meanY,
    };
  }, [stats]);

  const equationLatex = stats
    ? `y = (${stats.a.toFixed(4)} \\pm ${stats.da.toFixed(4)})x ${stats.b >= 0 ? '+' : '-'} (${Math.abs(stats.b).toFixed(4)} \\pm ${stats.db.toFixed(4)})`
    : '';

  return (
    <div className="space-y-4">
      {/* Header presets */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            Bộ dữ liệu mẫu IPhO:
          </span>
          {IPHO_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleLoadPreset(p)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Dán CSV
          </button>
          <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Mở tệp .CSV
            <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={handleExportReportCsv}
            disabled={!stats}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất .CSV
          </button>
        </div>
      </div>

      {showPasteBox && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-500/5 p-4 space-y-2">
          <div className="text-xs font-bold text-indigo-800 dark:text-indigo-200">
            Dán dữ liệu CSV / TSV (mỗi dòng 4 cột: <code>x, y, Δx, Δy</code> — có thể bỏ qua Δx, Δy):
          </div>
          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={'0.2, 0.82, 0.005, 0.04\n0.4, 1.61, 0.005, 0.05\n0.6, 2.43, 0.005, 0.06'}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-xs font-mono"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleParseCsvText}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
            >
              Nạp bảng dữ liệu
            </button>
            <button
              type="button"
              onClick={() => setShowPasteBox(false)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Data Table */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="space-y-1">
              <span className="font-bold text-slate-500">Tên trục X</span>
              <input
                type="text"
                value={xLabel}
                onChange={(e) => setXLabel(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold text-slate-500">Tên trục Y</span>
              <input
                type="text"
                value={yLabel}
                onChange={(e) => setYLabel(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
              />
            </label>
          </div>

          <div className="overflow-x-auto max-h-[340px] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800 text-[10px] uppercase text-slate-500 sticky top-0">
                <tr>
                  <th className="px-2 py-2 text-left">#</th>
                  <th className="px-2 py-2 text-left">xᵢ</th>
                  <th className="px-2 py-2 text-left">yᵢ</th>
                  <th className="px-2 py-2 text-left">Δxᵢ</th>
                  <th className="px-2 py-2 text-left">Δyᵢ</th>
                  <th className="px-1.5 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row, idx) => (
                  <tr key={row.id}>
                    <td className="px-2 py-1.5 font-mono text-slate-400">{idx + 1}</td>
                    {(['x', 'y', 'dx', 'dy'] as const).map((field) => (
                      <td key={field} className="px-1 py-1">
                        <input
                          type="number"
                          step="any"
                          value={row[field]}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setRows((prev) =>
                              prev.map((r) =>
                                r.id === row.id
                                  ? { ...r, [field]: Number.isFinite(val) ? val : 0 }
                                  : r,
                              ),
                            );
                          }}
                          className="w-full min-w-[54px] px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
                        />
                      </td>
                    ))}
                    <td className="px-1 py-1 text-right">
                      <button
                        type="button"
                        onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                        className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label="Xóa dòng"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setRows((prev) => [
                  ...prev,
                  {
                    id: `r-${Date.now()}`,
                    x: prev.length > 0 ? Number((prev[prev.length - 1].x + 0.2).toFixed(2)) : 0,
                    y: prev.length > 0 ? Number((prev[prev.length - 1].y + 0.8).toFixed(2)) : 0,
                    dx: prev.length > 0 ? prev[prev.length - 1].dx : 0.01,
                    dy: prev.length > 0 ? prev[prev.length - 1].dy : 0.05,
                  },
                ])
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Thêm điểm đo
            </button>

            <button
              type="button"
              onClick={() => handleLoadPreset(IPHO_PRESETS[0])}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Mặc định
            </button>
          </div>
        </div>

        {/* Right: Error-Bar Scatter Plot + IPhO Regression Report */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-slate-900 dark:text-white">
                Đồ thị hồi quy tuyến tính &amp; Thanh sai số (Error Bars)
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useWeighted}
                    onChange={(e) => setUseWeighted(e.target.checked)}
                    className="accent-indigo-600"
                  />
                  Trọng số WLS (1/Δy²)
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showExtremeLines}
                    onChange={(e) => setShowExtremeLines(e.target.checked)}
                    className="accent-amber-500"
                  />
                  Biên dốc a ± Δa
                </label>
              </div>
            </div>

            {stats && plotGeom ? (
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-[310px] sm:h-[340px] rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
              >
                {/* Gridlines */}
                {plotGeom.xTicks.map((tx, idx) => {
                  const px = plotGeom.toX(tx);
                  return (
                    <g key={`xt-${idx}`}>
                      <line x1={px} y1={padT} x2={px} y2={H - padB} stroke="rgba(148,163,184,0.22)" strokeWidth={1} />
                      <text x={px} y={H - padB + 16} textAnchor="middle" fontSize={10} fill="#64748b">
                        {tx.toFixed(2)}
                      </text>
                    </g>
                  );
                })}
                {plotGeom.yTicks.map((ty, idx) => {
                  const py = plotGeom.toY(ty);
                  return (
                    <g key={`yt-${idx}`}>
                      <line x1={padL} y1={py} x2={W - padR} y2={py} stroke="rgba(148,163,184,0.22)" strokeWidth={1} />
                      <text x={padL - 8} y={py + 3} textAnchor="end" fontSize={10} fill="#64748b">
                        {ty.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* Axes */}
                <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#475569" strokeWidth={1.6} />
                <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#475569" strokeWidth={1.6} />
                <text x={(padL + W - padR) / 2} y={H - 10} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#6366f1">
                  {xLabel}
                </text>
                <text
                  x={16}
                  y={(padT + H - padB) / 2}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight="bold"
                  fill="#6366f1"
                  transform={`rotate(-90 16 ${(padT + H - padB) / 2})`}
                >
                  {yLabel}
                </text>

                {/* Extreme slope lines a ± da passing through centroid */}
                {showExtremeLines && stats.da > 0 && (
                  <>
                    <line
                      x1={plotGeom.toX(plotGeom.lineX1)}
                      y1={plotGeom.toY(plotGeom.meanY + (stats.a + stats.da) * (plotGeom.lineX1 - plotGeom.meanX))}
                      x2={plotGeom.toX(plotGeom.lineX2)}
                      y2={plotGeom.toY(plotGeom.meanY + (stats.a + stats.da) * (plotGeom.lineX2 - plotGeom.meanX))}
                      stroke="#f59e0b"
                      strokeWidth={1.3}
                      strokeDasharray="5 4"
                    />
                    <line
                      x1={plotGeom.toX(plotGeom.lineX1)}
                      y1={plotGeom.toY(plotGeom.meanY + (stats.a - stats.da) * (plotGeom.lineX1 - plotGeom.meanX))}
                      x2={plotGeom.toX(plotGeom.lineX2)}
                      y2={plotGeom.toY(plotGeom.meanY + (stats.a - stats.da) * (plotGeom.lineX2 - plotGeom.meanX))}
                      stroke="#f59e0b"
                      strokeWidth={1.3}
                      strokeDasharray="5 4"
                    />
                  </>
                )}

                {/* Regression line */}
                <line
                  x1={plotGeom.toX(plotGeom.lineX1)}
                  y1={plotGeom.toY(stats.a * plotGeom.lineX1 + stats.b)}
                  x2={plotGeom.toX(plotGeom.lineX2)}
                  y2={plotGeom.toY(stats.a * plotGeom.lineX2 + stats.b)}
                  stroke="#ef4444"
                  strokeWidth={2.4}
                />

                {/* Data points + Horizontal & Vertical Error Bars */}
                {stats.valid.map((pt) => {
                  const cx = plotGeom.toX(pt.x);
                  const cy = plotGeom.toY(pt.y);
                  const xLeft = plotGeom.toX(pt.x - pt.dx);
                  const xRight = plotGeom.toX(pt.x + pt.dx);
                  const yTop = plotGeom.toY(pt.y + pt.dy);
                  const yBot = plotGeom.toY(pt.y - pt.dy);
                  return (
                    <g key={pt.id}>
                      {pt.dx > 0 && (
                        <>
                          <line x1={xLeft} y1={cy} x2={xRight} y2={cy} stroke="#0ea5e9" strokeWidth={1.6} />
                          <line x1={xLeft} y1={cy - 4} x2={xLeft} y2={cy + 4} stroke="#0ea5e9" strokeWidth={1.6} />
                          <line x1={xRight} y1={cy - 4} x2={xRight} y2={cy + 4} stroke="#0ea5e9" strokeWidth={1.6} />
                        </>
                      )}
                      {pt.dy > 0 && (
                        <>
                          <line x1={cx} y1={yTop} x2={cx} y2={yBot} stroke="#0ea5e9" strokeWidth={1.6} />
                          <line x1={cx - 4} y1={yTop} x2={cx + 4} y2={yTop} stroke="#0ea5e9" strokeWidth={1.6} />
                          <line x1={cx - 4} y1={yBot} x2={cx + 4} y2={yBot} stroke="#0ea5e9" strokeWidth={1.6} />
                        </>
                      )}
                      <circle cx={cx} cy={cy} r={4.5} fill="#4f46e5" stroke="#ffffff" strokeWidth={1.5}>
                        <title>{`(${pt.x} ± ${pt.dx}, ${pt.y} ± ${pt.dy})`}</title>
                      </circle>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                Cần tối thiểu 2 điểm dữ liệu hợp lệ có giá trị x khác nhau để hồi quy tuyến tính.
              </div>
            )}
          </div>

          {/* Regression Results Card */}
          {stats && (
            <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-500/5 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-indigo-800 dark:text-indigo-200">
                  Kết quả hồi quy ({stats.weighted ? 'WLS có trọng số 1/Δy²' : 'OLS Bình phương tối thiểu'})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`$$${equationLatex}$$`);
                    setCopiedLatex(true);
                    setTimeout(() => setCopiedLatex(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/30 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 cursor-pointer"
                >
                  {copiedLatex ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLatex ? 'Đã chép LaTeX' : 'Copy LaTeX'}
                </button>
              </div>

              <div className="rounded-xl bg-white dark:bg-slate-950 border border-indigo-100 dark:border-indigo-500/20 px-3 py-2 overflow-x-auto">
                <MathRenderer latex={equationLatex} block />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] font-semibold text-slate-500">Độ dốc a ± Δa</div>
                  <div className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                    {stats.a.toFixed(4)} ± {stats.da.toFixed(4)}
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] font-semibold text-slate-500">Tung độ gốc b ± Δb</div>
                  <div className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                    {stats.b.toFixed(4)} ± {stats.db.toFixed(4)}
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] font-semibold text-slate-500">Hệ số R² (r)</div>
                  <div className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                    {stats.r2.toFixed(5)} ({stats.pearsonR.toFixed(4)})
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                  <div className="text-[10px] font-semibold text-slate-500">Kiểm định χ² rút gọn</div>
                  <div className="font-mono font-extrabold text-amber-600 dark:text-amber-400">
                    {stats.hasChi2 ? `${stats.chi2Red.toFixed(3)} (ν=${stats.n - 2})` : 'Cần Δy > 0'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

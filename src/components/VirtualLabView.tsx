import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Compass,
  FlaskConical,
  Magnet,
  Sparkles,
  Sun,
  Waves,
  Zap,
} from 'lucide-react';
import type { VirtualLabId } from '../types';
import { ExperimentalAnalyzerLab } from './lab/ExperimentalAnalyzerLab';
import { OscillatorLab, ProjectileLab } from './lab/ProjectileOscillatorLabs';
import { OpticsLensLab, RlcAcLab } from './lab/RlcOpticsLabs';
import { FieldLorentzLab, YoungInterferenceLab } from './lab/WavesElectromagnetismLabs';

interface VirtualLabViewProps {
  initialLabId?: VirtualLabId | null;
  onClearInitialLab?: () => void;
}

const LAB_ITEMS: Array<{
  id: VirtualLabId;
  title: string;
  shortTitle: string;
  category: 'sim' | 'analyzer';
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'projectile', title: '1. Ném xiên & Quỹ đạo', shortTitle: 'Ném xiên', category: 'sim', icon: Compass },
  { id: 'oscillator', title: '2. Con lắc & Cơ năng', shortTitle: 'Con lắc', category: 'sim', icon: Activity },
  { id: 'young', title: '3. Giao thoa Khe Young', shortTitle: 'Khe Young', category: 'sim', icon: Waves },
  { id: 'lorentz', title: '4. Điện trường & Lorentz', shortTitle: 'Lorentz', category: 'sim', icon: Magnet },
  { id: 'rlc', title: '5. Mạch RLC & Fresnel', shortTitle: 'Mạch RLC', category: 'sim', icon: Zap },
  { id: 'optics', title: '6. Quang hình Thấu kính', shortTitle: 'Thấu kính', category: 'sim', icon: Sun },
  { id: 'analyzer', title: 'Phân tích số liệu IPhO', shortTitle: 'Số liệu IPhO', category: 'analyzer', icon: BarChart3 },
];

export const VirtualLabView: React.FC<VirtualLabViewProps> = ({
  initialLabId,
  onClearInitialLab,
}) => {
  const [activeLab, setActiveLab] = useState<VirtualLabId>(initialLabId ?? 'projectile');

  useEffect(() => {
    if (initialLabId) {
      setActiveLab(initialLabId);
      onClearInitialLab?.();
    }
  }, [initialLabId, onClearInitialLab]);

  const isAnalyzer = activeLab === 'analyzer';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-200 dark:border-cyan-500/30 text-[11px] font-bold text-cyan-700 dark:text-cyan-300 mb-1.5">
            <FlaskConical className="w-3.5 h-3.5" />
            HTML5 Canvas / SVG 60fps · Xuất số liệu .CSV · Hồi quy chuẩn IPhO
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Phòng thí nghiệm Vật lí ảo &amp; Xử lí số liệu
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            6 mô phỏng tương tác trực tiếp với thanh trượt thông số và công cụ phân tích số liệu thực nghiệm có thanh sai số (Error Bars).
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => {
              if (isAnalyzer) setActiveLab('projectile');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              !isAnalyzer
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            6 Mô phỏng 60fps
          </button>
          <button
            type="button"
            onClick={() => setActiveLab('analyzer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              isAnalyzer
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Phân tích số liệu IPhO
          </button>
        </div>
      </div>

      {/* Simulation Selector Strip */}
      {!isAnalyzer && (
        <div className="flex flex-wrap gap-2">
          {LAB_ITEMS.filter((item) => item.category === 'sim').map((item) => {
            const Icon = item.icon;
            const active = activeLab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveLab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Simulation / Analyzer */}
      {activeLab === 'projectile' && <ProjectileLab />}
      {activeLab === 'oscillator' && <OscillatorLab />}
      {activeLab === 'young' && <YoungInterferenceLab />}
      {activeLab === 'lorentz' && <FieldLorentzLab />}
      {activeLab === 'rlc' && <RlcAcLab />}
      {activeLab === 'optics' && <OpticsLensLab />}
      {activeLab === 'analyzer' && <ExperimentalAnalyzerLab />}
    </div>
  );
};

export default VirtualLabView;

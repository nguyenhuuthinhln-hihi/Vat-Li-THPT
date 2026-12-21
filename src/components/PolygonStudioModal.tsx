import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Layers,
  Play,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  IphoProblemPart,
  MultiPartIphoProblem,
  PhysicsDomainId,
  UserAccount,
} from '../types';
import { PHYSICS_DOMAINS } from '../data/physicsDomains';
import { judgeProblemSubmission } from '../utils/physicsJudgeEngine';
import { evaluateScientificExpression } from '../utils/physicsWorkspaceMath';
import { MathRenderer } from './MathRenderer';

interface PolygonStudioModalProps {
  currentUser: UserAccount;
  onClose: () => void;
}

const POLYGON_STORAGE_KEY = 'vatli_thpt_polygon_ipho_problems_v1';

const SAMPLE_IPHO_PROBLEMS: MultiPartIphoProblem[] = [
  {
    id: 'ipho-sample-1',
    code: 'IPHO-001',
    title: 'Bài toán Đa phần IPhO: Con lắc đạn đạo & Bảo toàn Động lượng – Cơ năng',
    domainId: 'classical-mechanics',
    rating: 2100,
    introStatement:
      'Một viên đạn khối lượng $m = 0,02\\unit{kg}$ bay ngang với vận tốc $v_0 = 200\\unit{m/s}$ cắm chặt vào khối gỗ khối lượng $M = 1,98\\unit{kg}$ đang treo đứng yên cuối sợi dây dài $\\ell = 2,0\\unit{m}$ (lấy $g = 10\\unit{m/s^2}$).',
    parts: [
      {
        partCode: 'A',
        prompt: 'Phần A: Tính vận tốc $V$ của hệ (đạn + khối gỗ) ngay sau va chạm mềm (đơn vị m/s).',
        inputType: 'numeric_unit',
        correctValue: 2.0,
        unit: 'm/s',
        tolerancePercent: 2,
        points: 30,
      },
      {
        partCode: 'B',
        prompt:
          'Phần B: Tính độ cao cực đại $h_{\\max}$ mà hệ lên tới được (đơn vị m). Hỗ trợ chấm nối tiếp ECF theo giá trị Phần A: $h = A^2/(2g)$.',
        inputType: 'numeric_unit',
        correctValue: 0.2,
        unit: 'm',
        tolerancePercent: 3,
        ecfFormula: 'A^2 / (2 * 10)',
        points: 35,
      },
      {
        partCode: 'C',
        prompt:
          'Phần C: Tính công thức động năng cực đại của hệ ngay sau va chạm theo khối lượng tổng $M_t$ và vận tốc $V$ (biểu thức ký hiệu).',
        inputType: 'symbolic',
        canonicalFormula: '0.5 * M_t * V^2',
        variables: [
          { name: 'M_t', min: 1, max: 5 },
          { name: 'V', min: 1, max: 10 },
        ],
        tolerancePercent: 1,
        points: 35,
      },
    ],
    createdBy: 'Hệ thống IPhO Studio',
    createdAt: new Date().toISOString(),
  },
];

function loadPolygonProblems(): MultiPartIphoProblem[] {
  try {
    const raw = localStorage.getItem(POLYGON_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MultiPartIphoProblem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return SAMPLE_IPHO_PROBLEMS;
}

export const PolygonStudioModal: React.FC<PolygonStudioModalProps> = ({
  currentUser,
  onClose,
}) => {
  const isTeacher = currentUser.role === 'teacher';
  const [studioTab, setStudioTab] = useState<'solve' | 'author' | 'testjudge'>(
    isTeacher ? 'author' : 'solve',
  );
  const [iphoProblems, setIphoProblems] = useState<MultiPartIphoProblem[]>(() =>
    loadPolygonProblems(),
  );
  const [activeProblemId, setActiveProblemId] = useState<string>(iphoProblems[0]?.id ?? '');

  // Solve state (Multi-part ECF)
  const [partInputs, setPartInputs] = useState<Record<string, string>>({});
  const [ecfReport, setEcfReport] = useState<
    Array<{
      partCode: string;
      status: 'AC' | 'ECF' | 'WA';
      earned: number;
      maxPoints: number;
      message: string;
    }>
  >([]);

  // Authoring state
  const [code, setCode] = useState('IPHO-002');
  const [title, setTitle] = useState('');
  const [domainId, setDomainId] = useState<PhysicsDomainId>('classical-mechanics');
  const [rating, setRating] = useState(2200);
  const [intro, setIntro] = useState('');
  const [parts, setParts] = useState<IphoProblemPart[]>([
    {
      partCode: 'A',
      prompt: 'Phần A: Tính vận tốc tại đáy quỹ đạo...',
      inputType: 'numeric_unit',
      correctValue: 4.0,
      unit: 'm/s',
      tolerancePercent: 2,
      points: 40,
    },
    {
      partCode: 'B',
      prompt: 'Phần B: Tính lực căng dây tại vị trí thấp nhất (liên hệ ECF từ Phần A)...',
      inputType: 'numeric_unit',
      correctValue: 26.0,
      unit: 'N',
      tolerancePercent: 3,
      ecfFormula: '10 + A^2',
      points: 60,
    },
  ]);
  const [authorMsg, setAuthorMsg] = useState('');

  // Test Judge state (Expression Multi-testcase Verifier)
  const [testCanonical, setTestCanonical] = useState('1/2*m*v^2');
  const [testVarsStr, setTestVarsStr] = useState('m, v');
  const [testCandidate, setTestCandidate] = useState('0.5*m*v*v');
  const [testJudgeOut, setTestJudgeOut] = useState<ReturnType<typeof judgeProblemSubmission> | null>(
    null,
  );

  useEffect(() => {
    try {
      localStorage.setItem(POLYGON_STORAGE_KEY, JSON.stringify(iphoProblems));
    } catch {
      // ignore
    }
  }, [iphoProblems]);

  const activeProb = iphoProblems.find((p) => p.id === activeProblemId) ?? iphoProblems[0];

  const handleJudgeMultiPartEcf = () => {
    if (!activeProb) return;
    const prevNumericValues: Record<string, number> = {};
    const report: typeof ecfReport = [];

    for (const part of activeProb.parts) {
      const raw = (partInputs[part.partCode] || '').trim();
      if (!raw) {
        report.push({
          partCode: part.partCode,
          status: 'WA',
          earned: 0,
          maxPoints: part.points,
          message: 'Chưa nhập đáp án.',
        });
        continue;
      }

      if (part.inputType === 'symbolic' && part.canonicalFormula) {
        const res = judgeProblemSubmission({
          problem: {
            id: `sym-${part.partCode}`,
            code: activeProb.code,
            title: activeProb.title,
            domainId: activeProb.domainId,
            tags: [],
            level: 'HSG/IPhO',
            rating: activeProb.rating,
            maxScore: part.points,
            inputType: 'symbolic',
            statement: part.prompt,
            requirementsNote: '',
            answerSpec: {
              canonicalFormula: part.canonicalFormula,
              variables: part.variables || [{ name: 'x', min: 1, max: 10 }],
              symbolicTolerancePercent: part.tolerancePercent,
            },
            solution: '',
          },
          rawAnswer: raw,
          solveDurationSeconds: 10,
          enforceTimeLimit: false,
        });
        report.push({
          partCode: part.partCode,
          status: res.verdict === 'AC' ? 'AC' : 'WA',
          earned: res.verdict === 'AC' ? part.points : 0,
          maxPoints: part.points,
          message: res.judgeMessage,
        });
        continue;
      }

      // Numeric part with Error Carried Forward (ECF)
      const numMatch = raw.replace(',', '.').match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
      const studentVal = numMatch ? Number(numMatch[0]) : NaN;
      if (!Number.isFinite(studentVal)) {
        report.push({
          partCode: part.partCode,
          status: 'WA',
          earned: 0,
          maxPoints: part.points,
          message: 'Không đọc được giá trị số hợp lệ.',
        });
        continue;
      }

      prevNumericValues[part.partCode] = studentVal;
      const expected = part.correctValue ?? 0;
      const relErr =
        Math.abs(expected) > 1e-12
          ? (Math.abs(studentVal - expected) / Math.abs(expected)) * 100
          : Math.abs(studentVal - expected) * 100;

      if (relErr <= part.tolerancePercent) {
        report.push({
          partCode: part.partCode,
          status: 'AC',
          earned: part.points,
          maxPoints: part.points,
          message: `Chính xác tuyệt đối (sai lệch ${relErr.toFixed(2)}% ≤ ${part.tolerancePercent}%).`,
        });
        continue;
      }

      // Check Error Carried Forward (ECF) using student's earlier part answers!
      if (part.ecfFormula && Object.keys(prevNumericValues).length > 1) {
        try {
          const ecfExpected = evaluateScientificExpression(part.ecfFormula, {
            angleMode: 'RAD',
            vars: prevNumericValues,
          });
          const ecfRelErr =
            Math.abs(ecfExpected) > 1e-12
              ? (Math.abs(studentVal - ecfExpected) / Math.abs(ecfExpected)) * 100
              : Math.abs(studentVal - ecfExpected) * 100;

          if (ecfRelErr <= Math.max(part.tolerancePercent, 3)) {
            const ecfPoints = Math.round(part.points * 0.9);
            report.push({
              partCode: part.partCode,
              status: 'ECF',
              earned: ecfPoints,
              maxPoints: part.points,
              message: `Chấm nối tiếp ECF (Error Carried Forward): Bạn áp dụng đúng công thức liên hệ (${part.ecfFormula} ≈ ${ecfExpected.toFixed(3)}) từ kết quả phần trước → hưởng ${ecfPoints}/${part.points}đ!`,
            });
            continue;
          }
        } catch {
          // ignore formula evaluation failure
        }
      }

      report.push({
        partCode: part.partCode,
        status: 'WA',
        earned: 0,
        maxPoints: part.points,
        message: `Chưa khớp đáp án chuẩn (${expected} ${part.unit || ''}) cũng như công thức nối tiếp ECF.`,
      });
    }

    setEcfReport(report);
  };

  const handlePublishMultiPart = () => {
    setAuthorMsg('');
    if (!title.trim() || !intro.trim() || parts.length === 0) {
      setAuthorMsg('Hãy nhập tiêu đề, đề dẫn và tối thiểu 1 phần A/B/C.');
      return;
    }
    const created: MultiPartIphoProblem = {
      id: `ipho-${Date.now()}`,
      code: code.trim().toUpperCase() || `IPHO-${iphoProblems.length + 1}`,
      title: title.trim(),
      domainId,
      rating,
      introStatement: intro.trim(),
      parts,
      createdBy: currentUser.fullName,
      createdAt: new Date().toISOString(),
    };
    setIphoProblems((prev) => [created, ...prev]);
    setActiveProblemId(created.id);
    setAuthorMsg(`✓ Đã phát hành bài toán đa phần ${created.code}! Chuyển sang tab "Giải bài IPhO (ECF)" để thử ngay.`);
    setStudioTab('solve');
  };

  const handleRunTestJudge = () => {
    const varNames = testVarsStr
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const vars = (varNames.length > 0 ? varNames : ['x']).map((name) => ({
      name,
      min: 1.5,
      max: 9.5,
    }));
    const res = judgeProblemSubmission({
      problem: {
        id: 'polygon-test',
        code: 'TEST',
        title: 'Polygon Test Judge',
        domainId: 'classical-mechanics',
        tags: [],
        level: 'HSG/IPhO',
        rating: 2000,
        maxScore: 100,
        inputType: 'symbolic',
        statement: '',
        requirementsNote: '',
        answerSpec: {
          canonicalFormula: testCanonical,
          variables: vars,
          symbolicTolerancePercent: 0.5,
        },
        solution: '',
      },
      rawAnswer: testCandidate,
      solveDurationSeconds: 5,
      enforceTimeLimit: false,
    });
    setTestJudgeOut(res);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-5xl max-h-[90vh] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-600 to-violet-600 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5" />
            <div>
              <div className="text-sm sm:text-base font-extrabold">
                Polygon Studio — Bài toán Đa phần IPhO (Error Carried Forward) &amp; Test Judge
              </div>
              <div className="text-[11px] opacity-90">
                Soạn bài liên kết Phần A → B → C, chấm nối tiếp ECF và kiểm thử 5 testcase biểu thức trước khi phát hành
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/20 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 bg-slate-50 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setStudioTab('solve')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
              studioTab === 'solve'
                ? 'bg-indigo-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            Giải bài IPhO (ECF · {iphoProblems.length})
          </button>
          {isTeacher && (
            <>
              <button
                type="button"
                onClick={() => setStudioTab('author')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  studioTab === 'author'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                Soạn bài Đa phần (A → B → C)
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('testjudge')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                  studioTab === 'testjudge'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Test Judge Biểu thức (5 Testcases)
              </button>
            </>
          )}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs sm:text-sm">
          {/* TAB 1: SOLVE MULTI-PART ECF */}
          {studioTab === 'solve' && activeProb && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {iphoProblems.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setActiveProblemId(p.id);
                      setPartInputs({});
                      setEcfReport([]);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      p.id === activeProb.id
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {p.code} · {p.title.slice(0, 38)}...
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-2">
                <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {activeProb.code} · Rating {activeProb.rating} · Hỗ trợ chấm nối tiếp Error Carried Forward
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {activeProb.title}
                </h3>
                <div className="leading-relaxed text-slate-800 dark:text-slate-100">
                  <MathRenderer text={activeProb.introStatement} />
                </div>
              </div>

              <div className="space-y-3">
                {activeProb.parts.map((part) => {
                  const res = ecfReport.find((r) => r.partCode === part.partCode);
                  return (
                    <div
                      key={part.partCode}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">
                          Phần {part.partCode} · {part.points} điểm
                        </span>
                        {part.ecfFormula && (
                          <span className="text-[11px] font-mono text-amber-700 dark:text-amber-300 font-bold">
                            ECF bật: liên hệ từ phần trước
                          </span>
                        )}
                      </div>
                      <div className="text-slate-800 dark:text-slate-100">
                        <MathRenderer text={part.prompt} />
                      </div>
                      <input
                        type="text"
                        value={partInputs[part.partCode] || ''}
                        onChange={(e) =>
                          setPartInputs((prev) => ({ ...prev, [part.partCode]: e.target.value }))
                        }
                        placeholder={
                          part.inputType === 'symbolic'
                            ? 'Nhập công thức biểu thức...'
                            : `Nhập giá trị số${part.unit ? ` (${part.unit})` : ''}...`
                        }
                        className="w-full max-w-md px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm font-bold"
                      />
                      {res && (
                        <div
                          className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
                            res.status === 'AC'
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : res.status === 'ECF'
                                ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200'
                                : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {res.status === 'WA' ? (
                            <XCircle className="w-4 h-4 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          )}
                          <span>
                            [{res.status} · {res.earned}/{res.maxPoints}đ] {res.message}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleJudgeMultiPartEcf}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Chấm bài Đa phần (tự động kiểm tra Error Carried Forward)
              </button>
            </div>
          )}

          {/* TAB 2: AUTHOR MULTI-PART IPhO */}
          {studioTab === 'author' && isTeacher && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold">Mã bài</span>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">Chuyên ngành</span>
                  <select
                    value={domainId}
                    onChange={(e) => setDomainId(e.target.value as PhysicsDomainId)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                  >
                    {PHYSICS_DOMAINS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.shortName}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="font-bold">Rating (800–3500)</span>
                  <input
                    type="number"
                    min={800}
                    max={3500}
                    step={100}
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value) || 2000)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold"
                  />
                </label>
              </div>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tiêu đề bài toán IPhO (VD: Chuyển động nêm trượt & Bảo toàn năng lượng)..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-bold"
              />

              <textarea
                rows={3}
                value={intro}
                onChange={(e) => setIntro(e.target.value)}
                placeholder="Đề dẫn chung cho toàn bộ các phần A, B, C (hỗ trợ LaTeX $...$)..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />

              <div className="space-y-3">
                {parts.map((pt, idx) => (
                  <div
                    key={pt.partCode}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                        Phần {pt.partCode}
                      </span>
                      {parts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setParts((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={pt.prompt}
                      onChange={(e) =>
                        setParts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, prompt: e.target.value } : item)),
                        )
                      }
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <input
                        type="number"
                        step="any"
                        value={pt.correctValue ?? 0}
                        onChange={(e) =>
                          setParts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, correctValue: Number(e.target.value) } : item,
                            ),
                          )
                        }
                        placeholder="Đáp số chuẩn"
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                      <input
                        type="text"
                        value={pt.unit || ''}
                        onChange={(e) =>
                          setParts((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, unit: e.target.value } : item)),
                          )
                        }
                        placeholder="Đơn vị SI"
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                      <input
                        type="text"
                        value={pt.ecfFormula || ''}
                        onChange={(e) =>
                          setParts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, ecfFormula: e.target.value } : item,
                            ),
                          )
                        }
                        placeholder="Công thức ECF (VD: A^2/20)"
                        className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50/40 dark:bg-amber-950/20 font-mono"
                      />
                      <input
                        type="number"
                        value={pt.points}
                        onChange={(e) =>
                          setParts((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, points: Number(e.target.value) || 20 } : item,
                            ),
                          )
                        }
                        placeholder="Điểm"
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                {parts.length < 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      const codes: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
                      setParts((prev) => [
                        ...prev,
                        {
                          partCode: codes[prev.length] ?? 'D',
                          prompt: `Phần ${codes[prev.length]}: ...`,
                          inputType: 'numeric_unit',
                          correctValue: 1,
                          unit: '',
                          tolerancePercent: 3,
                          ecfFormula: '',
                          points: 30,
                        },
                      ]);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm phần
                  </button>
                )}

                <button
                  type="button"
                  onClick={handlePublishMultiPart}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Phát hành bài toán IPhO Đa phần
                </button>
              </div>

              {authorMsg && (
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {authorMsg}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: TEST JUDGE EXPRESSION VERIFIER */}
          {studioTab === 'testjudge' && isTeacher && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold">Công thức đáp án chuẩn (Canonical)</span>
                  <input
                    type="text"
                    value={testCanonical}
                    onChange={(e) => setTestCanonical(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">Các biến (cách nhau dấu phẩy)</span>
                  <input
                    type="text"
                    value={testVarsStr}
                    onChange={(e) => setTestVarsStr(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">Công thức tương đương cần kiểm thử</span>
                  <input
                    type="text"
                    value={testCandidate}
                    onChange={(e) => setTestCandidate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-emerald-400 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20 font-mono font-bold"
                  />
                </label>
              </div>

              <button
                type="button"
                onClick={handleRunTestJudge}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Chạy Test Judge (Xác minh 5 Testcases ngẫu nhiên)
              </button>

              {testJudgeOut && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <div
                    className={`text-sm font-extrabold flex items-center gap-2 ${
                      testJudgeOut.verdict === 'AC'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {testJudgeOut.verdict === 'AC' ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <XCircle className="w-5 h-5" />
                    )}
                    Verdict: {testJudgeOut.verdict} — {testJudgeOut.judgeMessage}
                  </div>

                  {testJudgeOut.testcaseResults && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono">
                        <thead className="bg-slate-100 dark:bg-slate-800">
                          <tr>
                            <th className="px-2.5 py-1.5 text-left">Test #</th>
                            <th className="px-2.5 py-1.5 text-left">Bộ biến ngẫu nhiên</th>
                            <th className="px-2.5 py-1.5 text-right">Chuẩn</th>
                            <th className="px-2.5 py-1.5 text-right">Thí sinh</th>
                            <th className="px-2.5 py-1.5 text-center">Kết quả</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {testJudgeOut.testcaseResults.map((tc) => (
                            <tr key={tc.index}>
                              <td className="px-2.5 py-1.5">#{tc.index}</td>
                              <td className="px-2.5 py-1.5">
                                {Object.entries(tc.inputs)
                                  .map(([k, v]) => `${k}=${v.toFixed(2)}`)
                                  .join(', ')}
                              </td>
                              <td className="px-2.5 py-1.5 text-right">{tc.expected.toFixed(4)}</td>
                              <td className="px-2.5 py-1.5 text-right">
                                {tc.actual !== null ? tc.actual.toFixed(4) : 'ERR'}
                              </td>
                              <td className="px-2.5 py-1.5 text-center font-bold">
                                {tc.passed ? (
                                  <span className="text-emerald-600">PASS</span>
                                ) : (
                                  <span className="text-rose-600">FAIL</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

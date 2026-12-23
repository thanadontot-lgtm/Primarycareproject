import React, { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  LabelList,
} from 'recharts';
import {
  Search,
  Download,
  ArrowUpDown,
  MousePointerClick,
  CheckCircle2,
  AlertTriangle,
  Check,
  X,
  ArrowRight,
  Users,
  Eye,
  TrendingUp,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { MAST_ITEM_LABELS } from '../data/demoData';
import { EnrichedPatient, FilterState, MastSubSection } from '../types/dashboard';
import { exportPatientsToCsv } from '../utils/exportUtils';
import { InfoTooltip } from './InfoTooltip';

interface TabMastAnalysisProps {
  subSection: MastSubSection;
  onChangeSubSection: (sub: MastSubSection) => void;
  patients: EnrichedPatient[];
  patientsForProblemChart: EnrichedPatient[];
  patientsForCauseChart: EnrichedPatient[];
  totalCohortCount: number;
  filters: FilterState;
  onToggleProblemFilter: (problem: string) => void;
  onToggleCauseFilter: (cause: string) => void;
  onClearFilters: () => void;
}

type SortKey = 'id' | 'mastBefore' | 'mastAfter' | 'medBefore' | 'medAfter' | 'knowledgeAfter';

const RISK_COLORS = {
  ผ่านเกณฑ์: '#10B981',
  ปานกลาง: '#F59E0B',
  กลุ่มเสี่ยง: '#FB7185',
};

/**
 * True 0–100% circular ring gauge so 47% literally fills 47% of the circle (never misleadingly full).
 */
const TruePercentRing: React.FC<{
  pct: number;
  selected: boolean;
  accentColor: string;
}> = ({ pct, selected, accentColor }) => {
  const radius = 24;
  const stroke = 5.5;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-15 h-15 flex items-center justify-center shrink-0">
      <svg className="w-15 h-15 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke={selected ? 'rgba(255,255,255,0.28)' : '#E2E8F0'}
          strokeWidth={stroke}
        />
        <circle
          cx="30"
          cy="30"
          r={radius}
          fill="none"
          stroke={selected ? '#FFFFFF' : accentColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span
        className={`absolute text-xs font-bold tabular-nums ${
          selected ? 'text-white' : 'text-slate-900'
        }`}
      >
        {clamped}%
      </span>
    </div>
  );
};

export const TabMastAnalysis: React.FC<TabMastAnalysisProps> = ({
  subSection,
  onChangeSubSection,
  patients,
  patientsForProblemChart,
  patientsForCauseChart,
  totalCohortCount,
  filters,
  onToggleProblemFilter,
  onToggleCauseFilter,
  onClearFilters,
}) => {
  const [periodView, setPeriodView] = useState<'before' | 'after'>('after');
  const [showThreeLevelRisk, setShowThreeLevelRisk] = useState(false);
  const [showEightItems, setShowEightItems] = useState(false);
  const [tableSearch, setTableSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState<EnrichedPatient | null>(null);

  const riskStats = useMemo(() => {
    const calc = (which: 'before' | 'after') => {
      const counts = { ผ่านเกณฑ์: 0, ปานกลาง: 0, กลุ่มเสี่ยง: 0 };
      patients.forEach((p) => {
        const level = which === 'before' ? p.riskBefore : p.riskAfter;
        counts[level] += 1;
      });
      const total = Math.max(1, patients.length);
      return [
        {
          name: 'ผ่านเกณฑ์ (0–6)',
          key: 'ผ่านเกณฑ์' as const,
          value: counts.ผ่านเกณฑ์,
          pct: Number(((counts.ผ่านเกณฑ์ / total) * 100).toFixed(1)),
          color: RISK_COLORS.ผ่านเกณฑ์,
        },
        {
          name: 'ปานกลาง (7–15)',
          key: 'ปานกลาง' as const,
          value: counts.ปานกลาง,
          pct: Number(((counts.ปานกลาง / total) * 100).toFixed(1)),
          color: RISK_COLORS.ปานกลาง,
        },
        {
          name: 'กลุ่มเสี่ยง (16–40)',
          key: 'กลุ่มเสี่ยง' as const,
          value: counts.กลุ่มเสี่ยง,
          pct: Number(((counts.กลุ่มเสี่ยง / total) * 100).toFixed(1)),
          color: RISK_COLORS.กลุ่มเสี่ยง,
        },
      ];
    };
    return { before: calc('before'), after: calc('after') };
  }, [patients]);

  // Dedicated Before vs After comparison for ONLY the Passing group (MAST 0–6) in one single visual
  const passGroupCompareData = useMemo(() => {
    const beforePass = riskStats.before[0];
    const afterPass = riskStats.after[0];
    return {
      rows: [
        {
          period: 'ก่อนโครงการ',
          count: beforePass.value,
          pct: beforePass.pct,
          label: `${beforePass.value} ราย (${beforePass.pct}%)`,
          fill: '#2563EB',
        },
        {
          period: 'หลังโครงการ',
          count: afterPass.value,
          pct: afterPass.pct,
          label: `${afterPass.value} ราย (${afterPass.pct}%)`,
          fill: '#10B981',
        },
      ],
      diffCount: afterPass.value - beforePass.value,
      diffPct: Number((afterPass.pct - beforePass.pct).toFixed(1)),
    };
  }, [riskStats]);

  const mast8ItemsData = useMemo(() => {
    const n = Math.max(1, patients.length);
    return MAST_ITEM_LABELS.map((label, idx) => {
      const avgBefore = Number(
        (
          patients.reduce((sum, p) => sum + (p.assessment.mastItemsBefore[idx] ?? 0), 0) / n
        ).toFixed(2)
      );
      const avgAfter = Number(
        (
          patients.reduce((sum, p) => sum + (p.assessment.mastItemsAfter[idx] ?? 0), 0) / n
        ).toFixed(2)
      );
      return {
        shortLabel: `ข้อ ${idx + 1}`,
        fullLabel: label,
        ก่อนโครงการ: avgBefore,
        หลังโครงการ: avgAfter,
      };
    });
  }, [patients]);

  const problemChartData = useMemo(() => {
    const map = new Map<string, number>();
    patientsForProblemChart.forEach((p) => {
      p.homeVisit.problems.forEach((prob) => {
        map.set(prob, (map.get(prob) || 0) + 1);
      });
    });
    const denom = Math.max(1, patientsForProblemChart.length);
    return Array.from(map.entries())
      .map(([name, count]) => ({
        name,
        count,
        denom,
        pctOfGroup: Math.round((count / denom) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [patientsForProblemChart]);

  const causeChartData = useMemo(() => {
    const map = new Map<string, number>();
    patientsForCauseChart.forEach((p) => {
      p.homeVisit.leftoverCauses.forEach((cause) => {
        map.set(cause, (map.get(cause) || 0) + 1);
      });
    });
    const denom = Math.max(1, patientsForCauseChart.length);
    return Array.from(map.entries())
      .map(([name, count]) => ({
        name,
        count,
        denom,
        pctOfGroup: Math.round((count / denom) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [patientsForCauseChart]);

  const subgroupSpotlight = useMemo(() => {
    if (!filters.problemFilter && !filters.causeFilter) return null;
    const n = patients.length;
    if (n === 0) return null;
    const avgMastBefore = Number(
      (patients.reduce((s, p) => s + p.assessment.mastBefore, 0) / n).toFixed(1)
    );
    const avgMastAfter = Number(
      (patients.reduce((s, p) => s + p.assessment.mastAfter, 0) / n).toFixed(1)
    );
    const mastPassCount = patients.filter((p) => p.mastPassed).length;
    const totalItemsBefore = patients.reduce(
      (s, p) => s + p.homeVisit.leftoverItemsBefore + p.homeVisit.expiredItemsBefore,
      0
    );
    const totalItemsAfter = patients.reduce(
      (s, p) => s + p.homeVisit.leftoverItemsAfter + p.homeVisit.expiredItemsAfter,
      0
    );
    const medDropPct =
      totalItemsBefore > 0
        ? Math.round(((totalItemsBefore - totalItemsAfter) / totalItemsBefore) * 100)
        : 0;

    return {
      count: n,
      sharePct: Math.round((n / Math.max(1, totalCohortCount)) * 100),
      avgMastBefore,
      avgMastAfter,
      mastPassCount,
      mastPassPct: Math.round((mastPassCount / n) * 100),
      medDropPct,
      patientIds: patients.map((p) => p.id),
    };
  }, [patients, filters.problemFilter, filters.causeFilter, totalCohortCount]);

  const filteredTableRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    const rows = patients.filter((p) => {
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.ageGroup.toLowerCase().includes(q) ||
        p.diseases.some((d) => d.toLowerCase().includes(q)) ||
        p.careType.toLowerCase().includes(q) ||
        p.channel.toLowerCase().includes(q) ||
        p.homeVisit.problems.some((pr) => pr.toLowerCase().includes(q)) ||
        p.homeVisit.leftoverCauses.some((c) => c.toLowerCase().includes(q))
      );
    });

    return [...rows].sort((a, b) => {
      const getVal = (item: EnrichedPatient): number | string => {
        switch (sortKey) {
          case 'id':
            return item.id;
          case 'mastBefore':
            return item.assessment.mastBefore;
          case 'mastAfter':
            return item.assessment.mastAfter;
          case 'medBefore':
            return item.homeVisit.leftoverItemsBefore + item.homeVisit.expiredItemsBefore;
          case 'medAfter':
            return item.homeVisit.leftoverItemsAfter + item.homeVisit.expiredItemsAfter;
          case 'knowledgeAfter':
            return item.assessment.knowledgeAfter;
        }
      };
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === 'string' && typeof vb === 'string') {
        return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
      }
      return sortAsc ? Number(va) - Number(vb) : Number(vb) - Number(va);
    });
  }, [patients, tableSearch, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === 'id');
    }
  };

  if (patients.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <p className="font-display text-xl font-bold text-slate-800">
          ไม่พบข้อมูลกลุ่มเป้าหมายตามเงื่อนไขตัวกรอง
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 px-6 py-3 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#0052CC]"
        >
          ล้างตัวกรองทั้งหมด
        </button>
      </div>
    );
  }

  const activeDonutData = periodView === 'before' ? riskStats.before : riskStats.after;

  return (
    <div className="space-y-6">
      {/* SUB-SECTION 1: MAST Passing Group Comparison + Collapsible 3-Level Risk + 8-Item MAST */}
      {subSection === 'mast' && (
        <div className="space-y-6">
          {/* Primary Presentation Card: Direct Before vs After Comparison for Passing Group (0–6) */}
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    เทียบกลุ่มที่ผ่านเกณฑ์ MAST (0–6 คะแนน) ก่อน–หลัง
                  </h2>
                  <InfoTooltip
                    title="เฉพาะกลุ่มที่ผ่านเกณฑ์ MAST (0–6 คะแนน)"
                    content="เปรียบเทียบจำนวนและร้อยละของผู้สูงอายุที่อยู่ในระดับผ่านเกณฑ์ (0–6 คะแนน) ระหว่างก่อนและหลังโครงการในกราฟเดียวกัน"
                  />
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  แสดงเฉพาะกลุ่มที่ผ่านเกณฑ์ 0–6 คะแนน จากทั้งหมด {patients.length} ราย
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 tabular-nums whitespace-nowrap">
                <TrendingUp className="w-4 h-4" />
                เพิ่ม {passGroupCompareData.diffCount >= 0 ? '+' : ''}
                {passGroupCompareData.diffCount} ราย ({passGroupCompareData.diffPct >= 0 ? '+' : ''}
                {passGroupCompareData.diffPct}%)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={passGroupCompareData.rows}
                    margin={{ top: 32, right: 24, left: 0, bottom: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="period"
                      tick={{ fill: '#334155', fontSize: 15, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                      dy={6}
                    />
                    <YAxis
                      domain={[0, Math.max(patients.length, 5)]}
                      tickFormatter={(v) => `${v} ราย`}
                      tick={{ fill: '#64748B', fontSize: 13 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(0, 102, 255, 0.05)' }}
                      formatter={(val: unknown, _name: unknown, props: { payload?: { pct?: number } }) => [
                        `${val} ราย (${props?.payload?.pct ?? 0}%)`,
                        'กลุ่มผ่านเกณฑ์ 0–6 คะแนน',
                      ]}
                      contentStyle={{
                        borderRadius: '16px',
                        border: '1px solid #DBEAFE',
                        backgroundColor: 'rgba(255,255,255,0.96)',
                        fontSize: '13px',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[16, 16, 6, 6]}
                      maxBarSize={112}
                      isAnimationActive={false}
                    >
                      {passGroupCompareData.rows.map((entry) => (
                        <Cell key={entry.period} fill={entry.fill} />
                      ))}
                      <LabelList
                        dataKey="label"
                        position="top"
                        offset={10}
                        style={{ fill: '#0F172A', fontSize: 15, fontWeight: 700 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3 tabular-nums">
                <div className="rounded-2xl bg-blue-50/75 border border-blue-100 p-5 text-center lg:text-left">
                  <div className="text-xs font-semibold text-slate-500">ก่อนโครงการ (0–6 คะแนน)</div>
                  <div className="flex items-baseline justify-center lg:justify-between gap-2 mt-1.5">
                    <span className="font-display text-3xl font-bold text-[#1D4ED8]">
                      {passGroupCompareData.rows[0].count} ราย
                    </span>
                    <span className="text-sm font-bold text-blue-600">
                      {passGroupCompareData.rows[0].pct}%
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl bg-emerald-50/80 border border-emerald-100 p-5 text-center lg:text-left">
                  <div className="text-xs font-semibold text-slate-500">หลังโครงการ (0–6 คะแนน)</div>
                  <div className="flex items-baseline justify-center lg:justify-between gap-2 mt-1.5">
                    <span className="font-display text-3xl font-bold text-emerald-700">
                      {passGroupCompareData.rows[1].count} ราย
                    </span>
                    <span className="text-sm font-bold text-emerald-600">
                      {passGroupCompareData.rows[1].pct}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Collapsible Section: 3-Level MAST Risk Breakdown */}
          <div className="glass-card rounded-3xl overflow-hidden no-print">
            <button
              type="button"
              onClick={() => setShowThreeLevelRisk((prev) => !prev)}
              aria-expanded={showThreeLevelRisk}
              className="w-full px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-blue-50/40 transition-colors"
            >
              <span className="font-display text-base font-bold text-slate-800">
                สัดส่วนกลุ่มความเสี่ยง MAST ทั้ง 3 ระดับ
              </span>
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-blue-50 text-[#0052CC] border border-blue-200/70 whitespace-nowrap">
                {showThreeLevelRisk ? 'ซ่อน' : 'เปิดดู'}
                {showThreeLevelRisk ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </span>
            </button>

            {showThreeLevelRisk && (
              <div className="px-6 sm:px-8 pb-7 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pt-3">
                  <p className="text-sm text-slate-500">
                    จำแนกกลุ่มคะแนน: 0–6 ผ่านเกณฑ์ · 7–15 ปานกลาง · 16–40 กลุ่มเสี่ยง
                  </p>
                  <div className="inline-flex items-center p-1 rounded-full bg-slate-100/90 border border-slate-200/70 text-sm">
                    <button
                      type="button"
                      onClick={() => setPeriodView('before')}
                      className={`px-3.5 py-1.5 rounded-full font-semibold transition-all whitespace-nowrap ${
                        periodView === 'before'
                          ? 'bg-[#0066FF] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      ก่อนโครงการ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriodView('after')}
                      className={`px-3.5 py-1.5 rounded-full font-semibold transition-all whitespace-nowrap ${
                        periodView === 'after'
                          ? 'bg-[#10B981] text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      หลังโครงการ
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-5 h-60 w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={activeDonutData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={66}
                          outerRadius={94}
                          paddingAngle={4}
                          strokeWidth={0}
                          isAnimationActive={false}
                        >
                          {activeDonutData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(val: unknown, name: unknown) => [`${val} ราย`, String(name)]}
                          contentStyle={{
                            borderRadius: '16px',
                            border: '1px solid #DBEAFE',
                            backgroundColor: 'rgba(255,255,255,0.96)',
                            fontSize: '13px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full mb-0.5">
                        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                        กลุ่มผ่านเกณฑ์
                      </span>
                      <span className="font-display text-3xl font-bold text-[#059669] tabular-nums leading-tight">
                        {activeDonutData[0].pct}%
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-700/85">
                        0–6 คะแนน ({periodView === 'before' ? 'ก่อน' : 'หลัง'})
                      </span>
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    {[
                      { label: 'ก่อนโครงการ', list: riskStats.before },
                      { label: 'หลังโครงการ', list: riskStats.after },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-bold text-slate-800">{row.label}</span>
                          <span className="text-slate-600 tabular-nums font-medium">
                            ผ่าน {row.list[0].value} · ปานกลาง {row.list[1].value} · เสี่ยง{' '}
                            {row.list[2].value} ราย
                          </span>
                        </div>
                        <div className="h-4 rounded-full overflow-hidden flex bg-slate-100">
                          {row.list.map((seg) =>
                            seg.pct > 0 ? (
                              <div
                                key={seg.name}
                                style={{ width: `${seg.pct}%`, backgroundColor: seg.color }}
                                title={`${seg.name}: ${seg.value} ราย (${seg.pct}%)`}
                                className="h-full"
                              />
                            ) : null
                          )}
                        </div>
                      </div>
                    ))}

                    <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-medium text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#10B981]" />
                        0–6 ผ่านเกณฑ์
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                        7–15 ปานกลาง
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#FB7185]" />
                        16–40 กลุ่มเสี่ยง
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Section: 8-Item MAST Horizontal Bar Chart (Hidden by default so only 1 board shows initially) */}
          <div className="glass-card rounded-3xl overflow-hidden no-print">
            <button
              type="button"
              onClick={() => setShowEightItems((prev) => !prev)}
              aria-expanded={showEightItems}
              className="w-full px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-blue-50/40 transition-colors"
            >
              <span className="font-display text-base font-bold text-slate-800">
                คะแนนเฉลี่ย MAST รายข้อทั้ง 8 ข้อ (ก่อน–หลัง)
              </span>
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold bg-blue-50 text-[#0052CC] border border-blue-200/70 whitespace-nowrap">
                {showEightItems ? 'ซ่อน' : 'เปิดดู'}
                {showEightItems ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </span>
            </button>

            {showEightItems && (
              <div className="px-6 sm:px-8 pb-7 pt-4 border-t border-slate-100">
                <p className="text-sm text-slate-500 mb-5">
                  คะแนนเต็มข้อละ 5 คะแนน (ตัวเลขยิ่งลดลงแสดงว่าพฤติกรรมปลอดภัยขึ้นชัดเจน · เลื่อนเมาส์เพื่อดูคำถามเต็ม)
                </p>

                <div className="h-[420px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={mast8ItemsData}
                      layout="vertical"
                      margin={{ top: 4, right: 44, left: 12, bottom: 4 }}
                      barGap={5}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 4]}
                        tick={{ fill: '#64748B', fontSize: 13 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="shortLabel"
                        width={54}
                        tick={{ fill: '#334155', fontSize: 14, fontWeight: 600 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: 'rgba(0, 102, 255, 0.05)' }}
                        content={({ active, payload }) => {
                          if (!active || !payload || payload.length === 0) return null;
                          const item = payload[0].payload as (typeof mast8ItemsData)[number];
                          return (
                            <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-lg p-4 max-w-sm text-sm">
                              <p className="font-display font-bold text-slate-900 mb-2 leading-snug">
                                {item.fullLabel}
                              </p>
                              <div className="space-y-1 tabular-nums">
                                <div className="flex justify-between gap-4">
                                  <span className="text-slate-500">ก่อนโครงการ:</span>
                                  <span className="font-bold text-[#2563EB]">{item.ก่อนโครงการ} คะแนน</span>
                                </div>
                                <div className="flex justify-between gap-4">
                                  <span className="text-slate-500">หลังโครงการ:</span>
                                  <span className="font-bold text-emerald-600">{item.หลังโครงการ} คะแนน</span>
                                </div>
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '8px' }} />
                      <Bar
                        dataKey="ก่อนโครงการ"
                        fill="#2563EB"
                        radius={[0, 8, 8, 0]}
                        barSize={15}
                        isAnimationActive={false}
                      >
                        <LabelList
                          dataKey="ก่อนโครงการ"
                          position="right"
                          style={{ fill: '#1D4ED8', fontSize: 13, fontWeight: 700 }}
                        />
                      </Bar>
                      <Bar
                        dataKey="หลังโครงการ"
                        fill="#10B981"
                        radius={[0, 8, 8, 0]}
                        barSize={15}
                        isAnimationActive={false}
                      >
                        <LabelList
                          dataKey="หลังโครงการ"
                          position="right"
                          style={{ fill: '#047857', fontSize: 13, fontWeight: 700 }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: Redesigned True-Scale Circular Ring Cards for Problems & Leftover Causes */}
      {subSection === 'problems' && (
        <div className="space-y-6">
          {/* Drug-use Problems Grid */}
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  ปัญหาการใช้ยาที่พบบ่อยจากการเยี่ยมบ้าน
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  วงแหวนแสดงสัดส่วนจริงจาก 100% ของกลุ่มเป้าหมาย (1 รายอาจพบมากกว่า 1 ปัญหา · กดที่การ์ดเพื่อเจาะลึกเฉพาะกลุ่ม)
                </p>
              </div>
              {filters.problemFilter && (
                <button
                  type="button"
                  onClick={() => onToggleProblemFilter(filters.problemFilter!)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-blue-50 text-[#0052CC] hover:bg-blue-100 border border-blue-200 transition-colors whitespace-nowrap no-print"
                >
                  <X className="w-4 h-4" />
                  ดูทุกปัญหา
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {problemChartData.map((item) => {
                const isSelected = filters.problemFilter === item.name;
                const hasSelection = Boolean(filters.problemFilter);

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => onToggleProblemFilter(item.name)}
                    aria-pressed={isSelected}
                    className={`text-left p-4 sm:p-5 rounded-3xl border transition-all duration-200 flex items-center gap-4 ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#0066FF] to-[#2563EB] text-white border-transparent shadow-lg shadow-blue-500/25 ring-2 ring-[#0066FF]/35 scale-[1.01]'
                        : hasSelection
                        ? 'bg-white/55 border-slate-200/70 opacity-50 hover:opacity-95 hover:bg-white'
                        : 'bg-white/85 border-slate-100 hover:border-blue-300 hover:shadow-md'
                    }`}
                  >
                    <TruePercentRing
                      pct={item.pctOfGroup}
                      selected={isSelected}
                      accentColor="#0066FF"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold text-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                            กำลังกรอง
                          </span>
                        )}
                      </div>
                      <div
                        className={`font-display font-bold text-sm sm:text-base leading-snug ${
                          isSelected ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {item.name}
                      </div>
                      <div
                        className={`text-sm font-semibold mt-1 tabular-nums ${
                          isSelected ? 'text-blue-100' : 'text-[#0052CC]'
                        }`}
                      >
                        พบ {item.count} จาก {item.denom} ราย
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Leftover Causes Grid */}
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  สาเหตุหลักที่มียาเหลือใช้ในบ้าน
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  วงแหวนแสดงสัดส่วนจริงจาก 100% ของกลุ่มเป้าหมาย (กดที่การ์ดเพื่อกรองดูกลุ่มที่มีสาเหตุดังกล่าว)
                </p>
              </div>
              {filters.causeFilter && (
                <button
                  type="button"
                  onClick={() => onToggleCauseFilter(filters.causeFilter!)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold bg-cyan-50 text-cyan-800 hover:bg-cyan-100 border border-cyan-200 transition-colors whitespace-nowrap no-print"
                >
                  <X className="w-4 h-4" />
                  ดูทุกสาเหตุ
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {causeChartData.map((item) => {
                const isSelected = filters.causeFilter === item.name;
                const hasSelection = Boolean(filters.causeFilter);

                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => onToggleCauseFilter(item.name)}
                    aria-pressed={isSelected}
                    className={`text-left p-4 sm:p-5 rounded-3xl border transition-all duration-200 flex items-center gap-4 ${
                      isSelected
                        ? 'bg-gradient-to-br from-[#0891B2] to-[#10B981] text-white border-transparent shadow-lg shadow-cyan-500/25 ring-2 ring-cyan-400/35 scale-[1.01]'
                        : hasSelection
                        ? 'bg-white/55 border-slate-200/70 opacity-50 hover:opacity-95 hover:bg-white'
                        : 'bg-white/85 border-slate-100 hover:border-cyan-300 hover:shadow-md'
                    }`}
                  >
                    <TruePercentRing
                      pct={item.pctOfGroup}
                      selected={isSelected}
                      accentColor="#0891B2"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 mb-1">
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold text-white">
                            <Check className="w-3 h-3 stroke-[3]" />
                            กำลังกรอง
                          </span>
                        )}
                      </div>
                      <div
                        className={`font-display font-bold text-sm sm:text-base leading-snug ${
                          isSelected ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {item.name}
                      </div>
                      <div
                        className={`text-sm font-semibold mt-1 tabular-nums ${
                          isSelected ? 'text-cyan-50' : 'text-cyan-700'
                        }`}
                      >
                        พบ {item.count} จาก {item.denom} ราย
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Instant Subgroup Spotlight Card */}
          {subgroupSpotlight && (
            <section className="rounded-3xl bg-gradient-to-r from-[#EFF6FF] via-white to-[#ECFEFF] border-2 border-[#0066FF]/35 shadow-[0_12px_34px_rgba(0,102,255,0.12)] p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0052CC]">
                      <Users className="w-4 h-4" />
                      กำลังเจาะลึกเฉพาะกลุ่ม:
                    </span>
                    {filters.problemFilter && (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#0066FF] text-white text-sm font-semibold shadow-sm">
                        ปัญหา: {filters.problemFilter}
                        <button
                          type="button"
                          onClick={() => onToggleProblemFilter(filters.problemFilter!)}
                          aria-label="ยกเลิกตัวกรองปัญหา"
                          className="hover:bg-white/20 rounded-full p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    )}
                    {filters.causeFilter && (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#0891B2] to-[#10B981] text-white text-sm font-semibold shadow-sm">
                        สาเหตุ: {filters.causeFilter}
                        <button
                          type="button"
                          onClick={() => onToggleCauseFilter(filters.causeFilter!)}
                          aria-label="ยกเลิกตัวกรองสาเหตุ"
                          className="hover:bg-white/20 rounded-full p-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="text-slate-600 mr-1">
                      ผู้ป่วยในกลุ่มนี้ ({subgroupSpotlight.count} ราย · {subgroupSpotlight.sharePct}%):
                    </span>
                    {subgroupSpotlight.patientIds.slice(0, 12).map((pid) => (
                      <span
                        key={pid}
                        className="px-2.5 py-0.5 rounded-full bg-white border border-blue-200 text-[#0052CC] font-bold tabular-nums text-xs"
                      >
                        {pid}
                      </span>
                    ))}
                    {subgroupSpotlight.patientIds.length > 12 && (
                      <span className="text-slate-500 text-xs">
                        +{subgroupSpotlight.patientIds.length - 12} ราย
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="px-4 py-2.5 rounded-2xl bg-white border border-blue-100 text-sm tabular-nums">
                    <div className="text-xs text-slate-400">MAST เฉลี่ย</div>
                    <div className="font-display font-bold text-slate-900">
                      {subgroupSpotlight.avgMastBefore} →{' '}
                      <span className="text-emerald-600">{subgroupSpotlight.avgMastAfter}</span>
                    </div>
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-white border border-emerald-100 text-sm tabular-nums">
                    <div className="text-xs text-slate-400">ผ่าน MAST / รายการยาลดลง</div>
                    <div className="font-display font-bold text-emerald-700">
                      {subgroupSpotlight.mastPassPct}% · ลด {subgroupSpotlight.medDropPct}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeSubSection('patients')}
                    className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap no-print"
                  >
                    ดูตารางรายชื่อกลุ่มนี้
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* SUB-SECTION 3: Compact PDPA Patient Table + Clickable Full Detail Modal */}
      {subSection === 'patients' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                ข้อมูลผู้ป่วยรายบุคคลแบบปิดบังตัวตน PDPA (P-01 ถึง P-30)
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                แสดง {filteredTableRows.length} รายการ · กดที่แถวหรือปุ่ม “รายละเอียด” เพื่อดูคะแนน ยาตกค้าง ปัญหา และสาเหตุฉบับเต็ม
              </p>
            </div>

            <button
              type="button"
              onClick={() => exportPatientsToCsv(filteredTableRows)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#06B6D4] to-[#10B981] hover:opacity-95 text-white text-sm font-semibold shadow-sm transition-opacity whitespace-nowrap self-start lg:self-auto no-print"
            >
              <Download className="w-4 h-4" />
              ส่งออก CSV ({filteredTableRows.length} ราย)
            </button>
          </div>

          <div className="relative max-w-md mb-5 no-print">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="ค้นหารหัส P-01, โรคประจำตัว, ปัญหา หรือสาเหตุยาเหลือ..."
              className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white/95 border border-slate-200 text-sm sm:text-base text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF]/30 focus:border-[#0066FF]"
            />
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-500">
                  <th className="py-3.5 pl-3 pr-2 w-20 sm:w-24 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('id')}
                      className="inline-flex items-center gap-1 hover:text-[#0066FF]"
                    >
                      รหัส <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </th>
                  <th className="py-3.5 px-3">อายุ / โรคประจำตัว</th>
                  <th className="py-3.5 px-3 w-40 whitespace-nowrap">สถานะ</th>
                  <th className="py-3.5 px-3 w-32 text-right no-print whitespace-nowrap">ดูเต็ม</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm sm:text-base">
                {filteredTableRows.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedPatient(p)}
                    className="hover:bg-blue-50/45 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 pl-3 pr-2 w-20 sm:w-24 font-bold text-[#0052CC] tabular-nums whitespace-nowrap">
                      {p.id}
                    </td>
                    <td className="py-3.5 px-3 text-sm text-slate-600">
                      <div className="font-semibold text-slate-800">
                        {p.ageGroup} ปี · {p.careType}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {p.diseases.join(' · ')}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {p.mastPassed ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          ผ่านเกณฑ์
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          ติดตามใกล้ชิด
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap no-print">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPatient(p);
                        }}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 hover:bg-[#0066FF] text-[#0052CC] hover:text-white border border-blue-200/80 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        รายละเอียด
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Patient Full Detail Modal (Click any patient row or "รายละเอียด" button) */}
      {selectedPatient && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 no-print"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`รายละเอียดผู้ป่วยรหัส ${selectedPatient.id}`}
            className="w-full max-w-xl rounded-3xl bg-white/95 backdrop-blur-2xl border border-white shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 bg-gradient-to-r from-[#0066FF] to-[#06B6D4] text-white flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-white/20 text-sm font-bold tabular-nums">
                    {selectedPatient.id}
                  </span>
                  <span className="text-sm text-blue-50">
                    อายุ {selectedPatient.ageGroup} ปี · {selectedPatient.careType}
                  </span>
                </div>
                <p className="text-sm text-blue-50/95 mt-1">
                  โรคประจำตัว: {selectedPatient.diseases.join(' · ')} ({selectedPatient.channel})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                aria-label="ปิดหน้าต่างรายละเอียด"
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* 3 Metric Summary Boxes */}
              <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <div className="text-xs text-slate-500">คะแนน MAST</div>
                  <div className="font-display text-lg font-bold text-slate-900 mt-0.5">
                    {selectedPatient.assessment.mastBefore} →{' '}
                    <span className="text-emerald-600">
                      {selectedPatient.assessment.mastAfter}
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <div className="text-xs text-slate-500">ความรู้เรื่องยา</div>
                  <div className="font-display text-lg font-bold text-slate-900 mt-0.5">
                    {selectedPatient.assessment.knowledgeBefore} →{' '}
                    <span className="text-[#0052CC]">
                      {selectedPatient.assessment.knowledgeAfter}/10
                    </span>
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5">
                  <div className="text-xs text-slate-500">ยาตกค้าง (รายการ)</div>
                  <div className="font-display text-lg font-bold text-slate-900 mt-0.5">
                    {selectedPatient.homeVisit.leftoverItemsBefore +
                      selectedPatient.homeVisit.expiredItemsBefore}{' '}
                    →{' '}
                    <span className="text-emerald-600">
                      {selectedPatient.homeVisit.leftoverItemsAfter +
                        selectedPatient.homeVisit.expiredItemsAfter}
                    </span>
                  </div>
                </div>
              </div>

              {/* Full Problems List */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-[#0052CC]">
                  ปัญหาการใช้ยาที่พบทั้งหมด ({selectedPatient.homeVisit.problems.length} ข้อ)
                </h3>
                <div className="space-y-2">
                  {selectedPatient.homeVisit.problems.map((prob, i) => (
                    <div
                      key={i}
                      className="px-4 py-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 text-sm text-slate-800 font-medium"
                    >
                      {i + 1}. {prob}
                    </div>
                  ))}
                </div>
              </div>

              {/* Full Leftover Causes List */}
              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-cyan-700">
                  สาเหตุที่มียาเหลือใช้ทั้งหมด ({selectedPatient.homeVisit.leftoverCauses.length} ข้อ)
                </h3>
                <div className="space-y-2">
                  {selectedPatient.homeVisit.leftoverCauses.map((cause, i) => (
                    <div
                      key={i}
                      className="px-4 py-2.5 rounded-2xl bg-cyan-50/70 border border-cyan-100 text-sm text-slate-800 font-medium"
                    >
                      {i + 1}. {cause}
                    </div>
                  ))}
                </div>
              </div>

              {/* Medications Found during Home Visit */}
              {selectedPatient.homeVisit.medications.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-display text-sm font-bold text-slate-800">
                    รายการยาที่คัดแยกจากการเยี่ยมบ้าน ({selectedPatient.homeVisit.medications.length} รายการ)
                  </h3>
                  <div className="space-y-2">
                    {selectedPatient.homeVisit.medications.map((med) => (
                      <div
                        key={med.id}
                        className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{med.drugName}</div>
                          <div className="text-xs text-slate-500">
                            {med.category} · {med.status}
                          </div>
                        </div>
                        <span className="font-bold text-slate-900 tabular-nums whitespace-nowrap">
                          {med.quantity.toLocaleString()} {med.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPatient(null)}
                className="px-5 py-2 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-sm font-semibold transition-colors"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

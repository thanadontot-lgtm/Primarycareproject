import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  LabelList,
} from 'recharts';
import {
  Users,
  ShieldCheck,
  BookOpenCheck,
  Home,
  PackageOpen,
  TrendingDown,
  Sparkles,
  CheckCircle2,
  X,
  Maximize2,
} from 'lucide-react';
import {
  CustomizeConfig,
  EnrichedPatient,
  GalleryItem,
  MedicationItem,
  OverviewSubSection,
} from '../types/dashboard';
import { DEFAULT_HERO_STYLE } from '../data/demoData';
import { summarizeMedicationUnits } from '../utils/dataAdapter';
import { InfoTooltip } from './InfoTooltip';
import {
  GalleryPlaceholderVector,
  HeroWellnessVector,
  MascotLogoSvg,
} from './VectorArtwork';

interface TabOverviewProps {
  config: CustomizeConfig;
  subSection: OverviewSubSection;
  patients: EnrichedPatient[];
  allPatientsCount: number;
  allMedications: MedicationItem[];
  shimmerTick: number;
  onClearFilters: () => void;
}

const FrostedTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; color?: string; dataKey?: string }>;
  label?: string;
  unit?: string;
}> = ({ active, payload, label, unit = '' }) => {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-[0_12px_30px_rgba(0,102,255,0.14)] px-4 py-3 text-sm">
      <div className="font-display font-bold text-slate-900 mb-1.5">{label}</div>
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between gap-4 tabular-nums">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: entry.color || '#0066FF' }}
              />
              {entry.name}
            </span>
            <span className="font-bold text-slate-900">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value} {unit}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TabOverview: React.FC<TabOverviewProps> = ({
  config,
  subSection,
  patients,
  allPatientsCount,
  allMedications,
  shimmerTick,
  onClearFilters,
}) => {
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const metrics = useMemo(() => {
    const n = patients.length;
    if (n === 0) {
      return {
        visitedCount: 0,
        visitedPct: 0,
        mastPassCount: 0,
        mastPassPct: 0,
        knowledgePassCount: 0,
        knowledgePassPct: 0,
        reducedHouseholds: 0,
        reducedHouseholdsPct: 0,
        leftoverBefore: 0,
        leftoverAfter: 0,
        expiredBefore: 0,
        expiredAfter: 0,
        reductionPct: 0,
        avgMastBefore: 0,
        avgMastAfter: 0,
        avgKnowledgeBefore: 0,
        avgKnowledgeAfter: 0,
      };
    }

    const visitedCount = patients.filter((p) => p.visited).length;
    const mastPassCount = patients.filter((p) => p.mastPassed).length;
    const knowledgePassCount = patients.filter((p) => p.knowledgePassed).length;
    const reducedHouseholds = patients.filter((p) => p.leftoverReduced).length;

    const leftoverBefore = patients.reduce((sum, p) => sum + p.homeVisit.leftoverItemsBefore, 0);
    const leftoverAfter = patients.reduce((sum, p) => sum + p.homeVisit.leftoverItemsAfter, 0);
    const expiredBefore = patients.reduce((sum, p) => sum + p.homeVisit.expiredItemsBefore, 0);
    const expiredAfter = patients.reduce((sum, p) => sum + p.homeVisit.expiredItemsAfter, 0);

    const totalBefore = leftoverBefore + expiredBefore;
    const totalAfter = leftoverAfter + expiredAfter;
    const reductionPct =
      totalBefore > 0 ? Math.round(((totalBefore - totalAfter) / totalBefore) * 100) : 0;

    const avgMastBefore = Number(
      (patients.reduce((s, p) => s + p.assessment.mastBefore, 0) / n).toFixed(1)
    );
    const avgMastAfter = Number(
      (patients.reduce((s, p) => s + p.assessment.mastAfter, 0) / n).toFixed(1)
    );
    const avgKnowledgeBefore = Number(
      (patients.reduce((s, p) => s + p.assessment.knowledgeBefore, 0) / n).toFixed(1)
    );
    const avgKnowledgeAfter = Number(
      (patients.reduce((s, p) => s + p.assessment.knowledgeAfter, 0) / n).toFixed(1)
    );

    return {
      visitedCount,
      visitedPct: Math.round((visitedCount / n) * 100),
      mastPassCount,
      mastPassPct: Number(((mastPassCount / n) * 100).toFixed(1)),
      knowledgePassCount,
      knowledgePassPct: Number(((knowledgePassCount / n) * 100).toFixed(1)),
      reducedHouseholds,
      reducedHouseholdsPct: Number(((reducedHouseholds / n) * 100).toFixed(1)),
      leftoverBefore,
      leftoverAfter,
      expiredBefore,
      expiredAfter,
      reductionPct,
      avgMastBefore,
      avgMastAfter,
      avgKnowledgeBefore,
      avgKnowledgeAfter,
    };
  }, [patients]);

  const sortedMedSummary = useMemo(
    () => summarizeMedicationUnits(allMedications),
    [allMedications]
  );

  const medCompareChartData = useMemo(
    () => [
      {
        name: 'ยาเหลือใช้สภาพดี',
        ก่อนโครงการ: metrics.leftoverBefore,
        หลังโครงการ: metrics.leftoverAfter,
      },
      {
        name: 'ยาหมดอายุ/เสื่อมสภาพ',
        ก่อนโครงการ: metrics.expiredBefore,
        หลังโครงการ: metrics.expiredAfter,
      },
    ],
    [metrics.leftoverBefore, metrics.leftoverAfter, metrics.expiredBefore, metrics.expiredAfter]
  );

  const scoreCompareChartData = useMemo(
    () => [
      {
        name: 'คะแนนเฉลี่ย MAST (0–40)',
        ก่อนโครงการ: metrics.avgMastBefore,
        หลังโครงการ: metrics.avgMastAfter,
      },
      {
        name: 'คะแนนความรู้เรื่องยา (0–10)',
        ก่อนโครงการ: metrics.avgKnowledgeBefore,
        หลังโครงการ: metrics.avgKnowledgeAfter,
      },
    ],
    [
      metrics.avgMastBefore,
      metrics.avgMastAfter,
      metrics.avgKnowledgeBefore,
      metrics.avgKnowledgeAfter,
    ]
  );

  if (patients.length === 0) {
    return (
      <div className="glass-card rounded-3xl p-12 text-center">
        <p className="font-display text-xl font-bold text-slate-800">
          ไม่พบกลุ่มเป้าหมายที่ตรงกับตัวกรองที่เลือก
        </p>
        <p className="text-base text-slate-500 mt-1">
          กรุณาล้างตัวกรองบางรายการเพื่อแสดงผลลัพธ์ภาพรวมของโครงการ
        </p>
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 px-6 py-3 rounded-full bg-[#0066FF] text-white text-sm font-semibold hover:bg-[#0052CC] transition-colors"
        >
          ล้างตัวกรองทั้งหมด
        </button>
      </div>
    );
  }

  const hero = config.heroStyle ?? DEFAULT_HERO_STYLE;
  const heroBgStyle: React.CSSProperties = {};
  if (hero.bgMode === 'gradient') {
    heroBgStyle.backgroundImage = `linear-gradient(${hero.bgGradientAngle}deg, ${hero.bgColor}, ${hero.bgGradientTo})`;
  } else if (hero.bgMode === 'solid') {
    heroBgStyle.backgroundColor = hero.bgColor;
  } else {
    heroBgStyle.backgroundColor = hero.bgColor || '#0052CC';
  }

  const heroAlignContainer =
    hero.contentAlign === 'center'
      ? 'items-center text-center'
      : hero.contentAlign === 'right'
        ? 'items-end text-right'
        : 'items-start text-left';

  const heroTitleRowClass =
    hero.iconPosition === 'right'
      ? 'flex-row-reverse items-center gap-4'
      : hero.iconPosition === 'top'
        ? `flex-col gap-3 ${
            hero.contentAlign === 'center'
              ? 'items-center'
              : hero.contentAlign === 'right'
                ? 'items-end'
                : 'items-start'
          }`
        : 'flex-row items-center gap-4';

  const heroJustifyRow =
    hero.contentAlign === 'center'
      ? 'justify-center'
      : hero.contentAlign === 'right'
        ? 'justify-end'
        : 'justify-start';

  return (
    <div className="space-y-6">
      {/* SUB-SECTION 1: Customizable Hero Banner + 5 Spacious KPI Cards */}
      {subSection === 'kpi' && (
        <div className="space-y-6">
          {/* Customizable Hero Banner Card */}
          <section
            style={heroBgStyle}
            className="relative overflow-hidden rounded-3xl shadow-[0_20px_50px_rgba(0,102,255,0.2)] transition-all duration-200"
          >
            {(hero.bgMode === 'image' || config.heroImageUrl) && config.heroImageUrl && (
              <>
                <img
                  src={config.heroImageUrl}
                  alt="ภาพพื้นหลัง Hero โครงการ"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      hero.bgMode === 'image'
                        ? '#0F172A'
                        : `linear-gradient(${hero.bgGradientAngle}deg, ${hero.bgColor}, ${hero.bgGradientTo})`,
                    opacity: Math.max(0.1, config.heroOverlayOpacity / 100),
                  }}
                />
              </>
            )}
            <div className="hero-grain absolute inset-0 pointer-events-none" />
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none" />

            <div
              style={{
                paddingTop: `${hero.paddingY}px`,
                paddingBottom: `${hero.paddingY}px`,
              }}
              className={`relative z-10 grid grid-cols-1 ${
                hero.showIllustration ? 'lg:grid-cols-12' : ''
              } gap-6 items-center px-6 sm:px-8 lg:px-10`}
            >
              <div
                className={`${
                  hero.showIllustration ? 'lg:col-span-7' : 'max-w-4xl mx-auto w-full'
                } flex flex-col space-y-4 ${heroAlignContainer}`}
              >
                <div
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-md border text-sm font-medium"
                  style={{
                    color: hero.textColor,
                    borderColor: 'rgba(255,255,255,0.28)',
                    backgroundColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <span>{config.communityName}</span>
                  <span className="opacity-60">·</span>
                  <span className="tabular-nums">6 เดือน</span>
                </div>

                {/* Title + Customizable Icon Position & Size */}
                <div className={`flex ${heroTitleRowClass} ${heroJustifyRow}`}>
                  {hero.iconPosition !== 'hidden' && (
                    <div
                      style={{
                        width: `${hero.iconSize}px`,
                        height: `${hero.iconSize}px`,
                      }}
                      className={`${hero.iconRadius} overflow-hidden shrink-0 border border-white/40 bg-white/15 backdrop-blur-sm shadow-md flex items-center justify-center`}
                    >
                      {config.logoUrl ? (
                        <img
                          src={config.logoUrl}
                          alt="มาสคอตโครงการ"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <MascotLogoSvg className="w-full h-full" />
                      )}
                    </div>
                  )}

                  <h1
                    style={{
                      fontSize: `${hero.titleSize}px`,
                      color: hero.textColor,
                      lineHeight: 1.2,
                    }}
                    className="font-display font-bold tracking-tight break-words"
                  >
                    {config.projectTitle}
                  </h1>
                </div>

                <p
                  style={{
                    fontSize: `${hero.taglineSize}px`,
                    color: hero.taglineColor,
                  }}
                  className="leading-relaxed max-w-2xl"
                >
                  {config.tagline}
                </p>

                {hero.showBadges && (
                  <div className={`flex flex-wrap items-center gap-2.5 pt-1 text-sm tabular-nums ${heroJustifyRow}`}>
                    <div
                      style={{
                        color: hero.textColor,
                        borderColor: 'rgba(255,255,255,0.28)',
                        backgroundColor: 'rgba(255,255,255,0.16)',
                      }}
                      className="px-4 py-2 rounded-full backdrop-blur-md border font-semibold"
                    >
                      กลุ่มเป้าหมาย {patients.length} / {allPatientsCount} ราย
                    </div>
                    <div
                      style={{
                        color: hero.textColor,
                        borderColor: 'rgba(167,243,208,0.45)',
                        backgroundColor: 'rgba(16,185,129,0.28)',
                      }}
                      className="px-4 py-2 rounded-full backdrop-blur-md border font-bold"
                    >
                      ปริมาณยาตกค้างลดลง {metrics.reductionPct}%
                    </div>
                    <div
                      style={{
                        color: hero.textColor,
                        borderColor: 'rgba(255,255,255,0.28)',
                        backgroundColor: 'rgba(255,255,255,0.16)',
                      }}
                      className="px-4 py-2 rounded-full backdrop-blur-md border font-semibold"
                    >
                      คัดแยกครบ {sortedMedSummary.totalItems} รายการยา
                    </div>
                  </div>
                )}
              </div>

              {hero.showIllustration && (
                <div className="lg:col-span-5 flex items-center justify-center">
                  {config.heroImageUrl ? (
                    <div className="w-full max-w-md aspect-[16/10] rounded-3xl overflow-hidden border border-white/30 bg-white/10 backdrop-blur-md shadow-xl">
                      <img
                        src={config.heroImageUrl}
                        alt="ภาพกิจกรรมโครงการยาไม่ค้าง บ้านไม่รก"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full max-w-md">
                      <HeroWellnessVector className="w-full h-auto drop-shadow-[0_14px_24px_rgba(0,40,120,0.2)]" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 5 KPI Cards (Spacious 3+2 / 2-col layout with larger fonts) */}
          <section aria-label="ตัวชี้วัดความสำเร็จ 5 ด้าน" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* KPI 1 */}
            <article
              key={`kpi1-${shimmerTick}`}
              className={`glass-card rounded-3xl p-6 flex flex-col justify-between ${
                shimmerTick > 0 ? 'kpi-shimmer' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 whitespace-nowrap">
                  เยี่ยมบ้าน {metrics.visitedPct}%
                </span>
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-500">กลุ่มเป้าหมายที่ดูแลครบ</p>
                <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                    {metrics.visitedCount}/{patients.length}
                  </span>
                  <span className="text-sm font-medium text-slate-500">คน</span>
                </div>
              </div>
              <div className="mt-5">
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0066FF] to-[#10B981]"
                    style={{ width: `${Math.min(100, metrics.visitedPct)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">เป้าหมายเยี่ยมบ้านครบ 100%</p>
              </div>
            </article>

            {/* KPI 2 */}
            <article
              key={`kpi2-${shimmerTick}`}
              className={`glass-card rounded-3xl p-6 flex flex-col justify-between ${
                shimmerTick > 0 ? 'kpi-shimmer' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-cyan-50 text-[#06B6D4] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${
                      metrics.mastPassPct >= 80
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                        : 'bg-amber-50 text-amber-700 border-amber-200/70'
                    }`}
                  >
                    เป้า ≥ 80%
                  </span>
                  <InfoTooltip
                    title="เกณฑ์ผ่านแบบประเมิน MAST"
                    content="คะแนน MAST เต็ม 40 คะแนน (ยิ่งน้อยยิ่งดี) ผ่านเกณฑ์เมื่อคะแนนหลังโครงการ ≤ 6 คะแนน หรือลดลงจากก่อนโครงการ ≥ 20%"
                  />
                </div>
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-500">ผ่านเกณฑ์ MAST</p>
                <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                    {metrics.mastPassPct}%
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    ({metrics.mastPassCount}/{patients.length} คน)
                  </span>
                </div>
              </div>
              <div className="mt-5">
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0066FF] via-[#06B6D4] to-[#10B981]"
                    style={{ width: `${Math.min(100, metrics.mastPassPct)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  คะแนน ≤ 6 หรือลดลง ≥ 20% (เฉลี่ย {metrics.avgMastBefore} → {metrics.avgMastAfter})
                </p>
              </div>
            </article>

            {/* KPI 3 */}
            <article
              key={`kpi3-${shimmerTick}`}
              className={`glass-card rounded-3xl p-6 flex flex-col justify-between ${
                shimmerTick > 0 ? 'kpi-shimmer' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#2563EB] flex items-center justify-center shrink-0">
                  <BookOpenCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${
                      metrics.knowledgePassPct >= 80
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                        : 'bg-amber-50 text-amber-700 border-amber-200/70'
                    }`}
                  >
                    เป้า ≥ 80%
                  </span>
                  <InfoTooltip
                    title="เกณฑ์ผ่านความรู้เรื่องยา"
                    content="แบบทดสอบความรู้การใช้ยาและการเก็บรักษายาที่บ้าน เต็ม 10 คะแนน ผ่านเกณฑ์ที่ระดับ ≥ 8 คะแนน"
                  />
                </div>
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-500">ผ่านเกณฑ์ความรู้เรื่องยา</p>
                <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                    {metrics.knowledgePassPct}%
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    ({metrics.knowledgePassCount}/{patients.length} คน)
                  </span>
                </div>
              </div>
              <div className="mt-5">
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#2DD4BF]"
                    style={{ width: `${Math.min(100, metrics.knowledgePassPct)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  คะแนน ≥ 8/10 (เฉลี่ย {metrics.avgKnowledgeBefore} → {metrics.avgKnowledgeAfter})
                </p>
              </div>
            </article>

            {/* KPI 4 */}
            <article
              key={`kpi4-${shimmerTick}`}
              className={`glass-card rounded-3xl p-6 flex flex-col justify-between ${
                shimmerTick > 0 ? 'kpi-shimmer' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Home className="w-6 h-6" />
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${
                    metrics.reducedHouseholdsPct >= 80
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                      : 'bg-amber-50 text-amber-700 border-amber-200/70'
                  }`}
                >
                  เป้า ≥ 80%
                </span>
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-slate-500">ครัวเรือนที่ยาตกค้างลดลง</p>
                <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                    {metrics.reducedHouseholdsPct}%
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    ({metrics.reducedHouseholds} ครัวเรือน)
                  </span>
                </div>
              </div>
              <div className="mt-5">
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] to-[#10B981]"
                    style={{ width: `${Math.min(100, metrics.reducedHouseholdsPct)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">เป้าหมาย ≥ 24 ครัวเรือน (80%)</p>
              </div>
            </article>

            {/* KPI 5 — ยอดยาที่คัดแยกทั้งหมด (Span 2 cols on desktop for super clean 3 + 2 balance) */}
            <article
              key={`kpi5-${shimmerTick}`}
              className={`glass-card rounded-3xl p-6 md:col-span-2 flex flex-col justify-between ${
                shimmerTick > 0 ? 'kpi-shimmer' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#0066FF] flex items-center justify-center shrink-0">
                    <PackageOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-500">ยอดยาที่คัดแยกทั้งหมด</p>
                    <p className="text-xs text-slate-400">
                      รวมจากการเยี่ยมบ้านและจุดรับยา รพ.สต.บ้านทุ่งสุข (กล่อง 1–2)
                    </p>
                  </div>
                </div>
                <InfoTooltip
                  title="ยอดยาที่คัดแยกทั้งหมด"
                  content="แสดงเป็นจำนวนรายการยาและจำนวนหน่วยจริง (เม็ด/แผง/ขวด) แยกป้ายระหว่างยาเหลือใช้สภาพดีและยาหมดอายุ"
                />
              </div>

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4 tabular-nums">
                <div>
                  <span className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                    {sortedMedSummary.totalItems}
                  </span>
                  <span className="text-base font-semibold text-slate-600 ml-2">รายการยา</span>
                  <p className="text-sm font-semibold text-[#0052CC] mt-1">
                    รวม {sortedMedSummary.totalUnits.toLocaleString()} หน่วย
                    <span className="font-normal text-slate-500">
                      {' '}
                      ({sortedMedSummary.byUnit.เม็ด.toLocaleString()} เม็ด ·{' '}
                      {sortedMedSummary.byUnit.แผง} แผง · {sortedMedSummary.byUnit.ขวด} ขวด)
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="px-4 py-2 rounded-full bg-blue-50 text-[#0052CC] border border-blue-200/80 font-bold whitespace-nowrap">
                    ยาเหลือใช้ {sortedMedSummary.goodItems} รายการ ({sortedMedSummary.goodUnits.toLocaleString()} หน่วย)
                  </span>
                  <span className="px-4 py-2 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 font-bold whitespace-nowrap">
                    ยาหมดอายุ {sortedMedSummary.expiredItems} รายการ ({sortedMedSummary.expiredUnits.toLocaleString()} หน่วย)
                  </span>
                </div>
              </div>
            </article>
          </section>
        </div>
      )}

      {/* SUB-SECTION 2: Spacious Before vs After Charts with Direct Value Labels (Zero Flicker) */}
      {subSection === 'charts' && (
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Left Chart: Leftover & Expired Medication Items Only */}
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  จำนวนรายการยาเหลือใช้และยาหมดอายุ ก่อน–หลัง
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  เปรียบเทียบจำนวนรายการยาตกค้างในครัวเรือนทั้ง {patients.length} ราย (หน่วย: รายการยา)
                </p>
              </div>

              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 tabular-nums">
                <TrendingDown className="w-4 h-4" />
                ลดลง {metrics.reductionPct}%
              </span>
            </div>

            <div className="h-80 sm:h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={medCompareChartData} barGap={18} margin={{ top: 28, right: 16, left: 0, bottom: 8 }}>
                  <defs>
                    <linearGradient id="barBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0066FF" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                    <linearGradient id="barMintGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#2DD4BF" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#334155', fontSize: 14, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    tickFormatter={(v) => `${v}`}
                    tick={{ fill: '#64748B', fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(0, 102, 255, 0.05)' }}
                    content={<FrostedTooltip unit="รายการ" />}
                  />
                  <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '12px' }} />
                  <Bar
                    dataKey="ก่อนโครงการ"
                    fill="url(#barBlueGrad)"
                    radius={[14, 14, 4, 4]}
                    maxBarSize={72}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="ก่อนโครงการ"
                      position="top"
                      formatter={(v: unknown) => `${Number(v).toLocaleString()} รายการ`}
                      style={{ fill: '#1E40AF', fontSize: 13, fontWeight: 700 }}
                    />
                  </Bar>
                  <Bar
                    dataKey="หลังโครงการ"
                    fill="url(#barMintGrad)"
                    radius={[14, 14, 4, 4]}
                    maxBarSize={72}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="หลังโครงการ"
                      position="top"
                      formatter={(v: unknown) => `${Number(v).toLocaleString()} รายการ`}
                      style={{ fill: '#047857', fontSize: 13, fontWeight: 700 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right Chart */}
          <div className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    คะแนนเฉลี่ย MAST และความรู้เรื่องยา ก่อน–หลัง
                  </h2>
                  <InfoTooltip
                    title="การแปลผลคะแนน"
                    content="คะแนน MAST (0–40) ยิ่งลดลงยิ่งแสดงว่าพฤติกรรมการใช้ยาปลอดภัยขึ้น ส่วนคะแนนความรู้เรื่องยา (0–10) ยิ่งเพิ่มขึ้นยิ่งดี (เกณฑ์ผ่าน ≥ 8 คะแนน)"
                  />
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  MAST ลดจาก {metrics.avgMastBefore} → {metrics.avgMastAfter} คะแนน · ความรู้เพิ่มจาก{' '}
                  {metrics.avgKnowledgeBefore} → {metrics.avgKnowledgeAfter} คะแนน
                </p>
              </div>
            </div>

            <div className="h-80 sm:h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreCompareChartData} barGap={18} margin={{ top: 28, right: 16, left: 0, bottom: 8 }}>
                  <defs>
                    <linearGradient id="scoreBeforeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563EB" />
                      <stop offset="100%" stopColor="#60A5FA" />
                    </linearGradient>
                    <linearGradient id="scoreAfterGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#06B6D4" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#334155', fontSize: 14, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis tick={{ fill: '#64748B', fontSize: 13 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(6, 182, 212, 0.06)' }}
                    content={<FrostedTooltip unit="คะแนน" />}
                  />
                  <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '12px' }} />
                  <Bar
                    dataKey="ก่อนโครงการ"
                    fill="url(#scoreBeforeGrad)"
                    radius={[14, 14, 4, 4]}
                    maxBarSize={72}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="ก่อนโครงการ"
                      position="top"
                      style={{ fill: '#1D4ED8', fontSize: 14, fontWeight: 700 }}
                    />
                  </Bar>
                  <Bar
                    dataKey="หลังโครงการ"
                    fill="url(#scoreAfterGrad)"
                    radius={[14, 14, 4, 4]}
                    maxBarSize={72}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="หลังโครงการ"
                      position="top"
                      style={{ fill: '#047857', fontSize: 14, fontWeight: 700 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}

      {/* SUB-SECTION 3: Key Takeaways + Activity Gallery */}
      {subSection === 'summary' && (
        <div className="space-y-6">
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#06B6D4] to-[#10B981] text-white flex items-center justify-center shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  สรุปผลลัพธ์สำคัญของโครงการ (Key Takeaways)
                </h2>
                <p className="text-sm text-slate-500">
                  แก้ไขข้อความทั้ง 3 ข้อได้ทันทีในเมนู “ปรับแต่งเว็บ”
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {config.keyTakeaways.map((text, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl bg-gradient-to-b from-white/95 to-blue-50/45 border border-blue-100/80 p-6 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-gradient-to-r from-[#0066FF] to-[#06B6D4] text-white text-sm font-bold flex items-center justify-center tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  </div>
                  <p className="text-base text-slate-700 leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
          </section>

          {config.showGallery && config.gallery.length > 0 && (
            <section className="glass-card rounded-3xl p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  แกลเลอรีภาพกิจกรรมและจุดรับยาชุมชน
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  อัปโหลดภาพถ่ายจริง เพิ่ม ลบ และใส่คำบรรยายใต้ภาพได้ในเมนู “ปรับแต่งเว็บ”
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {config.gallery.map((item, idx) => (
                  <div
                    key={item.id}
                    className="group rounded-3xl overflow-hidden bg-white/90 border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <GalleryPlaceholderVector variant={idx} label={item.title} />
                      )}
                      <span className="absolute top-3 left-3 px-3.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-xs font-bold text-[#0052CC] shadow-sm">
                        {item.tag}
                      </span>
                      {item.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setLightboxItem(item)}
                          aria-label={`ขยายภาพ ${item.title}`}
                          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-900/55 hover:bg-slate-900/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity no-print"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-display font-bold text-base text-slate-900">{item.title}</h3>
                      <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{item.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 no-print"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-3xl w-full rounded-3xl overflow-hidden bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <img
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                referrerPolicy="no-referrer"
                className="w-full max-h-[70vh] object-contain bg-slate-950"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="ปิดหน้าต่างขยายภาพ"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-slate-800 flex items-center justify-center shadow-md hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <h3 className="font-display font-bold text-lg text-slate-900">
                {lightboxItem.title}
              </h3>
              <p className="text-sm text-slate-600 mt-1">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

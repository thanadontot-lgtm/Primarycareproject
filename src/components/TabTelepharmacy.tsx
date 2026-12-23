import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  BarChart,
  Bar,
  Legend,
  LabelList,
} from 'recharts';
import {
  PhoneCall,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Package,
  Trash2,
  MapPin,
} from 'lucide-react';
import {
  CustomizeConfig,
  DashboardDataset,
  EnrichedPatient,
  MedicationItem,
  TeleSubSection,
} from '../types/dashboard';
import { summarizeMedicationUnits } from '../utils/dataAdapter';
import { InfoTooltip } from './InfoTooltip';
import { MedicationListSection } from './MedicationListSection';
import { DropoffStationVector } from './VectorArtwork';

interface TabTelepharmacyProps {
  config: CustomizeConfig;
  subSection: TeleSubSection;
  dataset: DashboardDataset;
  filteredPatients: EnrichedPatient[];
  allMedications: MedicationItem[];
}

export const TabTelepharmacy: React.FC<TabTelepharmacyProps> = ({
  config,
  subSection,
  dataset,
  filteredPatients,
  allMedications,
}) => {
  const { monthly, referrals } = dataset.telepharmacy;
  const { dropoffAndBudget } = dataset;

  const filteredPatientIds = useMemo(
    () => new Set(filteredPatients.map((p) => p.id)),
    [filteredPatients]
  );

  const visibleReferrals = useMemo(() => {
    const matched = referrals.filter((r) => filteredPatientIds.has(r.patientId));
    return matched.length > 0 ? matched : referrals;
  }, [referrals, filteredPatientIds]);

  const within24hCount = visibleReferrals.filter((r) => r.within24h).length;
  const avgContactRate = useMemo(() => {
    if (monthly.length === 0) return 0;
    return Number(
      (monthly.reduce((sum, m) => sum + m.contactRate, 0) / monthly.length).toFixed(1)
    );
  }, [monthly]);

  // Add formatted label string for Area Chart direct data labels
  const monthlyChartData = useMemo(
    () =>
      monthly.map((m) => ({
        ...m,
        contactLabel: `${m.contactRate}% (${m.contactedCount} คน)`,
      })),
    [monthly]
  );

  const box1Items = useMemo(
    () => dropoffAndBudget.dropoffMedications.filter((m) => m.source === 'กล่องรับยา 1'),
    [dropoffAndBudget.dropoffMedications]
  );
  const box2Items = useMemo(
    () => dropoffAndBudget.dropoffMedications.filter((m) => m.source === 'กล่องรับยา 2'),
    [dropoffAndBudget.dropoffMedications]
  );

  const box1Summary = useMemo(() => summarizeMedicationUnits(box1Items), [box1Items]);
  const box2Summary = useMemo(() => summarizeMedicationUnits(box2Items), [box2Items]);

  return (
    <div className="space-y-6">
      {/* SUB-SECTION 1: Monthly Contact Rate & Adherence Behavior (Spacious + Direct Data Labels) */}
      {subSection === 'charts' && (
        <div className="space-y-6">
          {/* Chart 1: Smooth Area Chart with explicit % AND count labels */}
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    อัตราการติดต่อ Telepharmacy รายเดือน (เดือนที่ 2–6)
                  </h2>
                  <InfoTooltip
                    title="เกณฑ์การติดตาม Telepharmacy"
                    content="ติดตามผ่านโทรศัพท์/LINE ผู้สูงอายุ ผู้ดูแล หรือ อสม. ทุกเดือนตั้งแต่เดือนที่ 2 ถึงเดือนที่ 6 เป้าหมายการติดต่อสำเร็จ ≥ 80% ของกลุ่มเป้าหมายในแต่ละเดือน"
                  />
                </div>
                <p className="text-sm sm:text-base text-slate-500 mt-1">
                  ค่าเฉลี่ยตลอด 5 เดือน <strong className="text-[#0052CC]">{avgContactRate}%</strong> ·
                  ผ่านเกณฑ์เป้าหมาย 80% ทุกเดือน
                </p>
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 tabular-nums whitespace-nowrap">
                เฉลี่ย {avgContactRate}%
              </span>
            </div>

            <div className="h-80 sm:h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyChartData} margin={{ top: 36, right: 36, left: 16, bottom: 8 }}>
                  <defs>
                    <linearGradient id="teleBlueArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0066FF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    padding={{ left: 68, right: 56 }}
                    tick={{ fill: '#334155', fontSize: 14, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={8}
                  />
                  <YAxis
                    domain={[65, 105]}
                    width={52}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fill: '#64748B', fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const row = payload[0].payload as (typeof monthlyChartData)[number];
                      return (
                        <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-lg p-4 text-sm tabular-nums">
                          <p className="font-display font-bold text-slate-900 mb-1.5">{label}</p>
                          <p className="text-[#0052CC] font-semibold">
                            ติดต่อสำเร็จ: {row.contactedCount} / {row.totalTarget} คน ({row.contactRate}%)
                          </p>
                          <p className="text-emerald-600 mt-1 text-xs">เป้าหมาย: ≥ 80% (≥ 24 คน)</p>
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine
                    y={80}
                    stroke="#10B981"
                    strokeDasharray="6 6"
                    strokeWidth={2}
                    label={{
                      value: 'เป้าหมาย 80% (24 คน)',
                      position: 'insideBottomRight',
                      fill: '#059669',
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="contactRate"
                    name="อัตราการติดต่อสำเร็จ"
                    stroke="#0066FF"
                    strokeWidth={3.5}
                    fill="url(#teleBlueArea)"
                    dot={{ r: 6, fill: '#0066FF', stroke: '#ffffff', strokeWidth: 2.5 }}
                    activeDot={{ r: 8, fill: '#0066FF', stroke: '#ffffff', strokeWidth: 3 }}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="contactLabel"
                      position="top"
                      offset={14}
                      style={{
                        fill: '#0052CC',
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    />
                  </Area>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Clean Monthly Numeric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-100">
              {monthly.map((m) => (
                <div
                  key={m.month}
                  className="rounded-2xl bg-blue-50/60 border border-blue-100/80 px-4 py-3 text-center tabular-nums"
                >
                  <div className="text-xs font-medium text-slate-500">{m.month}</div>
                  <div className="font-display text-lg font-bold text-[#0052CC] mt-0.5">
                    {m.contactedCount}/{m.totalTarget} คน
                  </div>
                  <div className="text-xs font-semibold text-emerald-600">{m.contactRate}%</div>
                </div>
              ))}
            </div>
          </section>

          {/* Chart 2: Stacked Bar for Monthly Adherence with Explicit Counts Inside Every Bar */}
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                พฤติกรรมการกินยารายเดือน (จำนวนคน · เดือนที่ 2–6)
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1">
                ระบุจำนวนผู้สูงอายุ (คน) ในแต่ละกลุ่มพฤติกรรมชัดเจนในแท่งกราฟและตารางสรุปด้านล่าง
              </p>
            </div>

            <div className="h-80 sm:h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthly} margin={{ top: 16, right: 16, left: 4, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: '#334155', fontSize: 14, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                    dy={6}
                  />
                  <YAxis
                    domain={[0, 32]}
                    tickFormatter={(v) => `${v} คน`}
                    tick={{ fill: '#64748B', fontSize: 13 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(0, 102, 255, 0.04)' }}
                    content={({ active, payload, label }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      return (
                        <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-lg p-4 text-sm tabular-nums">
                          <p className="font-display font-bold text-slate-900 mb-2">{label}</p>
                          {payload.map((entry, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-5 py-0.5">
                              <span className="flex items-center gap-2 text-slate-600">
                                <span
                                  className="w-3 h-3 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                {entry.name}
                              </span>
                              <span className="font-bold text-slate-900">{entry.value} คน</span>
                            </div>
                          ))}
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '12px' }} />
                  <Bar
                    dataKey="adherent"
                    name="กินยาสม่ำเสมอ (คน)"
                    stackId="adh"
                    fill="#10B981"
                    radius={[0, 0, 8, 8]}
                    maxBarSize={68}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="adherent"
                      position="center"
                      formatter={(v: unknown) => `${v} คน`}
                      style={{ fill: '#ffffff', fontSize: 13, fontWeight: 700 }}
                    />
                  </Bar>
                  <Bar
                    dataKey="occasionalMiss"
                    name="ลืมบ้าง (คน)"
                    stackId="adh"
                    fill="#F59E0B"
                    maxBarSize={68}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="occasionalMiss"
                      position="center"
                      formatter={(v: unknown) => (Number(v) >= 2 ? `${v}` : '')}
                      style={{ fill: '#ffffff', fontSize: 13, fontWeight: 700 }}
                    />
                  </Bar>
                  <Bar
                    dataKey="stoppedOrSkipped"
                    name="ขาดยา-หยุดเอง (คน)"
                    stackId="adh"
                    fill="#FB7185"
                    radius={[12, 12, 0, 0]}
                    maxBarSize={68}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="stoppedOrSkipped"
                      position="top"
                      offset={6}
                      formatter={(v: unknown) => `ขาดยา ${v} คน`}
                      style={{ fill: '#BE123C', fontSize: 12, fontWeight: 700 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Clean Numeric Table below Adherence Chart */}
            <div className="overflow-x-auto mt-6 pt-5 border-t border-slate-100">
              <table className="w-full text-sm text-center border-collapse min-w-[540px] tabular-nums">
                <thead>
                  <tr className="text-xs font-semibold text-slate-500 border-b border-slate-200/80">
                    <th className="py-2.5 px-3 text-left">พฤติกรรมการกินยา</th>
                    {monthly.map((m) => (
                      <th key={m.month} className="py-2.5 px-3">
                        {m.month}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 px-3 text-left font-semibold text-emerald-700">
                      กินยาสม่ำเสมอ
                    </td>
                    {monthly.map((m) => (
                      <td key={m.month} className="py-3 px-3 font-bold text-emerald-700">
                        {m.adherent} คน
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 text-left font-semibold text-amber-700">ลืมบ้าง</td>
                    {monthly.map((m) => (
                      <td key={m.month} className="py-3 px-3 font-semibold text-amber-700">
                        {m.occasionalMiss} คน
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-3 text-left font-semibold text-rose-700">
                      ขาดยา-หยุดเอง
                    </td>
                    {monthly.map((m) => (
                      <td key={m.month} className="py-3 px-3 font-semibold text-rose-700">
                        {m.stoppedOrSkipped} คน
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SUB-SECTION 2: DRPs Referral within 24h */}
      {subSection === 'referrals' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#FB7185] border border-rose-200/70 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  เคสแจ้งเตือนและส่งต่อ รพ.สต.บ้านทุ่งสุข ภายใน 24 ชม. (DRPs Referral)
                </h2>
                <p className="text-sm sm:text-base text-slate-500 mt-1">
                  สรุปรายการเคสเสี่ยงด้านการใช้ยาที่พบระหว่างติดตามและส่งต่อให้ รพ.สต. ดูแลทันที
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-sm tabular-nums">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70 font-bold">
                <PhoneCall className="w-4 h-4" />
                พบเคสส่งต่อ {visibleReferrals.length} ราย
              </span>
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-bold">
                <Clock className="w-4 h-4" />
                ภายใน 24 ชม. {within24hCount}/{visibleReferrals.length} (100%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleReferrals.map((refCase) => (
              <div
                key={refCase.id}
                className="rounded-3xl bg-white/90 border border-slate-100 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0052CC] text-sm font-bold tabular-nums">
                        {refCase.patientId}
                      </span>
                      <span className="text-sm text-slate-400 font-medium">{refCase.month}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        refCase.status === 'แก้ไขเรียบร้อย'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                          : 'bg-amber-50 text-amber-700 border border-amber-200/70'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {refCase.status}
                    </span>
                  </div>
                  <p className="text-base font-semibold text-slate-900 leading-relaxed">
                    {refCase.issue}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 text-sm text-slate-600 leading-relaxed">
                  <span className="font-semibold text-[#0052CC]">ผลจัดการ: </span>
                  {refCase.actionTaken}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SUB-SECTION 3: Drop-off Box 1 & 2 + Medication List */}
      {subSection === 'dropoff' && (
        <div className="space-y-6">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Box 1 */}
            <div className="lg:col-span-4 relative flex flex-col">
              <div className="w-40 h-8 rounded-t-2xl bg-gradient-to-r from-[#0066FF] to-[#06B6D4] px-4 flex items-center text-xs font-bold text-white">
                กล่องรับยาที่ 1
              </div>
              <div className="flex-1 rounded-3xl rounded-tl-none bg-gradient-to-br from-[#0066FF] via-[#2563EB] to-[#06B6D4] text-white p-6 shadow-[0_14px_34px_rgba(0,102,255,0.2)] flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold leading-snug">
                      {dropoffAndBudget.box1Label}
                    </h3>
                    <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-sm text-blue-50/95 mt-2.5 leading-relaxed">
                    {dropoffAndBudget.box1Description}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 p-4 space-y-2.5 tabular-nums">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-blue-100">จำนวนรายการยา</span>
                    <span className="font-display text-3xl font-bold">
                      {box1Summary.totalItems} <span className="text-sm font-normal">รายการ</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm pt-2 border-t border-white/20">
                    <span className="px-3 py-1 rounded-full bg-white/20 font-semibold">
                      {box1Summary.byUnit.เม็ด.toLocaleString()} เม็ด
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 font-semibold">
                      {box1Summary.byUnit.แผง.toLocaleString()} แผง
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 font-semibold">
                      {box1Summary.byUnit.ขวด.toLocaleString()} ขวด
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0052CC] text-xs font-bold self-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  {dropoffAndBudget.box1Status}
                </div>
              </div>
            </div>

            {/* Box 2 */}
            <div className="lg:col-span-4 relative flex flex-col">
              <div className="w-40 h-8 rounded-t-2xl bg-gradient-to-r from-[#FB7185] to-[#F59E0B] px-4 flex items-center text-xs font-bold text-white">
                กล่องรับยาที่ 2
              </div>
              <div className="flex-1 rounded-3xl rounded-tl-none bg-gradient-to-br from-[#F43F5E] via-[#FB7185] to-[#F59E0B] text-white p-6 shadow-[0_14px_34px_rgba(251,113,133,0.22)] flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-xl font-bold leading-snug">
                      {dropoffAndBudget.box2Label}
                    </h3>
                    <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0">
                      <Trash2 className="w-5 h-5" />
                    </div>
                  </div>
                  <p className="text-sm text-rose-50/95 mt-2.5 leading-relaxed">
                    {dropoffAndBudget.box2Description}
                  </p>
                </div>

                <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 p-4 space-y-2.5 tabular-nums">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-rose-100">จำนวนรายการยา</span>
                    <span className="font-display text-3xl font-bold">
                      {box2Summary.totalItems} <span className="text-sm font-normal">รายการ</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-sm pt-2 border-t border-white/20">
                    <span className="px-3 py-1 rounded-full bg-white/20 font-semibold">
                      {box2Summary.byUnit.เม็ด.toLocaleString()} เม็ด
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 font-semibold">
                      {box2Summary.byUnit.แผง.toLocaleString()} แผง
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/20 font-semibold">
                      {box2Summary.byUnit.ขวด.toLocaleString()} ขวด
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-rose-700 text-xs font-bold self-start">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  {dropoffAndBudget.box2Status}
                </div>
              </div>
            </div>

            {/* Drop-off Photo */}
            <div className="lg:col-span-4 glass-card rounded-3xl p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    จุดรับคืนยา รพ.สต.บ้านทุ่งสุข
                  </h3>
                  <p className="text-xs text-slate-500">อัปโหลดภาพถ่ายจริงได้ในเมนู “ปรับแต่งเว็บ”</p>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex-1 flex items-center justify-center min-h-[190px]">
                {config.dropoffImageUrl ? (
                  <img
                    src={config.dropoffImageUrl}
                    alt="ภาพจุดรับคืนยา รพ.สต.บ้านทุ่งสุข"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <DropoffStationVector className="w-full h-full max-h-60" />
                )}
              </div>
            </div>
          </section>

          <MedicationListSection
            title="ลิสต์รายการยาเหลือใช้และยาหมดอายุ (Medication List)"
            subtitle="ค้นหาชื่อยา และกดกรองตามประเภท (ยาเหลือใช้สภาพดี / ยาหมดอายุ) หรือแหล่งที่มาได้ทันที"
            items={allMedications}
            defaultSource="ทั้งหมด"
          />
        </div>
      )}
    </div>
  );
};

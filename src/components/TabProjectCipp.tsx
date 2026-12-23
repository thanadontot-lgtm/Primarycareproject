import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  Users,
  FileText,
  Megaphone,
  Package,
  Radio,
  CheckCircle2,
} from 'lucide-react';
import {
  CippRow,
  DashboardDataset,
  ProjectSubSection,
  ResourceInputItem,
} from '../types/dashboard';

interface TabProjectCippProps {
  subSection: ProjectSubSection;
  dataset: DashboardDataset;
}

const RESOURCE_ICONS: Record<ResourceInputItem['iconKey'], React.ReactNode> = {
  team: <Users className="w-5 h-5" />,
  leaflet: <FileText className="w-5 h-5" />,
  poster: <Megaphone className="w-5 h-5" />,
  box: <Package className="w-5 h-5" />,
  pr: <Radio className="w-5 h-5" />,
};

const DIMENSION_STYLES: Record<CippRow['dimension'], string> = {
  Context: 'bg-blue-50 text-[#0052CC] border-blue-200/70',
  Input: 'bg-cyan-50 text-cyan-800 border-cyan-200/70',
  Process: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
  Product: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
};

export const TabProjectCipp: React.FC<TabProjectCippProps> = ({ subSection, dataset }) => {
  const { resources, budgetTotal, budgetCategories, cippRows } = dataset.dropoffAndBudget;
  const [cippFilter, setCippFilter] = useState<'ALL' | CippRow['dimension']>('ALL');

  const visibleCippRows =
    cippFilter === 'ALL' ? cippRows : cippRows.filter((row) => row.dimension === cippFilter);

  return (
    <div className="space-y-6">
      {/* SUB-SECTION 1: Budget & Input Resources */}
      {subSection === 'budget' && (
        <div className="space-y-6">
          {/* Budget Donut + Detailed Breakdown */}
          <section className="glass-card rounded-3xl p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                งบประมาณโครงการรวม {budgetTotal.toLocaleString()} บาท
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1">
                สัดส่วนและมูลค่างบประมาณแยกตามหมวดหมู่ค่าใช้จ่ายทั้งหมด
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5 h-72 w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={budgetCategories}
                      dataKey="amount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={76}
                      outerRadius={112}
                      paddingAngle={4}
                      strokeWidth={0}
                      isAnimationActive={false}
                    >
                      {budgetCategories.map((cat) => (
                        <Cell key={cat.name} fill={cat.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val: unknown, name: unknown) => [
                        `${Number(val).toLocaleString()} บาท`,
                        String(name),
                      ]}
                      contentStyle={{
                        borderRadius: '16px',
                        border: '1px solid #DBEAFE',
                        backgroundColor: 'rgba(255,255,255,0.96)',
                        fontSize: '13px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs font-medium text-slate-400">งบประมาณรวม</span>
                  <span className="font-display text-3xl font-bold text-[#0052CC] tabular-nums">
                    {budgetTotal.toLocaleString()}
                  </span>
                  <span className="text-sm font-medium text-slate-500">บาท</span>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3.5">
                {budgetCategories.map((cat) => {
                  const pct = Number(((cat.amount / budgetTotal) * 100).toFixed(1));
                  return (
                    <div
                      key={cat.name}
                      className="rounded-2xl bg-white/85 border border-slate-100 p-4 sm:p-5 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full mt-1 shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-base text-slate-900">
                            {cat.name}
                          </p>
                          <p className="text-sm text-slate-500 mt-0.5">{cat.detail}</p>
                        </div>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <p className="font-display text-lg font-bold text-slate-900">
                          {cat.amount.toLocaleString()} บาท
                        </p>
                        <p className="text-xs font-semibold text-[#0052CC]">{pct}%</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Resource Readiness Cards */}
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                ข้อมูลทรัพยากรและปัจจัยนำเข้า (Input Resources)
              </h2>
              <p className="text-sm text-slate-500">
                จำนวนบุคลากร สื่อ อุปกรณ์ และช่องทางสนับสนุนในพื้นที่ชุมชนบ้านทุ่งสุข
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {resources.map((res) => (
                <div
                  key={res.title}
                  className="glass-card rounded-3xl p-6 flex flex-col justify-between"
                >
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0066FF]/12 to-[#06B6D4]/18 text-[#0066FF] flex items-center justify-center mb-4">
                    {RESOURCE_ICONS[res.iconKey]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">{res.title}</p>
                    <p className="font-display text-xl font-bold text-slate-900 mt-1 tabular-nums">
                      {res.value}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                      {res.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SUB-SECTION 2: CIPP Model Evaluation Table */}
      {subSection === 'cipp' && (
        <section className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                ตารางสรุปผลประเมินโครงการตามกรอบ CIPP Model
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-1">
                เปรียบเทียบเกณฑ์การตัดสินกับผลลัพธ์จริงครบทั้ง 4 มิติ (Context, Input, Process, Product)
              </p>
            </div>

            <div className="inline-flex items-center flex-wrap gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/70 text-sm no-print">
              {(['ALL', 'Context', 'Input', 'Process', 'Product'] as const).map((dim) => (
                <button
                  key={dim}
                  type="button"
                  onClick={() => setCippFilter(dim)}
                  className={`px-4 py-2 rounded-full font-semibold transition-all whitespace-nowrap ${
                    cippFilter === dim
                      ? 'bg-[#0066FF] text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {dim === 'ALL' ? 'ทั้งหมด 4 มิติ' : dim}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-200/80 text-sm font-semibold text-slate-500">
                  <th className="py-3.5 px-3 w-40">มิติ CIPP</th>
                  <th className="py-3.5 px-3">ประเด็น / ตัวชี้วัด</th>
                  <th className="py-3.5 px-3">เกณฑ์การประเมิน</th>
                  <th className="py-3.5 px-3">ผลลัพธ์จริงที่เกิดขึ้น</th>
                  <th className="py-3.5 px-3 text-center w-32">ผลการตัดสิน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm sm:text-base">
                {visibleCippRows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-blue-50/35 transition-colors align-top">
                    <td className="py-4 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold border ${
                          DIMENSION_STYLES[row.dimension]
                        }`}
                      >
                        {row.dimension}
                      </span>
                      <div className="text-xs text-slate-400 mt-1.5 pl-1">{row.dimensionThai}</div>
                    </td>
                    <td className="py-4 px-3 font-semibold text-slate-800 leading-relaxed">
                      {row.indicator}
                    </td>
                    <td className="py-4 px-3 text-slate-600 leading-relaxed">{row.criteria}</td>
                    <td className="py-4 px-3 text-slate-900 font-medium leading-relaxed">
                      {row.actualResult}
                    </td>
                    <td className="py-4 px-3 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                        <CheckCircle2 className="w-4 h-4" />
                        {row.passed ? 'ผ่านเกณฑ์' : 'กำลังปรับปรุง'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Pill, Search, RotateCcw, PackageCheck, AlertCircle, CheckCircle2, Clock3 } from 'lucide-react';
import { MedicationCategory, MedicationItem, MedicationSource } from '../types/dashboard';
import { summarizeMedicationUnits } from '../utils/dataAdapter';
import { InfoTooltip } from './InfoTooltip';

interface MedicationListSectionProps {
  title: string;
  subtitle: string;
  items: MedicationItem[];
  defaultSource?: MedicationSource | 'ทั้งหมด';
}

export const MedicationListSection: React.FC<MedicationListSectionProps> = ({
  title,
  subtitle,
  items,
  defaultSource = 'ทั้งหมด',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MedicationCategory | 'ทั้งหมด'>('ทั้งหมด');
  const [selectedSource, setSelectedSource] = useState<MedicationSource | 'ทั้งหมด'>(defaultSource);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'ทั้งหมด' && item.category !== selectedCategory) return false;
      if (selectedSource !== 'ทั้งหมด' && item.source !== selectedSource) return false;
      if (q) {
        const matchDrug = item.drugName.toLowerCase().includes(q);
        const matchSource = item.source.toLowerCase().includes(q);
        const matchStatus = item.status.toLowerCase().includes(q);
        const matchPatient = item.patientId ? item.patientId.toLowerCase().includes(q) : false;
        if (!matchDrug && !matchSource && !matchStatus && !matchPatient) return false;
      }
      return true;
    });
  }, [items, searchTerm, selectedCategory, selectedSource]);

  const summary = useMemo(() => summarizeMedicationUnits(filteredItems), [filteredItems]);

  const hasLocalFilter =
    searchTerm.trim() !== '' || selectedCategory !== 'ทั้งหมด' || selectedSource !== 'ทั้งหมด';

  const resetLocalFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ทั้งหมด');
    setSelectedSource('ทั้งหมด');
  };

  const renderStatusBadge = (status: MedicationItem['status']) => {
    if (status === 'ส่งรายงาน รพ.สต.') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200/70 whitespace-nowrap">
          <PackageCheck className="w-3.5 h-3.5" />
          {status}
        </span>
      );
    }
    if (status === 'กำจัดแล้ว') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {status}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200/70 whitespace-nowrap">
        <Clock3 className="w-3.5 h-3.5" />
        {status}
      </span>
    );
  };

  return (
    <section className="glass-card rounded-3xl p-6 sm:p-7">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#0066FF] to-[#06B6D4] flex items-center justify-center text-white shadow-sm shrink-0">
              <Pill className="w-4.5 h-4.5" />
            </div>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-slate-900">{title}</h3>
            <InfoTooltip
              title="เกณฑ์การบันทึกลิสต์รายการยา"
              content="บันทึกเป็นจำนวนรายการยาและจำนวนหน่วยจริง (เม็ด/แผง/ขวด) แทนการชั่งน้ำหนัก เพื่อใช้ข้อมูลชนิดยาและปริมาณในการคืนข้อมูลให้ รพ.สต. ลดการจ่ายยาซ้ำซ้อนและส่งกำจัดยาหมดอายุอย่างปลอดภัย"
            />
          </div>
          <p className="text-sm text-slate-500 mt-1.5">{subtitle}</p>
        </div>

        {/* Dynamic summary counters */}
        <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
          <div className="px-3.5 py-2 rounded-full bg-blue-50/90 border border-blue-100 text-[#0052CC] font-semibold">
            พบ {summary.totalItems} รายการ
          </div>
          <div className="px-3.5 py-2 rounded-full bg-white/90 border border-slate-200/80 text-slate-700 font-medium">
            {summary.byUnit.เม็ด.toLocaleString()} เม็ด · {summary.byUnit.แผง.toLocaleString()} แผง ·{' '}
            {summary.byUnit.ขวด.toLocaleString()} ขวด
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center gap-3 mb-5 no-print">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาชื่อยา เช่น Metformin 500 mg, Amlodipine 5 mg..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/90 border border-slate-200/90 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF]/30 focus:border-[#0066FF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Type filter */}
          <div className="inline-flex items-center p-1 rounded-full bg-slate-100/90 border border-slate-200/60">
            {(['ทั้งหมด', 'ยาเหลือใช้สภาพดี', 'ยาหมดอายุ'] as const).map((cat) => {
              const active = selectedCategory === cat;
              const activeCls =
                cat === 'ยาหมดอายุ'
                  ? 'bg-[#FB7185] text-white shadow-sm'
                  : 'bg-[#0066FF] text-white shadow-sm';
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    active ? activeCls : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Source filter */}
          <div className="inline-flex items-center flex-wrap gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/60">
            {(['ทั้งหมด', 'จากการเยี่ยมบ้าน', 'กล่องรับยา 1', 'กล่องรับยา 2'] as const).map((src) => {
              const active = selectedSource === src;
              return (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedSource(src)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0052CC] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {src}
                </button>
              );
            })}
          </div>

          {hasLocalFilter && (
            <button
              type="button"
              onClick={resetLocalFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ล้างตัวกรองยา
            </button>
          )}
        </div>
      </div>

      {/* Table / Empty State */}
      {filteredItems.length === 0 ? (
        <div className="py-12 px-4 text-center rounded-2xl bg-slate-50/70 border border-dashed border-slate-200">
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">ไม่พบรายการยาที่ตรงกับเงื่อนไขการค้นหา</p>
          <p className="text-xs text-slate-500 mt-1">ลองปรับคำค้นหาหรือกดปุ่มล้างตัวกรองเพื่อดูรายการยาทั้งหมด</p>
          <button
            type="button"
            onClick={resetLocalFilters}
            className="mt-4 px-4 py-2 rounded-full text-xs font-medium bg-[#0066FF] text-white hover:bg-[#0052CC] transition-colors"
          >
            แสดงรายการยาทั้งหมด
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-2 px-2">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200/80 text-xs sm:text-sm font-semibold text-slate-500">
                <th className="py-3.5 px-3">ชื่อยา</th>
                <th className="py-3.5 px-3">ประเภท</th>
                <th className="py-3.5 px-3 text-right">จำนวน (เม็ด/แผง/ขวด)</th>
                <th className="py-3.5 px-3">แหล่งที่มา</th>
                <th className="py-3.5 px-3">สถานะการจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/90 text-sm sm:text-base">
              {filteredItems.map((item) => {
                const isGood = item.category === 'ยาเหลือใช้สภาพดี';
                return (
                  <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="py-4 px-3">
                      <div className="font-semibold text-slate-900">{item.drugName}</div>
                      {(item.patientId || item.month) && (
                        <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
                          {[item.patientId ? `รหัส ${item.patientId}` : null, item.month]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center px-3.5 py-1 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap ${
                          isGood
                            ? 'bg-blue-50 text-[#0052CC] border border-blue-200/70'
                            : 'bg-rose-50 text-rose-700 border border-rose-200/80'
                        }`}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-4 px-3 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                      {item.quantity.toLocaleString()}{' '}
                      <span className="font-normal text-slate-500">{item.unit}</span>
                    </td>
                    <td className="py-4 px-3 text-slate-700 text-sm whitespace-nowrap">
                      {item.source}
                    </td>
                    <td className="py-4 px-3">{renderStatusBadge(item.status)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

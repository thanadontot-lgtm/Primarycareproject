import React, { useEffect, useRef, useState } from 'react';
import {
  RefreshCw,
  Settings,
  Printer,
  Filter,
  X,
  BarChart3,
  Activity,
  PhoneCall,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  Check,
  LayoutGrid,
  BarChart2,
  Images,
  MousePointerClick,
  Table2,
  TrendingUp,
  AlertTriangle,
  Package,
  Wallet,
  Layers,
} from 'lucide-react';
import {
  ActiveSubSections,
  AgeGroup,
  CareType,
  CustomizeConfig,
  DiseaseType,
  FilterState,
  FollowupChannel,
  TabKey,
} from '../types/dashboard';
import { DEFAULT_HEADER_STYLE } from '../data/demoData';
import { MascotLogoSvg } from './VectorArtwork';

interface NavbarAndFiltersProps {
  config: CustomizeConfig;
  activeTab: TabKey;
  activeSubSections: ActiveSubSections;
  onSelectSection: <T extends TabKey>(tab: T, subSection: ActiveSubSections[T]) => void;
  filters: FilterState;
  onUpdateFilters: (updater: (prev: FilterState) => FilterState) => void;
  onClearFilters: () => void;
  matchedCount: number;
  totalCount: number;
  referralCount: number;
  lastUpdated: Date;
  countdown: number;
  isFetching: boolean;
  isPausedByVisibility: boolean;
  fetchNotice: string | null;
  onManualRefresh: () => void;
  onOpenCustomize: () => void;
  onPrintReport: () => void;
}

const AGE_OPTIONS: AgeGroup[] = ['60–69', '70–79', '80+'];
const DISEASE_OPTIONS: DiseaseType[] = ['เบาหวาน', 'ความดันโลหิตสูง', 'ไขมันในเลือดสูง'];
const CARE_OPTIONS: CareType[] = ['ดูแลเอง', 'มีผู้ดูแล'];
const CHANNEL_OPTIONS: FollowupChannel[] = ['โทร/LINE เอง', 'ผ่านผู้ดูแล', 'ผ่าน อสม.'];

type SubMenuItem<T extends TabKey> = {
  key: ActiveSubSections[T];
  label: string;
  badge?: string;
  icon: React.ReactNode;
};

interface TabMenuConfig<T extends TabKey = TabKey> {
  key: T;
  label: string;
  icon: React.ReactNode;
  alignClass: string;
  subItems: SubMenuItem<T>[];
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export const NavbarAndFilters: React.FC<NavbarAndFiltersProps> = ({
  config,
  activeTab,
  activeSubSections,
  onSelectSection,
  filters,
  onUpdateFilters,
  onClearFilters,
  matchedCount,
  totalCount,
  referralCount,
  lastUpdated,
  countdown,
  isFetching,
  isPausedByVisibility,
  fetchNotice,
  onManualRefresh,
  onOpenCustomize,
  onPrintReport,
}) => {
  const [filterExpanded, setFilterExpanded] = useState(false);
  const [openMenuTab, setOpenMenuTab] = useState<TabKey | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!openMenuTab) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenuTab(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuTab(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuTab]);

  const tabMenus: [
    TabMenuConfig<'overview'>,
    TabMenuConfig<'mast'>,
    TabMenuConfig<'telepharmacy'>,
    TabMenuConfig<'project'>,
  ] = [
    {
      key: 'overview',
      label: 'ภาพรวมโครงการ',
      icon: <BarChart3 className="w-4 h-4" />,
      alignClass: 'left-0',
      subItems: [
        {
          key: 'kpi',
          label: 'ภาพรวมและตัวชี้วัดหลัก (5 KPIs)',
          icon: <LayoutGrid className="w-4 h-4" />,
        },
        {
          key: 'charts',
          label: 'กราฟเปรียบเทียบก่อน–หลัง',
          icon: <BarChart2 className="w-4 h-4" />,
        },
        {
          key: 'summary',
          label: 'สรุปผลสำคัญและภาพกิจกรรม',
          icon: <Images className="w-4 h-4" />,
        },
      ],
    },
    {
      key: 'mast',
      label: 'ข้อมูลผู้ป่วยและผลประเมิน',
      icon: <Activity className="w-4 h-4" />,
      alignClass: 'right-0 lg:right-auto lg:left-1/2 lg:-translate-x-1/2',
      subItems: [
        {
          key: 'mast',
          label: 'ผลการประเมิน MAST',
          icon: <Activity className="w-4 h-4" />,
        },
        {
          key: 'problems',
          label: 'ปัญหาการใช้ยาและสาเหตุยาเหลือ',
          badge: filters.problemFilter || filters.causeFilter ? 'กำลังกรอง' : undefined,
          icon: <MousePointerClick className="w-4 h-4" />,
        },
        {
          key: 'patients',
          label: 'ข้อมูลผู้ป่วยรายบุคคล',
          icon: <Table2 className="w-4 h-4" />,
        },
      ],
    },
    {
      key: 'telepharmacy',
      label: 'ติดตามผลและจุดรับยา',
      icon: <PhoneCall className="w-4 h-4" />,
      alignClass: 'left-0 lg:left-1/2 lg:-translate-x-1/2',
      subItems: [
        {
          key: 'charts',
          label: 'กราฟอัตราการติดต่อและพฤติกรรมการกินยา',
          icon: <TrendingUp className="w-4 h-4" />,
        },
        {
          key: 'referrals',
          label: 'เคสแจ้งเตือนส่งต่อ DRPs',
          badge: `${referralCount} ราย`,
          icon: <AlertTriangle className="w-4 h-4" />,
        },
        {
          key: 'dropoff',
          label: 'จุดรับยา รพ.สต. และลิสต์รายการยา',
          icon: <Package className="w-4 h-4" />,
        },
      ],
    },
    {
      key: 'project',
      label: 'งบประมาณและสรุปผล',
      icon: <ClipboardList className="w-4 h-4" />,
      alignClass: 'right-0',
      subItems: [
        {
          key: 'budget',
          label: 'งบประมาณและทรัพยากรโครงการ',
          icon: <Wallet className="w-4 h-4" />,
        },
        {
          key: 'cipp',
          label: 'ตารางสรุปผลประเมิน CIPP Model',
          icon: <Layers className="w-4 h-4" />,
        },
      ],
    },
  ];

  const activeFilterCount =
    filters.ageGroups.length +
    filters.diseases.length +
    filters.careTypes.length +
    filters.channels.length +
    (filters.problemFilter ? 1 : 0) +
    (filters.causeFilter ? 1 : 0);

  const toggleItem = <T,>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

  const isLiveConnected = config.dataMode === 'live' && Boolean(config.apiUrl.trim());
  const hs = config.headerStyle ?? DEFAULT_HEADER_STYLE;

  const hexToRgba = (hex: string, alphaPct: number): string => {
    const clean = hex.replace('#', '');
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((c) => c + c)
            .join('')
        : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return `rgba(255, 255, 255, ${alphaPct / 100})`;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0.1, Math.min(1, alphaPct / 100))})`;
  };

  const headerContainerStyle: React.CSSProperties = {
    paddingTop: `${hs.paddingY}px`,
    paddingBottom: `${hs.paddingY}px`,
  };

  if (hs.bgMode === 'glass') {
    headerContainerStyle.backgroundColor = hexToRgba(hs.bgColor || '#FFFFFF', hs.bgOpacity);
  } else if (hs.bgMode === 'solid') {
    headerContainerStyle.backgroundColor = hexToRgba(hs.bgColor || '#FFFFFF', hs.bgOpacity);
  } else if (hs.bgMode === 'gradient') {
    headerContainerStyle.backgroundImage = `linear-gradient(${hs.bgGradientAngle}deg, ${hs.bgColor}, ${hs.bgGradientTo})`;
  } else if (hs.bgMode === 'image') {
    headerContainerStyle.backgroundColor = hs.bgColor || '#0F172A';
  }

  const headerLayoutClass =
    hs.contentAlign === 'center'
      ? 'flex-col items-center text-center'
      : hs.contentAlign === 'right'
        ? 'flex-wrap flex-row-reverse items-center justify-between'
        : 'flex-wrap items-center justify-between';

  const brandDirectionClass =
    hs.iconPosition === 'right'
      ? 'flex-row-reverse items-center gap-3.5'
      : hs.iconPosition === 'top'
        ? `flex-col gap-2.5 ${
            hs.contentAlign === 'center'
              ? 'items-center'
              : hs.contentAlign === 'right'
                ? 'items-end'
                : 'items-start'
          }`
        : 'flex-row items-center gap-3.5';

  const textAlignClass =
    hs.contentAlign === 'center'
      ? 'text-center'
      : hs.contentAlign === 'right'
        ? 'text-right'
        : 'text-left';

  return (
    <div className="space-y-4">
      {/* Customizable Top Header Bar */}
      <header className="relative z-20 no-print">
        <div
          style={headerContainerStyle}
          className={`relative overflow-hidden rounded-3xl px-4 sm:px-6 flex gap-3.5 transition-all duration-200 border ${
            hs.bgMode === 'glass'
              ? 'backdrop-blur-2xl border-white/85 shadow-[0_8px_32px_rgba(15,23,42,0.08)]'
              : 'border-white/40 shadow-[0_12px_36px_rgba(15,23,42,0.12)]'
          } ${headerLayoutClass}`}
        >
          {/* Optional Background Image + Readability Overlay */}
          {hs.bgMode === 'image' && hs.bgImageUrl && (
            <>
              <img
                src={hs.bgImageUrl}
                alt="พื้นหลังหัวเว็บไซต์"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-slate-950 pointer-events-none"
                style={{ opacity: hs.bgImageOverlay / 100 }}
              />
            </>
          )}

          {/* Brand Block: Customizable Icon Position/Size + Customizable Text */}
          <div className={`relative z-10 flex min-w-0 ${brandDirectionClass}`}>
            {hs.iconPosition !== 'hidden' && (
              <div
                style={{ width: `${hs.iconSize}px`, height: `${hs.iconSize}px` }}
                className={`${hs.iconRadius} overflow-hidden shrink-0 shadow-sm border border-white/80 bg-white/40 flex items-center justify-center transition-all`}
              >
                {config.logoUrl ? (
                  <img
                    src={config.logoUrl}
                    alt="โลโก้โครงการ"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <MascotLogoSvg className="w-full h-full" />
                )}
              </div>
            )}
            <div className={`min-w-0 ${textAlignClass}`}>
              <div
                style={{
                  fontSize: `${hs.titleSize}px`,
                  color: hs.textColor,
                  lineHeight: 1.25,
                }}
                className="font-display font-bold break-words"
              >
                {config.projectTitle}
              </div>
              {config.communityName && (
                <div
                  style={{
                    fontSize: `${hs.subtitleSize}px`,
                    color: hs.subtitleColor,
                    lineHeight: 1.35,
                  }}
                  className="mt-0.5 break-words"
                >
                  {config.communityName}
                </div>
              )}
            </div>
          </div>

          {/* Utility Actions: Live Status, Refresh, Print, Customize */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-2">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-emerald-50/95 border border-emerald-200/80 text-emerald-800 text-xs font-medium whitespace-nowrap shadow-xs"
              title={
                isLiveConnected
                  ? 'เชื่อมต่อ Google Sheets เรียลไทม์'
                  : 'แสดงข้อมูลจำลอง 30 เคส (สามารถเชื่อมต่อ Google Sheets ได้ในเมนูตั้งค่า)'
              }
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="live-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="font-semibold">{isLiveConnected ? 'Live' : 'Live (Demo)'}</span>
              <span className="text-emerald-600/80 tabular-nums">{formatTime(lastUpdated)}</span>
              {config.refreshInterval > 0 && (
                <span className="hidden sm:inline text-emerald-700/75 tabular-nums border-l border-emerald-200 pl-2">
                  {isPausedByVisibility ? 'พักหน้าจอ' : `${countdown}s`}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onManualRefresh}
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-blue-50 text-slate-700 hover:text-[#0052CC] border border-slate-200/80 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin text-[#0066FF]' : ''}`} />
              <span className="hidden sm:inline">อัปเดต</span>
            </button>

            <button
              type="button"
              onClick={onPrintReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-blue-50 text-slate-700 hover:text-[#0052CC] border border-slate-200/80 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden md:inline">พิมพ์รายงาน</span>
            </button>

            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#0066FF] to-[#2563EB] hover:from-[#0052CC] hover:to-[#1D4ED8] text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/20 transition-all whitespace-nowrap shrink-0"
            >
              <Settings className="w-4 h-4" />
              <span>ปรับแต่งเว็บ</span>
            </button>
          </div>
        </div>

        {fetchNotice && (
          <div className="mt-2 px-4 py-2.5 rounded-2xl bg-amber-50/95 border border-amber-200 text-amber-800 text-sm">
            {fetchNotice}
          </div>
        )}
      </header>

      {/* Main 4 Floating Pill Tabs (with integrated Sub-Section Dropdowns) + Collapsible Cross-Filter Trigger */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 no-print relative z-30">
        <nav ref={navRef} aria-label="เมนูหลัก 4 แท็บ" className="flex-1 min-w-0 relative z-30">
          <div className="glass-card rounded-3xl lg:rounded-full p-1.5 grid grid-cols-2 lg:flex items-center gap-1.5">
            {tabMenus.map((tab) => {
              const isTabActive = activeTab === tab.key;
              const isOpen = openMenuTab === tab.key;
              const currentSubKey = activeSubSections[tab.key];

              return (
                <div
                  key={tab.key}
                  className={`relative flex-1 min-w-0 ${isOpen ? 'z-30' : 'z-10'}`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenMenuTab((prev) => (prev === tab.key ? null : tab.key))}
                    className={`w-full inline-flex items-center justify-center gap-2 px-3.5 sm:px-5 py-3 rounded-2xl lg:rounded-full text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                      isTabActive
                        ? 'bg-gradient-to-r from-[#0066FF] to-[#2563EB] text-white shadow-md shadow-blue-500/25'
                        : isOpen
                          ? 'bg-blue-50/90 text-[#0052CC]'
                          : 'text-slate-600 hover:text-[#0052CC] hover:bg-white/75'
                    }`}
                  >
                    <span className="shrink-0">{tab.icon}</span>
                    <span className="truncate">{tab.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      } ${isTabActive ? 'text-blue-100' : 'text-slate-400'}`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      role="menu"
                      aria-label={`หัวข้อย่อยของ ${tab.label}`}
                      className={`absolute ${tab.alignClass} top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white/98 backdrop-blur-2xl border border-blue-100/90 shadow-[0_20px_50px_rgba(15,23,42,0.18)] p-2 z-50 space-y-1`}
                    >
                      {tab.subItems.map((sub) => {
                        const isSelected = isTabActive && currentSubKey === sub.key;
                        return (
                          <button
                            key={sub.key}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              onSelectSection(tab.key, sub.key as never);
                              setOpenMenuTab(null);
                            }}
                            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm transition-all ${
                              isSelected
                                ? 'bg-blue-50 text-[#0052CC] font-bold'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-[#0052CC] font-medium'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`shrink-0 ${
                                  isSelected ? 'text-[#0066FF]' : 'text-slate-400'
                                }`}
                              >
                                {sub.icon}
                              </span>
                              <span className="leading-snug">{sub.label}</span>
                            </span>
                            <span className="flex items-center gap-1.5 shrink-0">
                              {sub.badge && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums ${
                                    isSelected
                                      ? 'bg-[#0066FF] text-white'
                                      : 'bg-slate-100 text-slate-600'
                                  }`}
                                >
                                  {sub.badge}
                                </span>
                              )}
                              {isSelected && <Check className="w-4 h-4 text-[#0066FF]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* Compact Filter Toggle Capsule */}
        <div className="flex items-center gap-2 shrink-0 relative z-10">
          <button
            type="button"
            onClick={() => setFilterExpanded((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap border ${
              filterExpanded || activeFilterCount > 0
                ? 'bg-blue-50 text-[#0052CC] border-blue-200 shadow-sm'
                : 'glass-card text-slate-700 hover:text-[#0052CC]'
            }`}
          >
            <Filter className="w-4 h-4 text-[#0066FF]" />
            <span>ตัวกรองข้อมูล</span>
            <span className="px-2.5 py-0.5 rounded-full bg-white text-[#0052CC] text-xs font-bold tabular-nums border border-blue-100">
              {matchedCount}/{totalCount} คน
            </span>
            {filterExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 px-3.5 py-3 rounded-full text-xs sm:text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition-colors whitespace-nowrap"
            >
              <X className="w-4 h-4" />
              ล้าง ({activeFilterCount})
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Summary Chips (visible even when filter panel is collapsed) */}
      {!filterExpanded && activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-1 text-xs sm:text-sm no-print relative z-10">
          <span className="text-slate-500 font-medium">กำลังกรอง:</span>
          {filters.ageGroups.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() =>
                onUpdateFilters((prev) => ({ ...prev, ageGroups: toggleItem(prev.ageGroups, a) }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0066FF] text-white font-medium"
            >
              อายุ {a} ปี <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {filters.diseases.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() =>
                onUpdateFilters((prev) => ({ ...prev, diseases: toggleItem(prev.diseases, d) }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#06B6D4] text-white font-medium"
            >
              {d} <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {filters.careTypes.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() =>
                onUpdateFilters((prev) => ({ ...prev, careTypes: toggleItem(prev.careTypes, c) }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500 text-white font-medium"
            >
              {c} <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {filters.channels.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() =>
                onUpdateFilters((prev) => ({ ...prev, channels: toggleItem(prev.channels, ch) }))
              }
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563EB] text-white font-medium"
            >
              {ch} <X className="w-3.5 h-3.5" />
            </button>
          ))}
          {filters.problemFilter && (
            <button
              type="button"
              onClick={() => onUpdateFilters((prev) => ({ ...prev, problemFilter: null }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0066FF] text-white font-medium"
            >
              ปัญหา: {filters.problemFilter} <X className="w-3.5 h-3.5" />
            </button>
          )}
          {filters.causeFilter && (
            <button
              type="button"
              onClick={() => onUpdateFilters((prev) => ({ ...prev, causeFilter: null }))}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-600 text-white font-medium"
            >
              สาเหตุ: {filters.causeFilter} <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Expandable Global Cross-Filter Panel */}
      {filterExpanded && (
        <section
          aria-label="ตัวกรองข้อมูลแบบ Cross-Filter"
          className="glass-card rounded-3xl p-5 sm:p-6 no-print space-y-4 relative z-10"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 text-sm">
            {/* Age group */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 block">ช่วงอายุ</span>
              <div className="flex flex-wrap gap-2">
                {AGE_OPTIONS.map((age) => {
                  const active = filters.ageGroups.includes(age);
                  return (
                    <button
                      key={age}
                      type="button"
                      onClick={() =>
                        onUpdateFilters((prev) => ({
                          ...prev,
                          ageGroups: toggleItem(prev.ageGroups, age),
                        }))
                      }
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[#0066FF] text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {age} ปี
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Diseases */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 block">โรคประจำตัว</span>
              <div className="flex flex-wrap gap-2">
                {DISEASE_OPTIONS.map((disease) => {
                  const active = filters.diseases.includes(disease);
                  return (
                    <button
                      key={disease}
                      type="button"
                      onClick={() =>
                        onUpdateFilters((prev) => ({
                          ...prev,
                          diseases: toggleItem(prev.diseases, disease),
                        }))
                      }
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[#06B6D4] text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-cyan-300'
                      }`}
                    >
                      {disease}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Care Type */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 block">ลักษณะการดูแล</span>
              <div className="flex flex-wrap gap-2">
                {CARE_OPTIONS.map((care) => {
                  const active = filters.careTypes.includes(care);
                  return (
                    <button
                      key={care}
                      type="button"
                      onClick={() =>
                        onUpdateFilters((prev) => ({
                          ...prev,
                          careTypes: toggleItem(prev.careTypes, care),
                        }))
                      }
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-emerald-500 text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {care}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Channel */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-500 block">ช่องทางติดตาม</span>
              <div className="flex flex-wrap gap-2">
                {CHANNEL_OPTIONS.map((ch) => {
                  const active = filters.channels.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() =>
                        onUpdateFilters((prev) => ({
                          ...prev,
                          channels: toggleItem(prev.channels, ch),
                        }))
                      }
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? 'bg-[#2563EB] text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

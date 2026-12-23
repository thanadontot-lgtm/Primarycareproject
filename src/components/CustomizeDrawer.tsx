import React, { useRef, useState } from 'react';
import {
  X,
  Image as ImageIcon,
  Type,
  Palette,
  Database,
  Upload,
  Plus,
  Trash2,
  Download,
  FileUp,
  RotateCcw,
  RefreshCw,
  CheckCircle2,
  Info,
  PanelTop,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';
import { DEFAULT_HEADER_STYLE, DEFAULT_HERO_STYLE } from '../data/demoData';
import {
  AuraTheme,
  CustomizeConfig,
  GalleryItem,
  HeaderBgMode,
  HeaderContentAlign,
  HeaderIconPosition,
  HeaderIconRadius,
  HeaderStyleConfig,
  HeroBgMode,
  HeroStyleConfig,
  RefreshInterval,
} from '../types/dashboard';
import { compressImageFile } from '../utils/exportUtils';

interface CustomizeDrawerProps {
  open: boolean;
  onClose: () => void;
  config: CustomizeConfig;
  onChangeConfig: (updater: (prev: CustomizeConfig) => CustomizeConfig) => void;
  onResetConfig: () => void;
  onImportConfig: (imported: CustomizeConfig) => void;
  onTestFetchNow: () => void;
  isFetching: boolean;
}

type DrawerTab = 'header' | 'images' | 'text' | 'theme' | 'api';

const HEADER_PRESETS: Array<{
  name: string;
  preview: string;
  patch: Partial<HeaderStyleConfig>;
}> = [
  {
    name: 'กระจกฝ้าเริ่มต้น',
    preview: 'linear-gradient(135deg, #FFFFFF, #EFF6FF)',
    patch: {
      bgMode: 'glass',
      bgColor: '#FFFFFF',
      bgOpacity: 85,
      textColor: '#0F172A',
      subtitleColor: '#64748B',
    },
  },
  {
    name: 'Electric Blue',
    preview: 'linear-gradient(135deg, #0052CC, #06B6D4)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#0052CC',
      bgGradientTo: '#06B6D4',
      bgGradientAngle: 135,
      textColor: '#FFFFFF',
      subtitleColor: '#E0F2FE',
    },
  },
  {
    name: 'Aqua Mint',
    preview: 'linear-gradient(135deg, #0891B2, #10B981)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#0891B2',
      bgGradientTo: '#10B981',
      bgGradientAngle: 120,
      textColor: '#FFFFFF',
      subtitleColor: '#D1FAE5',
    },
  },
  {
    name: 'Deep Navy',
    preview: 'linear-gradient(135deg, #0F172A, #1E3A8A)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#0F172A',
      bgGradientTo: '#1E3A8A',
      bgGradientAngle: 135,
      textColor: '#FFFFFF',
      subtitleColor: '#BFDBFE',
    },
  },
  {
    name: 'ฟ้าพาสเทลนุ่มนวล',
    preview: 'linear-gradient(135deg, #E0F2FE, #ECFDF5)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#E0F2FE',
      bgGradientTo: '#ECFDF5',
      bgGradientAngle: 120,
      textColor: '#0F172A',
      subtitleColor: '#0369A1',
    },
  },
];

const HERO_PRESETS: Array<{
  name: string;
  preview: string;
  patch: Partial<HeroStyleConfig>;
}> = [
  {
    name: 'Royal Blue',
    preview: 'linear-gradient(135deg, #0052CC, #06B6D4)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#0052CC',
      bgGradientTo: '#06B6D4',
      bgGradientAngle: 135,
      textColor: '#FFFFFF',
      taglineColor: '#EFF6FF',
    },
  },
  {
    name: 'Aqua Mint',
    preview: 'linear-gradient(135deg, #0891B2, #10B981)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#0891B2',
      bgGradientTo: '#10B981',
      bgGradientAngle: 120,
      textColor: '#FFFFFF',
      taglineColor: '#ECFDF5',
    },
  },
  {
    name: 'Deep Navy',
    preview: 'linear-gradient(135deg, #0F172A, #1D4ED8)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#0F172A',
      bgGradientTo: '#1D4ED8',
      bgGradientAngle: 135,
      textColor: '#FFFFFF',
      taglineColor: '#DBEAFE',
    },
  },
  {
    name: 'Indigo Glow',
    preview: 'linear-gradient(135deg, #3730A3, #0284C7)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#3730A3',
      bgGradientTo: '#0284C7',
      bgGradientAngle: 135,
      textColor: '#FFFFFF',
      taglineColor: '#E0E7FF',
    },
  },
  {
    name: 'ขาวฟ้าสว่าง',
    preview: 'linear-gradient(135deg, #EFF6FF, #CCFBF1)',
    patch: {
      bgMode: 'gradient',
      bgColor: '#EFF6FF',
      bgGradientTo: '#CCFBF1',
      bgGradientAngle: 135,
      textColor: '#0F172A',
      taglineColor: '#334155',
    },
  },
];

const AURA_THEMES: Array<{
  id: AuraTheme;
  name: string;
  desc: string;
  swatches: [string, string, string];
}> = [
  {
    id: 'electric-mint',
    name: 'Electric Blue-Mint',
    desc: 'ฟ้าสด น้ำเงินรอยัล และเขียวมิ้นต์ สดใสทันสมัย',
    swatches: ['#38BDF8', '#2563EB', '#2DD4BF'],
  },
  {
    id: 'dreamy-sky',
    name: 'Dreamy Sky',
    desc: 'ฟ้าคราม อะควา และลาเวนเดอร์อ่อน นุ่มนวลสบายตา',
    swatches: ['#60A5FA', '#06B6D4', '#A5B4FC'],
  },
  {
    id: 'pure-frosted',
    name: 'Pure Frosted',
    desc: 'ขาวสะอาดโปร่งเบา เน้นข้อมูลคมชัดแบบมินิมอล',
    swatches: ['#E0F2FE', '#DBEAFE', '#CCFBF1'],
  },
];

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  open,
  onClose,
  config,
  onChangeConfig,
  onResetConfig,
  onImportConfig,
  onTestFetchNow,
  isFetching,
}) => {
  const [section, setSection] = useState<DrawerTab>('header');
  const [headerTarget, setHeaderTarget] = useState<'topbar' | 'hero'>('topbar');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const updateHeaderStyle = (patch: Partial<HeaderStyleConfig>) => {
    onChangeConfig((prev) => ({
      ...prev,
      headerStyle: {
        ...DEFAULT_HEADER_STYLE,
        ...(prev.headerStyle || {}),
        ...patch,
      },
    }));
  };

  const updateHeroStyle = (patch: Partial<HeroStyleConfig>) => {
    onChangeConfig((prev) => ({
      ...prev,
      heroStyle: {
        ...DEFAULT_HERO_STYLE,
        ...(prev.heroStyle || {}),
        ...patch,
      },
    }));
  };

  const hs = config.headerStyle ?? DEFAULT_HEADER_STYLE;
  const hero = config.heroStyle ?? DEFAULT_HERO_STYLE;

  const flashMessage = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3200);
  };

  const handleImageUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      onDone(compressed);
      flashMessage('อัปโหลดและบันทึกรูปภาพเรียบร้อยแล้ว');
    } catch {
      flashMessage('ไม่สามารถอ่านไฟล์ภาพได้ กรุณาเลือกไฟล์ JPG หรือ PNG');
    }
  };

  const handleAddGalleryItem = () => {
    const newItem: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: 'ภาพกิจกรรมชุมชนใหม่',
      caption: 'เพิ่มคำบรรยายกิจกรรมหรือผลการเยี่ยมบ้านที่นี่',
      tag: 'กิจกรรมชุมชน',
      imageUrl: '',
    };
    onChangeConfig((prev) => ({
      ...prev,
      gallery: [...prev.gallery, newItem],
    }));
  };

  const handleUpdateGalleryItem = (id: string, patch: Partial<GalleryItem>) => {
    onChangeConfig((prev) => ({
      ...prev,
      gallery: prev.gallery.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const handleDeleteGalleryItem = (id: string) => {
    onChangeConfig((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((item) => item.id !== id),
    }));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ban-thung-suk-dashboard-config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    flashMessage('ส่งออกไฟล์ตั้งค่า JSON เรียบร้อยแล้ว');
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as CustomizeConfig;
        if (parsed && typeof parsed === 'object' && typeof parsed.projectTitle === 'string') {
          onImportConfig(parsed);
          flashMessage('นำเข้าการตั้งค่า JSON สำเร็จแล้ว');
        } else {
          flashMessage('โครงสร้างไฟล์ JSON ไม่ถูกต้อง');
        }
      } catch {
        flashMessage('ไม่สามารถอ่านไฟล์ JSON ได้');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Frosted Panel */}
      <aside
        aria-label="แผงปรับแต่งเว็บไซต์"
        className="relative z-10 w-full max-w-lg h-full bg-white/92 backdrop-blur-2xl border-l border-white shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/70 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              ปรับแต่งเว็บและเชื่อมต่อข้อมูล
            </h2>
            <p className="text-xs text-slate-500">
              บันทึกอัตโนมัติในเบราว์เซอร์ (localStorage) พร้อม Export/Import JSON
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างปรับแต่ง"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div className="mx-6 mt-3 px-4 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Inner Pill Tabs */}
        <div className="px-6 pt-4 pb-2">
          <div className="grid grid-cols-5 gap-1 p-1 rounded-full bg-slate-100/90 border border-slate-200/70 text-[11px] sm:text-xs">
            {[
              { key: 'header' as const, label: 'หัวเว็บ', icon: <PanelTop className="w-3.5 h-3.5" /> },
              { key: 'images' as const, label: 'รูปภาพ', icon: <ImageIcon className="w-3.5 h-3.5" /> },
              { key: 'text' as const, label: 'ข้อความ', icon: <Type className="w-3.5 h-3.5" /> },
              { key: 'theme' as const, label: 'ธีมสี', icon: <Palette className="w-3.5 h-3.5" /> },
              { key: 'api' as const, label: 'API', icon: <Database className="w-3.5 h-3.5" /> },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setSection(t.key)}
                className={`inline-flex items-center justify-center gap-1 py-2 px-1.5 rounded-full font-medium transition-all whitespace-nowrap ${
                  section === t.key
                    ? 'bg-[#0066FF] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* SECTION 0: FULL TOP HEADER & HERO BANNER CUSTOMIZATION */}
          {section === 'header' && (
            <div className="space-y-4">
              {/* Sub-switcher: Top Navbar vs Overview Hero Card */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-blue-50/90 border border-blue-200/70">
                <button
                  type="button"
                  onClick={() => setHeaderTarget('topbar')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    headerTarget === 'topbar'
                      ? 'bg-[#0066FF] text-white shadow-sm'
                      : 'text-[#0052CC] hover:bg-white/70'
                  }`}
                >
                  แถบหัวเว็บด้านบนสุด
                </button>
                <button
                  type="button"
                  onClick={() => setHeaderTarget('hero')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    headerTarget === 'hero'
                      ? 'bg-[#0066FF] text-white shadow-sm'
                      : 'text-[#0052CC] hover:bg-white/70'
                  }`}
                >
                  การ์ดโครงการ (หน้าแรก)
                </button>
              </div>

              {headerTarget === 'topbar' && (
                <div className="space-y-4">
              {/* Quick Style Presets */}
              <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">ชุดสีหัวเว็บสำเร็จรูป (1 คลิก)</span>
                  <button
                    type="button"
                    onClick={() => {
                      updateHeaderStyle(DEFAULT_HEADER_STYLE);
                      flashMessage('รีเซ็ตสไตล์หัวเว็บเป็นค่าเริ่มต้นแล้ว');
                    }}
                    className="text-[11px] font-semibold text-[#0066FF] hover:underline"
                  >
                    คืนค่าหัวเว็บ
                  </button>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {HEADER_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => updateHeaderStyle(preset.patch)}
                      title={preset.name}
                      className="group flex flex-col items-center gap-1"
                    >
                      <span
                        className="w-full h-9 rounded-xl border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
                        style={{ background: preset.preview }}
                      />
                      <span className="text-[10px] text-slate-600 font-medium text-center leading-tight line-clamp-1">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. Icon Position, Size, Shape & Image */}
              <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-3.5">
                <div className="text-xs font-bold text-slate-800">
                  1. ไอคอน / โลโก้ (ตำแหน่ง ขนาด และรูปทรง)
                </div>

                {/* Icon Position */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">ตำแหน่งไอคอน</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(
                      [
                        { key: 'left', label: 'ซ้ายข้อความ' },
                        { key: 'right', label: 'ขวาข้อความ' },
                        { key: 'top', label: 'เหนือข้อความ' },
                        { key: 'hidden', label: 'ซ่อนไอคอน' },
                      ] as Array<{ key: HeaderIconPosition; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => updateHeaderStyle({ iconPosition: opt.key })}
                        className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                          hs.iconPosition === opt.key
                            ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Icon Size Slider */}
                {hs.iconPosition !== 'hidden' && (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>ขนาดไอคอน</span>
                        <span className="text-[#0066FF] tabular-nums">{hs.iconSize} px</span>
                      </div>
                      <input
                        type="range"
                        min={32}
                        max={96}
                        step={2}
                        value={hs.iconSize}
                        onChange={(e) => updateHeaderStyle({ iconSize: Number(e.target.value) })}
                        className="w-full accent-[#0066FF]"
                      />
                    </div>

                    {/* Icon Radius */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-600">ขอบมุมไอคอน</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(
                          [
                            { key: 'rounded-none', label: 'เหลี่ยม' },
                            { key: 'rounded-xl', label: 'มนเล็กน้อย' },
                            { key: 'rounded-2xl', label: 'มนมาตรฐาน' },
                            { key: 'rounded-full', label: 'วงกลม' },
                          ] as Array<{ key: HeaderIconRadius; label: string }>
                        ).map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => updateHeaderStyle({ iconRadius: opt.key })}
                            className={`py-1.5 px-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                              hs.iconRadius === opt.key
                                ? 'bg-[#0066FF] text-white border-[#0066FF]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Logo Upload */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-600">
                          เปลี่ยนรูปไอคอน / โลโก้
                        </label>
                        {config.logoUrl && (
                          <button
                            type="button"
                            onClick={() => onChangeConfig((prev) => ({ ...prev, logoUrl: '' }))}
                            className="text-[11px] text-rose-600 hover:underline"
                          >
                            ใช้ไอคอนเริ่มต้น
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={config.logoUrl}
                          onChange={(e) =>
                            onChangeConfig((prev) => ({ ...prev, logoUrl: e.target.value }))
                          }
                          placeholder="วางลิงก์รูปโลโก้ หรืออัปโหลด..."
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          อัปโหลด
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], (url) =>
                                onChangeConfig((prev) => ({ ...prev, logoUrl: url }))
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* 2. Header Text, Alignment, Font Size & Color */}
              <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-3.5">
                <div className="text-xs font-bold text-slate-800">
                  2. ข้อความ การจัดวาง ขนาด และสีตัวอักษร
                </div>

                {/* Header Content Alignment */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-600">การจัดตำแหน่งหัวเว็บ</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { key: 'left', label: 'ชิดซ้าย', icon: <AlignLeft className="w-3.5 h-3.5" /> },
                        { key: 'center', label: 'กึ่งกลาง', icon: <AlignCenter className="w-3.5 h-3.5" /> },
                        { key: 'right', label: 'ชิดขวา', icon: <AlignRight className="w-3.5 h-3.5" /> },
                      ] as Array<{ key: HeaderContentAlign; label: string; icon: React.ReactNode }>
                    ).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => updateHeaderStyle({ contentAlign: opt.key })}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                          hs.contentAlign === opt.key
                            ? 'bg-[#0066FF] text-white border-[#0066FF]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Title & Subtitle Text Inputs */}
                <div className="space-y-2">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">ข้อความหัวข้อหลัก</label>
                    <input
                      type="text"
                      value={config.projectTitle}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({ ...prev, projectTitle: e.target.value }))
                      }
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600">ข้อความรอง / ชื่อชุมชน</label>
                    <input
                      type="text"
                      value={config.communityName}
                      onChange={(e) =>
                        onChangeConfig((prev) => ({ ...prev, communityName: e.target.value }))
                      }
                      className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                    />
                  </div>
                </div>

                {/* Font Size Sliders */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span>ขนาดหัวข้อหลัก</span>
                      <span className="text-[#0066FF] tabular-nums">{hs.titleSize} px</span>
                    </div>
                    <input
                      type="range"
                      min={16}
                      max={34}
                      step={1}
                      value={hs.titleSize}
                      onChange={(e) => updateHeaderStyle({ titleSize: Number(e.target.value) })}
                      className="w-full accent-[#0066FF]"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                      <span>ขนาดข้อความรอง</span>
                      <span className="text-[#0066FF] tabular-nums">{hs.subtitleSize} px</span>
                    </div>
                    <input
                      type="range"
                      min={11}
                      max={20}
                      step={1}
                      value={hs.subtitleSize}
                      onChange={(e) => updateHeaderStyle({ subtitleSize: Number(e.target.value) })}
                      className="w-full accent-[#0066FF]"
                    />
                  </div>
                </div>

                {/* Text Colors */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <span className="text-[11px] font-semibold text-slate-700">สีหัวข้อหลัก</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">{hs.textColor}</span>
                      <input
                        type="color"
                        value={hs.textColor}
                        onChange={(e) => updateHeaderStyle({ textColor: e.target.value })}
                        className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                      />
                    </div>
                  </label>
                  <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                    <span className="text-[11px] font-semibold text-slate-700">สีข้อความรอง</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">{hs.subtitleColor}</span>
                      <input
                        type="color"
                        value={hs.subtitleColor}
                        onChange={(e) => updateHeaderStyle({ subtitleColor: e.target.value })}
                        className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                      />
                    </div>
                  </label>
                </div>
              </div>

              {/* 3. Background Mode, Colors, Gradient & Image */}
              <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-3.5">
                <div className="text-xs font-bold text-slate-800">
                  3. พื้นหลังและความสูงแถบหัวเว็บ
                </div>

                {/* Bg Mode */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { key: 'glass', label: 'กระจกฝ้า' },
                      { key: 'solid', label: 'สีพื้น' },
                      { key: 'gradient', label: 'ไล่เฉดสี' },
                      { key: 'image', label: 'รูปภาพ' },
                    ] as Array<{ key: HeaderBgMode; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => updateHeaderStyle({ bgMode: opt.key })}
                      className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                        hs.bgMode === opt.key
                          ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Glass / Solid Controls */}
                {(hs.bgMode === 'glass' || hs.bgMode === 'solid') && (
                  <div className="space-y-3">
                    <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                      <span className="text-xs font-semibold text-slate-700">สีพื้นหลังหัวเว็บ</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-400 uppercase">{hs.bgColor}</span>
                        <input
                          type="color"
                          value={hs.bgColor}
                          onChange={(e) => updateHeaderStyle({ bgColor: e.target.value })}
                          className="w-8 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                        />
                      </div>
                    </label>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>ความทึบของพื้นหลัง</span>
                        <span className="text-[#0066FF] tabular-nums">{hs.bgOpacity}%</span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={100}
                        step={5}
                        value={hs.bgOpacity}
                        onChange={(e) => updateHeaderStyle({ bgOpacity: Number(e.target.value) })}
                        className="w-full accent-[#0066FF]"
                      />
                    </div>
                  </div>
                )}

                {/* Gradient Controls */}
                {hs.bgMode === 'gradient' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-[11px] font-semibold text-slate-700">สีเริ่มต้น</span>
                        <input
                          type="color"
                          value={hs.bgColor}
                          onChange={(e) => updateHeaderStyle({ bgColor: e.target.value })}
                          className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-[11px] font-semibold text-slate-700">สีปลายทาง</span>
                        <input
                          type="color"
                          value={hs.bgGradientTo}
                          onChange={(e) => updateHeaderStyle({ bgGradientTo: e.target.value })}
                          className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>องศาการไล่เฉดสี</span>
                        <span className="text-[#0066FF] tabular-nums">{hs.bgGradientAngle}°</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        step={15}
                        value={hs.bgGradientAngle}
                        onChange={(e) =>
                          updateHeaderStyle({ bgGradientAngle: Number(e.target.value) })
                        }
                        className="w-full accent-[#0066FF]"
                      />
                    </div>
                  </div>
                )}

                {/* Background Image Controls */}
                {hs.bgMode === 'image' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={hs.bgImageUrl}
                        onChange={(e) => updateHeaderStyle({ bgImageUrl: e.target.value })}
                        placeholder="วางลิงก์รูปภาพพื้นหลัง หรือกดอัปโหลด..."
                        className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
                      />
                      <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        อัปโหลด
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleImageUpload(e.target.files?.[0], (url) =>
                              updateHeaderStyle({
                                bgImageUrl: url,
                                textColor: '#FFFFFF',
                                subtitleColor: '#E2E8F0',
                              })
                            )
                          }
                        />
                      </label>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>ความเข้มฟิล์มทับภาพ (ช่วยให้อ่านตัวอักษรง่ายขึ้น)</span>
                        <span className="text-[#0066FF] tabular-nums">{hs.bgImageOverlay}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={85}
                        step={5}
                        value={hs.bgImageOverlay}
                        onChange={(e) =>
                          updateHeaderStyle({ bgImageOverlay: Number(e.target.value) })
                        }
                        className="w-full accent-[#0066FF]"
                      />
                    </div>
                  </div>
                )}

                {/* Vertical Padding / Height */}
                <div className="space-y-1 pt-1 border-t border-slate-200/70">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>ความสูง / ระยะห่างขอบบน–ล่างหัวเว็บ</span>
                    <span className="text-[#0066FF] tabular-nums">{hs.paddingY} px</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={36}
                    step={2}
                    value={hs.paddingY}
                    onChange={(e) => updateHeaderStyle({ paddingY: Number(e.target.value) })}
                    className="w-full accent-[#0066FF]"
                  />
                </div>
              </div>
                </div>
              )}

              {/* HERO BANNER CUSTOMIZATION (Overview Page Top Card) */}
              {headerTarget === 'hero' && (
                <div className="space-y-4">
                  {/* Quick Hero Presets */}
                  <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        ชุดสีการ์ดโครงการหน้าแรก (1 คลิก)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          updateHeroStyle(DEFAULT_HERO_STYLE);
                          flashMessage('รีเซ็ตสไตล์การ์ดโครงการเป็นค่าเริ่มต้นแล้ว');
                        }}
                        className="text-[11px] font-semibold text-[#0066FF] hover:underline"
                      >
                        คืนค่าการ์ดหน้าแรก
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {HERO_PRESETS.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => updateHeroStyle(preset.patch)}
                          title={preset.name}
                          className="group flex flex-col items-center gap-1"
                        >
                          <span
                            className="w-full h-9 rounded-xl border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
                            style={{ background: preset.preview }}
                          />
                          <span className="text-[10px] text-slate-600 font-medium text-center leading-tight line-clamp-1">
                            {preset.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 1. Hero Icon Position, Size & Radius */}
                  <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-3.5">
                    <div className="text-xs font-bold text-slate-800">
                      1. ไอคอน / โลโก้ในการ์ดโครงการ
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-600">ตำแหน่งไอคอน</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {(
                          [
                            { key: 'left', label: 'ซ้ายข้อความ' },
                            { key: 'right', label: 'ขวาข้อความ' },
                            { key: 'top', label: 'เหนือข้อความ' },
                            { key: 'hidden', label: 'ซ่อนไอคอน' },
                          ] as Array<{ key: HeaderIconPosition; label: string }>
                        ).map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => updateHeroStyle({ iconPosition: opt.key })}
                            className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                              hero.iconPosition === opt.key
                                ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {hero.iconPosition !== 'hidden' && (
                      <>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                            <span>ขนาดไอคอน</span>
                            <span className="text-[#0066FF] tabular-nums">{hero.iconSize} px</span>
                          </div>
                          <input
                            type="range"
                            min={36}
                            max={120}
                            step={2}
                            value={hero.iconSize}
                            onChange={(e) => updateHeroStyle({ iconSize: Number(e.target.value) })}
                            className="w-full accent-[#0066FF]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-slate-600">ขอบมุมไอคอน</label>
                          <div className="grid grid-cols-4 gap-1.5">
                            {(
                              [
                                { key: 'rounded-none', label: 'เหลี่ยม' },
                                { key: 'rounded-xl', label: 'มนเล็กน้อย' },
                                { key: 'rounded-2xl', label: 'มนมาตรฐาน' },
                                { key: 'rounded-full', label: 'วงกลม' },
                              ] as Array<{ key: HeaderIconRadius; label: string }>
                            ).map((opt) => (
                              <button
                                key={opt.key}
                                type="button"
                                onClick={() => updateHeroStyle({ iconRadius: opt.key })}
                                className={`py-1.5 px-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                                  hero.iconRadius === opt.key
                                    ? 'bg-[#0066FF] text-white border-[#0066FF]'
                                    : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  {/* 2. Hero Text, Alignment, Sizes & Colors */}
                  <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-3.5">
                    <div className="text-xs font-bold text-slate-800">
                      2. ข้อความ การจัดวาง ขนาด และสีตัวอักษร
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-600">การจัดตำแหน่งเนื้อหา</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { key: 'left', label: 'ชิดซ้าย', icon: <AlignLeft className="w-3.5 h-3.5" /> },
                            { key: 'center', label: 'กึ่งกลาง', icon: <AlignCenter className="w-3.5 h-3.5" /> },
                            { key: 'right', label: 'ชิดขวา', icon: <AlignRight className="w-3.5 h-3.5" /> },
                          ] as Array<{ key: HeaderContentAlign; label: string; icon: React.ReactNode }>
                        ).map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => updateHeroStyle({ contentAlign: opt.key })}
                            className={`inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                              hero.contentAlign === opt.key
                                ? 'bg-[#0066FF] text-white border-[#0066FF]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                            }`}
                          >
                            {opt.icon}
                            <span>{opt.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600">ชื่อโครงการ</label>
                        <input
                          type="text"
                          value={config.projectTitle}
                          onChange={(e) =>
                            onChangeConfig((prev) => ({ ...prev, projectTitle: e.target.value }))
                          }
                          className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600">คำโปรยโครงการ</label>
                        <textarea
                          rows={2}
                          value={config.tagline}
                          onChange={(e) =>
                            onChangeConfig((prev) => ({ ...prev, tagline: e.target.value }))
                          }
                          className="mt-1 w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                          <span>ขนาดชื่อโครงการ</span>
                          <span className="text-[#0066FF] tabular-nums">{hero.titleSize} px</span>
                        </div>
                        <input
                          type="range"
                          min={22}
                          max={48}
                          step={1}
                          value={hero.titleSize}
                          onChange={(e) => updateHeroStyle({ titleSize: Number(e.target.value) })}
                          className="w-full accent-[#0066FF]"
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                          <span>ขนาดคำโปรย</span>
                          <span className="text-[#0066FF] tabular-nums">{hero.taglineSize} px</span>
                        </div>
                        <input
                          type="range"
                          min={13}
                          max={22}
                          step={1}
                          value={hero.taglineSize}
                          onChange={(e) => updateHeroStyle({ taglineSize: Number(e.target.value) })}
                          className="w-full accent-[#0066FF]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-[11px] font-semibold text-slate-700">สีชื่อโครงการ</span>
                        <input
                          type="color"
                          value={hero.textColor}
                          onChange={(e) => updateHeroStyle({ textColor: e.target.value })}
                          className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                      <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-[11px] font-semibold text-slate-700">สีคำโปรย</span>
                        <input
                          type="color"
                          value={hero.taglineColor}
                          onChange={(e) => updateHeroStyle({ taglineColor: e.target.value })}
                          className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                    </div>
                  </div>

                  {/* 3. Hero Background, Height & Display Toggles */}
                  <div className="rounded-2xl bg-slate-50/85 border border-slate-200/70 p-4 space-y-3.5">
                    <div className="text-xs font-bold text-slate-800">
                      3. พื้นหลัง ความสูง และองค์ประกอบในการ์ด
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { key: 'gradient', label: 'ไล่เฉดสี' },
                          { key: 'solid', label: 'สีพื้น' },
                          { key: 'image', label: 'รูปภาพพื้นหลัง' },
                        ] as Array<{ key: HeroBgMode; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => updateHeroStyle({ bgMode: opt.key })}
                          className={`py-2 px-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                            hero.bgMode === opt.key
                              ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {hero.bgMode === 'solid' && (
                      <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-xs font-semibold text-slate-700">สีพื้นหลังการ์ด</span>
                        <input
                          type="color"
                          value={hero.bgColor}
                          onChange={(e) => updateHeroStyle({ bgColor: e.target.value })}
                          className="w-8 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                        />
                      </label>
                    )}

                    {hero.bgMode === 'gradient' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                            <span className="text-[11px] font-semibold text-slate-700">สีเริ่มต้น</span>
                            <input
                              type="color"
                              value={hero.bgColor}
                              onChange={(e) => updateHeroStyle({ bgColor: e.target.value })}
                              className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                            />
                          </label>
                          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                            <span className="text-[11px] font-semibold text-slate-700">สีปลายทาง</span>
                            <input
                              type="color"
                              value={hero.bgGradientTo}
                              onChange={(e) => updateHeroStyle({ bgGradientTo: e.target.value })}
                              className="w-7 h-7 rounded-lg border-0 cursor-pointer bg-transparent"
                            />
                          </label>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                            <span>องศาการไล่เฉดสี</span>
                            <span className="text-[#0066FF] tabular-nums">{hero.bgGradientAngle}°</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={15}
                            value={hero.bgGradientAngle}
                            onChange={(e) =>
                              updateHeroStyle({ bgGradientAngle: Number(e.target.value) })
                            }
                            className="w-full accent-[#0066FF]"
                          />
                        </div>
                      </div>
                    )}

                    {hero.bgMode === 'image' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={config.heroImageUrl}
                            onChange={(e) =>
                              onChangeConfig((prev) => ({ ...prev, heroImageUrl: e.target.value }))
                            }
                            placeholder="วางลิงก์รูปภาพพื้นหลัง หรืออัปโหลด..."
                            className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
                          />
                          <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0">
                            <Upload className="w-3.5 h-3.5" />
                            อัปโหลด
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) =>
                                handleImageUpload(e.target.files?.[0], (url) =>
                                  onChangeConfig((prev) => ({ ...prev, heroImageUrl: url }))
                                )
                              }
                            />
                          </label>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                            <span>ความเข้มฟิล์มทับภาพ</span>
                            <span className="text-[#0066FF] tabular-nums">{config.heroOverlayOpacity}%</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={85}
                            step={5}
                            value={config.heroOverlayOpacity}
                            onChange={(e) =>
                              onChangeConfig((prev) => ({
                                ...prev,
                                heroOverlayOpacity: Number(e.target.value),
                              }))
                            }
                            className="w-full accent-[#0066FF]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="space-y-1 pt-1 border-t border-slate-200/70">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                        <span>ความสูง / ระยะห่างขอบบน–ล่างการ์ด</span>
                        <span className="text-[#0066FF] tabular-nums">{hero.paddingY} px</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={56}
                        step={2}
                        value={hero.paddingY}
                        onChange={(e) => updateHeroStyle({ paddingY: Number(e.target.value) })}
                        className="w-full accent-[#0066FF]"
                      />
                    </div>

                    <div className="space-y-2 pt-1">
                      <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-xs font-semibold text-slate-700">
                          แสดงภาพประกอบด้านขวาการ์ด
                        </span>
                        <input
                          type="checkbox"
                          checked={hero.showIllustration}
                          onChange={(e) => updateHeroStyle({ showIllustration: e.target.checked })}
                          className="w-4.5 h-4.5 accent-[#0066FF] rounded"
                        />
                      </label>
                      <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200 cursor-pointer">
                        <span className="text-xs font-semibold text-slate-700">
                          แสดงป้ายตัวเลขสรุปด้านล่างการ์ด
                        </span>
                        <input
                          type="checkbox"
                          checked={hero.showBadges}
                          onChange={(e) => updateHeroStyle({ showBadges: e.target.checked })}
                          className="w-4.5 h-4.5 accent-[#0066FF] rounded"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION 1: IMAGES & GALLERY */}
          {section === 'images' && (
            <div className="space-y-5">
              {/* Logo / Mascot */}
              <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800">
                    โลโก้โครงการ / มาสคอต (มุมซ้ายบนและ Hero)
                  </label>
                  {config.logoUrl && (
                    <button
                      type="button"
                      onClick={() => onChangeConfig((prev) => ({ ...prev, logoUrl: '' }))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      ใช้เวกเตอร์เริ่มต้น
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.logoUrl}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({ ...prev, logoUrl: e.target.value }))
                    }
                    placeholder="วางลิงก์รูปภาพ URL หรือกดอัปโหลดไฟล์..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    อัปโหลด
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          onChangeConfig((prev) => ({ ...prev, logoUrl: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Hero Banner Image + Overlay Opacity */}
              <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800">
                    ภาพประกอบ Hero Banner (รองรับ PNG โปร่งใสหรือภาพถ่าย)
                  </label>
                  {config.heroImageUrl && (
                    <button
                      type="button"
                      onClick={() => onChangeConfig((prev) => ({ ...prev, heroImageUrl: '' }))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      ใช้เวกเตอร์เริ่มต้น
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.heroImageUrl}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({ ...prev, heroImageUrl: e.target.value }))
                    }
                    placeholder="วางลิงก์ภาพ Hero URL หรืออัปโหลดไฟล์..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    อัปโหลด
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          onChangeConfig((prev) => ({ ...prev, heroImageUrl: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>ความเข้มของ Gradient Overlay บน Hero</span>
                    <span className="font-semibold text-[#0052CC] tabular-nums">
                      {config.heroOverlayOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={90}
                    value={config.heroOverlayOpacity}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({
                        ...prev,
                        heroOverlayOpacity: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-[#0066FF]"
                  />
                </div>
              </div>

              {/* Drop-off Station Image */}
              <div className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800">
                    ภาพจุดรับคืนยา รพ.สต.บ้านทุ่งสุข (แท็บที่ 3)
                  </label>
                  {config.dropoffImageUrl && (
                    <button
                      type="button"
                      onClick={() => onChangeConfig((prev) => ({ ...prev, dropoffImageUrl: '' }))}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      ใช้เวกเตอร์เริ่มต้น
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={config.dropoffImageUrl}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({ ...prev, dropoffImageUrl: e.target.value }))
                    }
                    placeholder="วางลิงก์ภาพจุดรับยา หรืออัปโหลดไฟล์..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-800"
                  />
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    อัปโหลด
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          onChangeConfig((prev) => ({ ...prev, dropoffImageUrl: url }))
                        )
                      }
                    />
                  </label>
                </div>
              </div>

              {/* Activity Gallery Manager */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-800">
                    แกลเลอรีรูปภาพกิจกรรม ({config.gallery.length} ภาพ)
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddGalleryItem}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0052CC] text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    เพิ่มรูปภาพ
                  </button>
                </div>

                <div className="space-y-3">
                  {config.gallery.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-slate-50/80 border border-slate-200/70 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            handleUpdateGalleryItem(item.id, { title: e.target.value })
                          }
                          placeholder="หัวข้อภาพ"
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800"
                        />
                        <input
                          type="text"
                          value={item.tag}
                          onChange={(e) =>
                            handleUpdateGalleryItem(item.id, { tag: e.target.value })
                          }
                          placeholder="หมวดหมู่"
                          className="w-28 px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-600"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryItem(item.id)}
                          aria-label="ลบรูปภาพนี้"
                          className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.caption}
                        onChange={(e) =>
                          handleUpdateGalleryItem(item.id, { caption: e.target.value })
                        }
                        placeholder="คำบรรยายใต้ภาพ..."
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={item.imageUrl}
                          onChange={(e) =>
                            handleUpdateGalleryItem(item.id, { imageUrl: e.target.value })
                          }
                          placeholder="ลิงก์รูปภาพ URL หรืออัปโหลด..."
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700"
                        />
                        <label className="cursor-pointer inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium shrink-0">
                          <Upload className="w-3 h-3" />
                          ไฟล์
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleImageUpload(e.target.files?.[0], (url) =>
                                handleUpdateGalleryItem(item.id, { imageUrl: url })
                              )
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: EDITABLE TEXTS */}
          {section === 'text' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800">ชื่อโครงการ</label>
                <input
                  type="text"
                  value={config.projectTitle}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({ ...prev, projectTitle: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800">ชื่อชุมชน / หน่วยงาน</label>
                <input
                  type="text"
                  value={config.communityName}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({ ...prev, communityName: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-800">คำโปรยหน้า Hero</label>
                <textarea
                  rows={3}
                  value={config.tagline}
                  onChange={(e) =>
                    onChangeConfig((prev) => ({ ...prev, tagline: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900"
                />
              </div>

              <div className="pt-2 border-t border-slate-200/70 space-y-3">
                <label className="text-xs font-semibold text-slate-800 block">
                  ข้อความสรุป Key Takeaways (3 ข้อบนแท็บที่ 1)
                </label>
                {config.keyTakeaways.map((txt, idx) => (
                  <div key={idx} className="space-y-1">
                    <span className="text-[11px] font-medium text-slate-500">ข้อที่ {idx + 1}</span>
                    <textarea
                      rows={2}
                      value={txt}
                      onChange={(e) => {
                        const next = [...config.keyTakeaways] as [string, string, string];
                        next[idx] = e.target.value;
                        onChangeConfig((prev) => ({ ...prev, keyTakeaways: next }));
                      }}
                      className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECTION 3: SUB-THEMES & VISUAL TOGGLES */}
          {section === 'theme' && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <label className="text-xs font-semibold text-slate-800">
                  เลือกโทนแสงฟุ้งพื้นหลัง (Ambient Aura Theme)
                </label>
                <div className="space-y-2.5">
                  {AURA_THEMES.map((theme) => {
                    const active = config.auraTheme === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((prev) => ({ ...prev, auraTheme: theme.id }))
                        }
                        className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          active
                            ? 'bg-blue-50/90 border-[#0066FF] shadow-sm'
                            : 'bg-slate-50/70 border-slate-200 hover:border-blue-200'
                        }`}
                      >
                        <div>
                          <div className="font-display font-semibold text-sm text-slate-900">
                            {theme.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">{theme.desc}</div>
                        </div>
                        <div className="flex items-center -space-x-1.5 shrink-0">
                          {theme.swatches.map((color, i) => (
                            <span
                              key={i}
                              className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-3 pt-2 border-t border-slate-200/70">
                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-slate-800">
                      เปิดเอฟเฟกต์แสงฟุ้งพื้นหลัง (Ambient Aura Blobs)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      ปิดได้หากต้องการพื้นหลังสีขาวอมฟ้าเรียบสะอาด
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.showAura}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({ ...prev, showAura: e.target.checked }))
                    }
                    className="w-5 h-5 accent-[#0066FF] rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 cursor-pointer">
                  <div>
                    <div className="text-xs font-semibold text-slate-800">
                      แสดงส่วนแกลเลอรีรูปภาพกิจกรรมบนแท็บที่ 1
                    </div>
                    <div className="text-[11px] text-slate-500">
                      ซ่อนได้เมื่อต้องการเน้นเฉพาะตัวเลขและกราฟ
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.showGallery}
                    onChange={(e) =>
                      onChangeConfig((prev) => ({ ...prev, showGallery: e.target.checked }))
                    }
                    className="w-5 h-5 accent-[#0066FF] rounded"
                  />
                </label>
              </div>
            </div>
          )}

          {/* SECTION 4: GOOGLE SHEETS REAL-TIME API + UPDATED 5-SHEET INFO BOX */}
          {section === 'api' && (
            <div className="space-y-5">
              {/* Demo vs Live Switch */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-800">โหมดแหล่งข้อมูล</label>
                <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-full bg-slate-100 border border-slate-200/70 text-xs">
                  <button
                    type="button"
                    onClick={() => onChangeConfig((prev) => ({ ...prev, dataMode: 'demo' }))}
                    className={`py-2 px-3 rounded-full font-semibold transition-all ${
                      config.dataMode === 'demo'
                        ? 'bg-white text-[#0052CC] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Demo Mode (30 เคส)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeConfig((prev) => ({ ...prev, dataMode: 'live' }))}
                    className={`py-2 px-3 rounded-full font-semibold transition-all ${
                      config.dataMode === 'live'
                        ? 'bg-gradient-to-r from-[#06B6D4] to-[#10B981] text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Live Mode (Google Sheets)
                  </button>
                </div>
              </div>

              {/* Google Apps Script URL */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-800">
                  ลิงก์ Google Apps Script Web App API (JSON)
                </label>
                <input
                  type="url"
                  value={config.apiUrl}
                  onChange={(e) => onChangeConfig((prev) => ({ ...prev, apiUrl: e.target.value }))}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-800"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">
                    หากยังไม่ได้ใส่ลิงก์ ระบบจะแสดงข้อมูลจำลอง 30 เคสโดยไม่ขึ้น Error
                  </span>
                  <button
                    type="button"
                    onClick={onTestFetchNow}
                    disabled={isFetching}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-medium shrink-0 disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                    ดึงข้อมูลทันที
                  </button>
                </div>
              </div>

              {/* Updated Info Box summarizing all 5 Google Sheets tabs */}
              <div className="rounded-2xl bg-blue-50/80 border border-blue-200/80 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0052CC]">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>โครงสร้างข้อมูล JSON ที่รองรับจาก Google Sheets ทั้ง 5 ชีท</span>
                </div>
                <ol className="space-y-2 text-xs text-slate-700 leading-relaxed list-decimal list-inside">
                  <li>
                    <span className="font-semibold text-slate-900">patients</span> —
                    ข้อมูลพื้นฐานผู้สูงอายุโรคเรื้อรัง 30 ราย (รหัส PDPA, ช่วงอายุ, โรคประจำตัว, การดูแล, ช่องทางติดตาม)
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">assessments</span> —
                    ผลประเมินคะแนน MAST รายข้อครบ 8 ข้อ และคะแนนความรู้เรื่องยา (เต็ม 10) ก่อน–หลัง
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">homeVisits</span> —
                    ข้อมูลเยี่ยมบ้านก่อน–หลัง (ลิสต์รายการยา: ชื่อยา, จำนวน, ประเภทเหลือใช้/หมดอายุ, ปัญหาการใช้ยา และสาเหตุยาเหลือ)
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">telepharmacy</span> —
                    ข้อมูลติดตามรายเดือน (เดือนที่ 2–6): อัตราติดต่อได้, พฤติกรรมการกินยา และเคสส่งต่อ DRPs ภายใน 24 ชม.
                  </li>
                  <li>
                    <span className="font-semibold text-slate-900">dropoffAndBudget</span> —
                    ข้อมูลกล่องรับยา 1–2 รายเดือน (ลิสต์รายการยา: ชื่อยา, จำนวน, ประเภทเหลือใช้/หมดอายุ, สถานะจัดการ) และงบประมาณ
                  </li>
                </ol>
              </div>

              {/* Auto-Refresh Interval */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-800">
                  รอบการอัปเดตอัตโนมัติ (Auto-Refresh · พักอัตโนมัติเมื่อพับหน้าจอ)
                </label>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {([15, 30, 60, 0] as RefreshInterval[]).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() =>
                        onChangeConfig((prev) => ({ ...prev, refreshInterval: sec }))
                      }
                      className={`py-2 rounded-full font-semibold border transition-all tabular-nums ${
                        config.refreshInterval === sec
                          ? 'bg-[#0066FF] text-white border-transparent shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {sec === 0 ? 'ปิด' : `${sec} วิ`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer: Export / Import / Reset */}
        <div className="px-6 py-4 border-t border-slate-200/70 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-blue-50 text-slate-700 border border-slate-200 text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-blue-50 text-slate-700 border border-slate-200 text-xs font-medium"
            >
              <FileUp className="w-3.5 h-3.5" />
              Import JSON
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJsonFile}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              onResetConfig();
              flashMessage('รีเซ็ตการตั้งค่ากลับเป็นค่าเริ่มต้นแล้ว');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/70 text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            รีเซ็ตค่าเริ่มต้น
          </button>
        </div>
      </aside>
    </div>
  );
};

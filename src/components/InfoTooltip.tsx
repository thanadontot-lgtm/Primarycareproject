import React, { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';

interface InfoTooltipProps {
  title: string;
  content: string;
  align?: 'left' | 'right' | 'center';
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ title, content, align = 'right' }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const positionClass =
    align === 'left'
      ? 'left-0'
      : align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : 'right-0';

  return (
    <div ref={containerRef} className="relative inline-flex items-center no-print">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-label={`คำอธิบายวิชาการ: ${title}`}
        className="w-6 h-6 rounded-full inline-flex items-center justify-center text-slate-400 hover:text-[#0066FF] hover:bg-blue-50/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF]"
      >
        <Info className="w-4 h-4" />
      </button>
      {open && (
        <div
          role="tooltip"
          className={`absolute top-8 ${positionClass} z-40 w-72 p-3.5 rounded-2xl bg-white/95 backdrop-blur-xl border border-blue-100 shadow-[0_14px_34px_rgba(0,102,255,0.14)] text-left`}
        >
          <p className="font-display text-xs font-semibold text-[#0052CC] mb-1">{title}</p>
          <p className="text-xs text-slate-600 leading-relaxed">{content}</p>
        </div>
      )}
    </div>
  );
};

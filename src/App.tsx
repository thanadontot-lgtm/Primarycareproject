import React, { useMemo, useState } from 'react';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { NavbarAndFilters } from './components/NavbarAndFilters';
import { TabMastAnalysis } from './components/TabMastAnalysis';
import { TabOverview } from './components/TabOverview';
import { TabProjectCipp } from './components/TabProjectCipp';
import { TabTelepharmacy } from './components/TabTelepharmacy';
import { useDashboardData } from './hooks/useDashboardData';
import {
  ActiveSubSections,
  AuraTheme,
  FilterState,
  MedicationItem,
  TabKey,
} from './types/dashboard';
import { enrichPatients, filterEnrichedPatients } from './utils/dataAdapter';

const EMPTY_FILTERS: FilterState = {
  ageGroups: [],
  diseases: [],
  careTypes: [],
  channels: [],
  problemFilter: null,
  causeFilter: null,
};

const AURA_PALETTE: Record<AuraTheme, { blob1: string; blob2: string; blob3: string }> = {
  'electric-mint': {
    blob1: 'bg-[#38BDF8]',
    blob2: 'bg-[#2563EB]',
    blob3: 'bg-[#2DD4BF]',
  },
  'dreamy-sky': {
    blob1: 'bg-[#60A5FA]',
    blob2: 'bg-[#06B6D4]',
    blob3: 'bg-[#A5B4FC]',
  },
  'pure-frosted': {
    blob1: 'bg-[#BAE6FD]',
    blob2: 'bg-[#BFDBFE]',
    blob3: 'bg-[#99F6E4]',
  },
};

export default function App() {
  const {
    config,
    setConfig,
    dataset,
    lastUpdated,
    countdown,
    isFetching,
    isPausedByVisibility,
    fetchNotice,
    shimmerTick,
    handleManualRefresh,
    resetConfig,
    importConfig,
  } = useDashboardData();

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [activeSubSections, setActiveSubSections] = useState<ActiveSubSections>({
    overview: 'kpi',
    mast: 'mast',
    telepharmacy: 'charts',
    project: 'budget',
  });
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [customizeOpen, setCustomizeOpen] = useState<boolean>(false);

  const handleSelectSection = <T extends TabKey>(tab: T, subSection: ActiveSubSections[T]) => {
    setActiveTab(tab);
    setActiveSubSections((prev) => ({ ...prev, [tab]: subSection }));
  };

  const enrichedPatients = useMemo(() => enrichPatients(dataset), [dataset]);
  const filteredPatients = useMemo(
    () => filterEnrichedPatients(enrichedPatients, filters),
    [enrichedPatients, filters]
  );

  // Keep all items visible in the Problem / Cause charts when selecting within that same chart
  const patientsForProblemChart = useMemo(
    () => filterEnrichedPatients(enrichedPatients, { ...filters, problemFilter: null }),
    [enrichedPatients, filters]
  );
  const patientsForCauseChart = useMemo(
    () => filterEnrichedPatients(enrichedPatients, { ...filters, causeFilter: null }),
    [enrichedPatients, filters]
  );

  // Combined medication list (Home Visits of currently filtered patients + Drop-off Box 1 & 2)
  const allMedications: MedicationItem[] = useMemo(() => {
    const homeVisitMeds = filteredPatients.flatMap((p) => p.homeVisit.medications);
    return [...homeVisitMeds, ...dataset.dropoffAndBudget.dropoffMedications];
  }, [filteredPatients, dataset.dropoffAndBudget.dropoffMedications]);

  const visibleReferralCount = useMemo(() => {
    const ids = new Set(filteredPatients.map((p) => p.id));
    const matched = dataset.telepharmacy.referrals.filter((r) => ids.has(r.patientId));
    return matched.length > 0 ? matched.length : dataset.telepharmacy.referrals.length;
  }, [filteredPatients, dataset.telepharmacy.referrals]);

  const handleToggleProblemFilter = (problem: string) => {
    setFilters((prev) => ({
      ...prev,
      problemFilter: prev.problemFilter === problem ? null : problem,
    }));
  };

  const handleToggleCauseFilter = (cause: string) => {
    setFilters((prev) => ({
      ...prev,
      causeFilter: prev.causeFilter === cause ? null : cause,
    }));
  };

  const handleClearFilters = () => setFilters(EMPTY_FILTERS);

  const handlePrintReport = () => {
    window.print();
  };

  const auraColors = AURA_PALETTE[config.auraTheme] || AURA_PALETTE['electric-mint'];

  return (
    <div className="min-h-screen bg-[#F4F9FF] text-slate-800 relative overflow-x-clip">
      {/* Ambient Mesh Gradient / Glowing Aura Blobs */}
      {config.showAura && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none overflow-hidden z-0 no-print"
        >
          <div
            className={`absolute -top-32 -left-24 w-[34rem] h-[34rem] rounded-full blur-3xl opacity-30 ${auraColors.blob1}`}
          />
          <div
            className={`absolute top-1/4 -right-32 w-[32rem] h-[32rem] rounded-full blur-3xl opacity-25 ${auraColors.blob2}`}
          />
          <div
            className={`absolute bottom-0 left-1/3 w-[36rem] h-[28rem] rounded-full blur-3xl opacity-25 ${auraColors.blob3}`}
          />
        </div>
      )}

      {/* Main Content Container */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6">
        {/* Print-Only Header */}
        <div className="hidden print:block border-b border-slate-200 pb-3 mb-4">
          <h1 className="font-display text-xl font-bold text-slate-900">{config.projectTitle}</h1>
          <p className="text-xs text-slate-600">
            {config.communityName} · รายงานสรุปผลแดชบอร์ด ณ วันที่{' '}
            {lastUpdated.toLocaleDateString('th-TH', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>

        <NavbarAndFilters
          config={config}
          activeTab={activeTab}
          activeSubSections={activeSubSections}
          onSelectSection={handleSelectSection}
          filters={filters}
          onUpdateFilters={setFilters}
          onClearFilters={handleClearFilters}
          matchedCount={filteredPatients.length}
          totalCount={enrichedPatients.length}
          referralCount={visibleReferralCount}
          lastUpdated={lastUpdated}
          countdown={countdown}
          isFetching={isFetching}
          isPausedByVisibility={isPausedByVisibility}
          fetchNotice={fetchNotice}
          onManualRefresh={handleManualRefresh}
          onOpenCustomize={() => setCustomizeOpen(true)}
          onPrintReport={handlePrintReport}
        />

        <main className="relative z-0">
          {activeTab === 'overview' && (
            <TabOverview
              config={config}
              subSection={activeSubSections.overview}
              patients={filteredPatients}
              allPatientsCount={enrichedPatients.length}
              allMedications={allMedications}
              shimmerTick={shimmerTick}
              onClearFilters={handleClearFilters}
            />
          )}

          {activeTab === 'mast' && (
            <TabMastAnalysis
              subSection={activeSubSections.mast}
              onChangeSubSection={(sub) => handleSelectSection('mast', sub)}
              patients={filteredPatients}
              patientsForProblemChart={patientsForProblemChart}
              patientsForCauseChart={patientsForCauseChart}
              totalCohortCount={enrichedPatients.length}
              filters={filters}
              onToggleProblemFilter={handleToggleProblemFilter}
              onToggleCauseFilter={handleToggleCauseFilter}
              onClearFilters={handleClearFilters}
            />
          )}

          {activeTab === 'telepharmacy' && (
            <TabTelepharmacy
              config={config}
              subSection={activeSubSections.telepharmacy}
              dataset={dataset}
              filteredPatients={filteredPatients}
              allMedications={allMedications}
            />
          )}

          {activeTab === 'project' && (
            <TabProjectCipp subSection={activeSubSections.project} dataset={dataset} />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="pt-4 pb-6 text-center text-xs text-slate-400">
          <span>
            {config.projectTitle} · {config.communityName} · ข้อมูลส่วนบุคคลถูกปิดบังตัวตนตามหลัก PDPA
          </span>
        </footer>
      </div>

      {/* Built-in Customize Slide-over Drawer */}
      <CustomizeDrawer
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        config={config}
        onChangeConfig={setConfig}
        onResetConfig={resetConfig}
        onImportConfig={importConfig}
        onTestFetchNow={handleManualRefresh}
        isFetching={isFetching}
      />
    </div>
  );
}

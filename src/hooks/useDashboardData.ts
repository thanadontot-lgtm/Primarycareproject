import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_CUSTOMIZE_CONFIG,
  DEFAULT_HEADER_STYLE,
  DEFAULT_HERO_STYLE,
  DEMO_DATASET,
} from '../data/demoData';
import { CustomizeConfig, DashboardDataset } from '../types/dashboard';
import { normalizeExternalPayload } from '../utils/dataAdapter';

const STORAGE_KEY = 'ban_thung_suk_customize_v1';

function loadSavedConfig(): CustomizeConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMIZE_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CustomizeConfig>;
    return {
      ...DEFAULT_CUSTOMIZE_CONFIG,
      ...parsed,
      headerStyle: {
        ...DEFAULT_HEADER_STYLE,
        ...(parsed.headerStyle || {}),
      },
      heroStyle: {
        ...DEFAULT_HERO_STYLE,
        ...(parsed.heroStyle || {}),
      },
      keyTakeaways:
        Array.isArray(parsed.keyTakeaways) && parsed.keyTakeaways.length === 3
          ? (parsed.keyTakeaways as [string, string, string])
          : DEFAULT_CUSTOMIZE_CONFIG.keyTakeaways,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : DEFAULT_CUSTOMIZE_CONFIG.gallery,
    };
  } catch {
    return DEFAULT_CUSTOMIZE_CONFIG;
  }
}

function getKpiFingerprint(ds: DashboardDataset): string {
  const mastSum = ds.assessments.reduce((s, a) => s + a.mastAfter, 0);
  const kSum = ds.assessments.reduce((s, a) => s + a.knowledgeAfter, 0);
  const medItems =
    ds.homeVisits.reduce((s, h) => s + h.medications.length, 0) +
    ds.dropoffAndBudget.dropoffMedications.length;
  return `${ds.patients.length}:${mastSum}:${kSum}:${medItems}`;
}

export function useDashboardData() {
  const [config, setConfig] = useState<CustomizeConfig>(loadSavedConfig);
  const [dataset, setDataset] = useState<DashboardDataset>(DEMO_DATASET);
  const [lastUpdated, setLastUpdated] = useState<Date>(() => new Date());
  const [countdown, setCountdown] = useState<number>(config.refreshInterval || 30);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [isPausedByVisibility, setIsPausedByVisibility] = useState<boolean>(false);
  const [fetchNotice, setFetchNotice] = useState<string | null>(null);
  const [shimmerTick, setShimmerTick] = useState<number>(0);

  const fingerprintRef = useRef<string>(getKpiFingerprint(DEMO_DATASET));

  // Persist config changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [config]);

  // Page Visibility API: pause polling when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsPausedByVisibility(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const performSilentFetch = useCallback(
    async (isManual = false) => {
      // If Demo mode or no URL configured, refresh smoothly with DEMO_DATASET without showing errors
      if (config.dataMode === 'demo' || !config.apiUrl.trim()) {
        setDataset(DEMO_DATASET);
        setLastUpdated(new Date());
        setFetchNotice(null);
        if (isManual) {
          setShimmerTick((t) => t + 1);
        }
        return;
      }

      setIsFetching(true);
      try {
        const response = await fetch(config.apiUrl.trim(), {
          method: 'GET',
          cache: 'no-store',
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const json = await response.json();
        const normalized = normalizeExternalPayload(json);
        const nextFingerprint = getKpiFingerprint(normalized);
        if (nextFingerprint !== fingerprintRef.current || isManual) {
          fingerprintRef.current = nextFingerprint;
          setShimmerTick((t) => t + 1);
        }
        setDataset(normalized);
        setLastUpdated(new Date());
        setFetchNotice(null);
      } catch {
        setFetchNotice(
          'ไม่สามารถเชื่อมต่อ Google Apps Script API ได้ชั่วคราว — แสดงข้อมูลชุดล่าสุดโดยไม่สะดุด'
        );
      } finally {
        setIsFetching(false);
      }
    },
    [config.apiUrl, config.dataMode]
  );

  // Trigger silent fetch when switching mode or URL
  useEffect(() => {
    void performSilentFetch(false);
  }, [performSilentFetch]);

  // Reset countdown when refreshInterval changes
  useEffect(() => {
    setCountdown(config.refreshInterval);
  }, [config.refreshInterval]);

  // Real-time countdown & polling engine
  useEffect(() => {
    if (config.refreshInterval === 0 || isPausedByVisibility) return;

    const timer = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          void performSilentFetch(false);
          return config.refreshInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [config.refreshInterval, isPausedByVisibility, performSilentFetch]);

  const handleManualRefresh = useCallback(() => {
    setCountdown(config.refreshInterval);
    void performSilentFetch(true);
  }, [config.refreshInterval, performSilentFetch]);

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_CUSTOMIZE_CONFIG);
    setDataset(DEMO_DATASET);
    setFetchNotice(null);
  }, []);

  const importConfig = useCallback((imported: CustomizeConfig) => {
    setConfig({
      ...DEFAULT_CUSTOMIZE_CONFIG,
      ...imported,
      headerStyle: {
        ...DEFAULT_HEADER_STYLE,
        ...(imported.headerStyle || {}),
      },
      heroStyle: {
        ...DEFAULT_HERO_STYLE,
        ...(imported.heroStyle || {}),
      },
    });
  }, []);

  return {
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
  };
}

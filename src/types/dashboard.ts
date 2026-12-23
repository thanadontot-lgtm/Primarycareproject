export type AgeGroup = '60–69' | '70–79' | '80+';
export type DiseaseType = 'เบาหวาน' | 'ความดันโลหิตสูง' | 'ไขมันในเลือดสูง';
export type CareType = 'ดูแลเอง' | 'มีผู้ดูแล';
export type FollowupChannel = 'โทร/LINE เอง' | 'ผ่านผู้ดูแล' | 'ผ่าน อสม.';

export type MedicationCategory = 'ยาเหลือใช้สภาพดี' | 'ยาหมดอายุ';
export type MedicationSource = 'จากการเยี่ยมบ้าน' | 'กล่องรับยา 1' | 'กล่องรับยา 2';
export type MedicationUnit = 'เม็ด' | 'แผง' | 'ขวด';
export type MedicationStatus = 'ส่งรายงาน รพ.สต.' | 'รอส่งกำจัด' | 'กำจัดแล้ว';

export type AuraTheme = 'electric-mint' | 'dreamy-sky' | 'pure-frosted';
export type RefreshInterval = 0 | 15 | 30 | 60;
export type TabKey = 'overview' | 'mast' | 'telepharmacy' | 'project';
export type OverviewSubSection = 'kpi' | 'charts' | 'summary';
export type MastSubSection = 'mast' | 'problems' | 'patients';
export type TeleSubSection = 'charts' | 'referrals' | 'dropoff';
export type ProjectSubSection = 'budget' | 'cipp';

export interface ActiveSubSections {
  overview: OverviewSubSection;
  mast: MastSubSection;
  telepharmacy: TeleSubSection;
  project: ProjectSubSection;
}

export interface PatientRecord {
  id: string; // P-01 to P-30
  ageGroup: AgeGroup;
  diseases: DiseaseType[];
  careType: CareType;
  channel: FollowupChannel;
  visited: boolean;
}

export interface AssessmentRecord {
  patientId: string;
  mastItemsBefore: number[]; // 8 items (0-5 each)
  mastItemsAfter: number[]; // 8 items (0-5 each)
  mastBefore: number; // 0-40
  mastAfter: number; // 0-40
  knowledgeBefore: number; // 0-10
  knowledgeAfter: number; // 0-10
}

export interface MedicationItem {
  id: string;
  drugName: string;
  category: MedicationCategory;
  quantity: number;
  unit: MedicationUnit;
  source: MedicationSource;
  status: MedicationStatus;
  patientId?: string;
  month?: string;
  note?: string;
}

export interface HomeVisitRecord {
  patientId: string;
  leftoverTabletsBefore: number;
  leftoverTabletsAfter: number;
  expiredTabletsBefore: number;
  expiredTabletsAfter: number;
  leftoverItemsBefore: number;
  leftoverItemsAfter: number;
  expiredItemsBefore: number;
  expiredItemsAfter: number;
  problems: string[];
  leftoverCauses: string[];
  medications: MedicationItem[];
}

export interface TelepharmacyMonth {
  month: string; // เดือนที่ 2 .. เดือนที่ 6
  monthIndex: number;
  contactRate: number; // %
  contactedCount: number;
  totalTarget: number;
  adherent: number; // สม่ำเสมอ
  occasionalMiss: number; // ลืมบ้าง
  stoppedOrSkipped: number; // ขาดยา-หยุดเอง
}

export interface DrpReferralCase {
  id: string;
  patientId: string;
  month: string;
  issue: string;
  actionTaken: string;
  within24h: boolean;
  status: 'ติดตามต่อเนื่อง' | 'แก้ไขเรียบร้อย';
}

export interface BudgetCategory {
  name: string;
  amount: number;
  detail: string;
  color: string;
}

export interface TimelinePhase {
  monthNumber: number;
  label: string;
  title: string;
  status: 'เสร็จสิ้น' | 'ดำเนินการครบ';
  summary: string;
  activities: string[];
  deliverable: string;
}

export interface CippRow {
  dimension: 'Context' | 'Input' | 'Process' | 'Product';
  dimensionThai: string;
  indicator: string;
  criteria: string;
  actualResult: string;
  passed: boolean;
}

export interface ResourceInputItem {
  title: string;
  value: string;
  subtitle: string;
  iconKey: 'team' | 'leaflet' | 'poster' | 'box' | 'pr';
}

export interface DropoffAndBudgetData {
  box1Label: string;
  box1Description: string;
  box1Status: string;
  box2Label: string;
  box2Description: string;
  box2Status: string;
  dropoffMedications: MedicationItem[];
  budgetTotal: number;
  budgetCategories: BudgetCategory[];
  resources: ResourceInputItem[];
  timeline: TimelinePhase[];
  cippRows: CippRow[];
}

export interface DashboardDataset {
  patients: PatientRecord[];
  assessments: AssessmentRecord[];
  homeVisits: HomeVisitRecord[];
  telepharmacy: {
    monthly: TelepharmacyMonth[];
    referrals: DrpReferralCase[];
  };
  dropoffAndBudget: DropoffAndBudgetData;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  tag: string;
  imageUrl: string; // empty string falls back to clean vector illustration
}

export type HeaderIconPosition = 'left' | 'right' | 'top' | 'hidden';
export type HeaderContentAlign = 'left' | 'center' | 'right';
export type HeaderBgMode = 'glass' | 'solid' | 'gradient' | 'image';
export type HeroBgMode = 'gradient' | 'solid' | 'image';
export type HeaderIconRadius = 'rounded-xl' | 'rounded-2xl' | 'rounded-full' | 'rounded-none';

export interface HeaderStyleConfig {
  iconPosition: HeaderIconPosition;
  iconSize: number; // 32 - 96 px
  iconRadius: HeaderIconRadius;
  contentAlign: HeaderContentAlign;
  titleSize: number; // 16 - 34 px
  subtitleSize: number; // 11 - 20 px
  textColor: string;
  subtitleColor: string;
  bgMode: HeaderBgMode;
  bgColor: string;
  bgGradientTo: string;
  bgGradientAngle: number; // 0 - 360 deg
  bgImageUrl: string;
  bgImageOverlay: number; // 0 - 85 %
  bgOpacity: number; // 40 - 100 %
  paddingY: number; // 10 - 36 px
}

export interface HeroStyleConfig {
  iconPosition: HeaderIconPosition;
  iconSize: number; // 36 - 120 px
  iconRadius: HeaderIconRadius;
  contentAlign: HeaderContentAlign;
  titleSize: number; // 24 - 48 px
  taglineSize: number; // 14 - 22 px
  textColor: string;
  taglineColor: string;
  bgMode: HeroBgMode;
  bgColor: string;
  bgGradientTo: string;
  bgGradientAngle: number; // 0 - 360 deg
  paddingY: number; // 20 - 56 px
  showIllustration: boolean;
  showBadges: boolean;
}

export interface CustomizeConfig {
  projectTitle: string;
  communityName: string;
  tagline: string;
  keyTakeaways: [string, string, string];
  logoUrl: string;
  heroImageUrl: string;
  heroOverlayOpacity: number; // 0 to 90
  dropoffImageUrl: string;
  gallery: GalleryItem[];
  showGallery: boolean;
  showAura: boolean;
  auraTheme: AuraTheme;
  headerStyle: HeaderStyleConfig;
  heroStyle: HeroStyleConfig;
  dataMode: 'demo' | 'live';
  apiUrl: string;
  refreshInterval: RefreshInterval;
}

export interface FilterState {
  ageGroups: AgeGroup[];
  diseases: DiseaseType[];
  careTypes: CareType[];
  channels: FollowupChannel[];
  problemFilter: string | null;
  causeFilter: string | null;
}

export interface EnrichedPatient extends PatientRecord {
  assessment: AssessmentRecord;
  homeVisit: HomeVisitRecord;
  mastPassed: boolean;
  mastReductionPct: number;
  knowledgePassed: boolean;
  leftoverReduced: boolean;
  riskBefore: 'ผ่านเกณฑ์' | 'ปานกลาง' | 'กลุ่มเสี่ยง';
  riskAfter: 'ผ่านเกณฑ์' | 'ปานกลาง' | 'กลุ่มเสี่ยง';
}

import { DEMO_DATASET } from '../data/demoData';
import {
  AgeGroup,
  AssessmentRecord,
  CareType,
  DashboardDataset,
  DiseaseType,
  EnrichedPatient,
  FilterState,
  FollowupChannel,
  HomeVisitRecord,
  MedicationCategory,
  MedicationItem,
  MedicationSource,
  MedicationStatus,
  MedicationUnit,
  PatientRecord,
} from '../types/dashboard';

function toNumber(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function normalizeAgeGroup(raw: unknown): AgeGroup {
  const str = String(raw || '').trim();
  if (str.includes('80')) return '80+';
  if (str.includes('70')) return '70–79';
  return '60–69';
}

function normalizeDiseases(raw: unknown): DiseaseType[] {
  const arr = Array.isArray(raw)
    ? raw.map((x) => String(x))
    : String(raw || '')
        .split(/[,/|]/)
        .map((x) => x.trim());
  const valid: DiseaseType[] = [];
  for (const item of arr) {
    if (item.includes('เบาหวาน') && !valid.includes('เบาหวาน')) valid.push('เบาหวาน');
    if (item.includes('ความดัน') && !valid.includes('ความดันโลหิตสูง')) valid.push('ความดันโลหิตสูง');
    if (item.includes('ไขมัน') && !valid.includes('ไขมันในเลือดสูง')) valid.push('ไขมันในเลือดสูง');
  }
  return valid.length > 0 ? valid : ['ความดันโลหิตสูง'];
}

function normalizeCareType(raw: unknown): CareType {
  const str = String(raw || '');
  return str.includes('ผู้ดูแล') ? 'มีผู้ดูแล' : 'ดูแลเอง';
}

function normalizeChannel(raw: unknown): FollowupChannel {
  const str = String(raw || '');
  if (str.includes('อสม')) return 'ผ่าน อสม.';
  if (str.includes('ผู้ดูแล')) return 'ผ่านผู้ดูแล';
  return 'โทร/LINE เอง';
}

function normalizeUnit(raw: unknown): MedicationUnit {
  const str = String(raw || '');
  if (str.includes('แผง')) return 'แผง';
  if (str.includes('ขวด')) return 'ขวด';
  return 'เม็ด';
}

function normalizeMedCategory(raw: unknown): MedicationCategory {
  const str = String(raw || '');
  return str.includes('หมดอายุ') || str.includes('เสื่อม') ? 'ยาหมดอายุ' : 'ยาเหลือใช้สภาพดี';
}

function normalizeMedSource(raw: unknown, fallback: MedicationSource): MedicationSource {
  const str = String(raw || '');
  if (str.includes('กล่อง') && str.includes('2')) return 'กล่องรับยา 2';
  if (str.includes('กล่อง') && str.includes('1')) return 'กล่องรับยา 1';
  if (str.includes('เยี่ยม')) return 'จากการเยี่ยมบ้าน';
  return fallback;
}

function normalizeMedStatus(raw: unknown, category: MedicationCategory): MedicationStatus {
  const str = String(raw || '');
  if (str.includes('กำจัดแล้ว')) return 'กำจัดแล้ว';
  if (str.includes('รอส่งกำจัด')) return 'รอส่งกำจัด';
  if (str.includes('รายงาน') || str.includes('รพ.สต')) return 'ส่งรายงาน รพ.สต.';
  return category === 'ยาหมดอายุ' ? 'รอส่งกำจัด' : 'ส่งรายงาน รพ.สต.';
}

function normalizeMedicationList(
  rawList: unknown,
  defaultSource: MedicationSource,
  prefix: string,
  patientId?: string
): MedicationItem[] {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .filter((item) => item && typeof item === 'object')
    .map((item, idx) => {
      const rec = item as Record<string, unknown>;
      const category = normalizeMedCategory(rec.category ?? rec.type ?? rec.ประเภท);
      return {
        id: String(rec.id || `${prefix}-${idx + 1}`),
        drugName: String(rec.drugName ?? rec.name ?? rec.ชื่อยา ?? 'ไม่ระบุชื่อยา'),
        category,
        quantity: Math.max(1, toNumber(rec.quantity ?? rec.qty ?? rec.จำนวน, 1)),
        unit: normalizeUnit(rec.unit ?? rec.หน่วย),
        source: normalizeMedSource(rec.source ?? rec.แหล่งที่มา, defaultSource),
        status: normalizeMedStatus(rec.status ?? rec.สถานะ, category),
        patientId: rec.patientId ? String(rec.patientId) : patientId,
        month: rec.month ? String(rec.month) : undefined,
        note: rec.note ? String(rec.note) : undefined,
      };
    });
}

/**
 * Normalizes a 5-key JSON payload from Google Apps Script into a complete DashboardDataset.
 * Keys supported: patients, assessments, homeVisits, telepharmacy, dropoffAndBudget.
 */
export function normalizeExternalPayload(payload: unknown): DashboardDataset {
  if (!payload || typeof payload !== 'object') {
    throw new Error('รูปแบบข้อมูล JSON ไม่ถูกต้อง');
  }
  const raw = payload as Record<string, unknown>;

  const patients: PatientRecord[] =
    Array.isArray(raw.patients) && raw.patients.length > 0
      ? raw.patients.map((item, idx) => {
          const rec = item as Record<string, unknown>;
          return {
            id: String(rec.id ?? rec.patientId ?? `P-${String(idx + 1).padStart(2, '0')}`),
            ageGroup: normalizeAgeGroup(rec.ageGroup ?? rec.age ?? rec.ช่วงอายุ),
            diseases: normalizeDiseases(rec.diseases ?? rec.โรคประจำตัว),
            careType: normalizeCareType(rec.careType ?? rec.การดูแล),
            channel: normalizeChannel(rec.channel ?? rec.ช่องทางติดตาม),
            visited: rec.visited === undefined ? true : Boolean(rec.visited),
          };
        })
      : DEMO_DATASET.patients;

  const assessments: AssessmentRecord[] =
    Array.isArray(raw.assessments) && raw.assessments.length > 0
      ? raw.assessments.map((item, idx) => {
          const rec = item as Record<string, unknown>;
          const beforeArr = Array.isArray(rec.mastItemsBefore)
            ? rec.mastItemsBefore.slice(0, 8).map((n) => toNumber(n, 0))
            : DEMO_DATASET.assessments[idx % DEMO_DATASET.assessments.length].mastItemsBefore;
          const afterArr = Array.isArray(rec.mastItemsAfter)
            ? rec.mastItemsAfter.slice(0, 8).map((n) => toNumber(n, 0))
            : DEMO_DATASET.assessments[idx % DEMO_DATASET.assessments.length].mastItemsAfter;
          const mastBefore =
            rec.mastBefore !== undefined
              ? toNumber(rec.mastBefore, 0)
              : beforeArr.reduce((a, b) => a + b, 0);
          const mastAfter =
            rec.mastAfter !== undefined
              ? toNumber(rec.mastAfter, 0)
              : afterArr.reduce((a, b) => a + b, 0);

          return {
            patientId: String(rec.patientId ?? patients[idx]?.id ?? `P-${String(idx + 1).padStart(2, '0')}`),
            mastItemsBefore: beforeArr.length === 8 ? beforeArr : [...beforeArr, ...Array(8 - beforeArr.length).fill(0)],
            mastItemsAfter: afterArr.length === 8 ? afterArr : [...afterArr, ...Array(8 - afterArr.length).fill(0)],
            mastBefore,
            mastAfter,
            knowledgeBefore: toNumber(rec.knowledgeBefore, 5),
            knowledgeAfter: toNumber(rec.knowledgeAfter, 8),
          };
        })
      : DEMO_DATASET.assessments;

  const homeVisits: HomeVisitRecord[] =
    Array.isArray(raw.homeVisits) && raw.homeVisits.length > 0
      ? raw.homeVisits.map((item, idx) => {
          const rec = item as Record<string, unknown>;
          const pid = String(rec.patientId ?? patients[idx]?.id ?? `P-${String(idx + 1).padStart(2, '0')}`);
          const meds = normalizeMedicationList(rec.medications ?? rec.medicationList, 'จากการเยี่ยมบ้าน', `HV-${pid}`, pid);
          return {
            patientId: pid,
            leftoverTabletsBefore: toNumber(rec.leftoverTabletsBefore, 60),
            leftoverTabletsAfter: toNumber(rec.leftoverTabletsAfter, 10),
            expiredTabletsBefore: toNumber(rec.expiredTabletsBefore, 10),
            expiredTabletsAfter: toNumber(rec.expiredTabletsAfter, 0),
            leftoverItemsBefore: toNumber(rec.leftoverItemsBefore, 2),
            leftoverItemsAfter: toNumber(rec.leftoverItemsAfter, 1),
            expiredItemsBefore: toNumber(rec.expiredItemsBefore, 1),
            expiredItemsAfter: toNumber(rec.expiredItemsAfter, 0),
            problems: Array.isArray(rec.problems)
              ? rec.problems.map((p) => String(p))
              : String(rec.problems || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
            leftoverCauses: Array.isArray(rec.leftoverCauses)
              ? rec.leftoverCauses.map((c) => String(c))
              : String(rec.leftoverCauses || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
            medications: meds,
          };
        })
      : DEMO_DATASET.homeVisits;

  const rawTele = raw.telepharmacy as Record<string, unknown> | undefined;
  const telepharmacy = {
    monthly:
      rawTele && Array.isArray(rawTele.monthly) && rawTele.monthly.length > 0
        ? rawTele.monthly.map((m, idx) => {
            const rec = m as Record<string, unknown>;
            return {
              month: String(rec.month ?? `เดือนที่ ${idx + 2}`),
              monthIndex: toNumber(rec.monthIndex, idx + 2),
              contactRate: toNumber(rec.contactRate, 85),
              contactedCount: toNumber(rec.contactedCount, 25),
              totalTarget: toNumber(rec.totalTarget, patients.length),
              adherent: toNumber(rec.adherent, 20),
              occasionalMiss: toNumber(rec.occasionalMiss, 7),
              stoppedOrSkipped: toNumber(rec.stoppedOrSkipped, 3),
            };
          })
        : DEMO_DATASET.telepharmacy.monthly,
    referrals:
      rawTele && Array.isArray(rawTele.referrals)
        ? rawTele.referrals.map((r, idx) => {
            const rec = r as Record<string, unknown>;
            return {
              id: String(rec.id ?? `DRP-${String(idx + 1).padStart(2, '0')}`),
              patientId: String(rec.patientId ?? 'P-01'),
              month: String(rec.month ?? 'เดือนที่ 2'),
              issue: String(rec.issue ?? ''),
              actionTaken: String(rec.actionTaken ?? ''),
              within24h: rec.within24h === undefined ? true : Boolean(rec.within24h),
              status: (rec.status === 'ติดตามต่อเนื่อง' ? 'ติดตามต่อเนื่อง' : 'แก้ไขเรียบร้อย') as 'ติดตามต่อเนื่อง' | 'แก้ไขเรียบร้อย',
            };
          })
        : DEMO_DATASET.telepharmacy.referrals,
  };

  const rawDrop = raw.dropoffAndBudget as Record<string, unknown> | undefined;
  const dropoffMeds =
    rawDrop && Array.isArray(rawDrop.dropoffMedications) && rawDrop.dropoffMedications.length > 0
      ? normalizeMedicationList(rawDrop.dropoffMedications, 'กล่องรับยา 1', 'BOX')
      : DEMO_DATASET.dropoffAndBudget.dropoffMedications;

  const dropoffAndBudget = {
    ...DEMO_DATASET.dropoffAndBudget,
    ...(rawDrop && typeof rawDrop.box1Label === 'string' ? { box1Label: rawDrop.box1Label } : {}),
    ...(rawDrop && typeof rawDrop.box2Label === 'string' ? { box2Label: rawDrop.box2Label } : {}),
    ...(rawDrop && typeof rawDrop.box1Status === 'string' ? { box1Status: rawDrop.box1Status } : {}),
    ...(rawDrop && typeof rawDrop.box2Status === 'string' ? { box2Status: rawDrop.box2Status } : {}),
    ...(rawDrop && typeof rawDrop.budgetTotal === 'number' ? { budgetTotal: rawDrop.budgetTotal } : {}),
    dropoffMedications: dropoffMeds,
  };

  return {
    patients,
    assessments,
    homeVisits,
    telepharmacy,
    dropoffAndBudget,
  };
}

export function getMastRiskLevel(score: number): 'ผ่านเกณฑ์' | 'ปานกลาง' | 'กลุ่มเสี่ยง' {
  if (score <= 6) return 'ผ่านเกณฑ์';
  if (score <= 15) return 'ปานกลาง';
  return 'กลุ่มเสี่ยง';
}

export function enrichPatients(dataset: DashboardDataset): EnrichedPatient[] {
  const assessmentMap = new Map(dataset.assessments.map((a) => [a.patientId, a]));
  const visitMap = new Map(dataset.homeVisits.map((h) => [h.patientId, h]));

  return dataset.patients.map((p, idx) => {
    const assessment =
      assessmentMap.get(p.id) ||
      dataset.assessments[idx] || {
        patientId: p.id,
        mastItemsBefore: [0, 0, 0, 0, 0, 0, 0, 0],
        mastItemsAfter: [0, 0, 0, 0, 0, 0, 0, 0],
        mastBefore: 10,
        mastAfter: 4,
        knowledgeBefore: 6,
        knowledgeAfter: 9,
      };
    const homeVisit =
      visitMap.get(p.id) ||
      dataset.homeVisits[idx] || {
        patientId: p.id,
        leftoverTabletsBefore: 0,
        leftoverTabletsAfter: 0,
        expiredTabletsBefore: 0,
        expiredTabletsAfter: 0,
        leftoverItemsBefore: 0,
        leftoverItemsAfter: 0,
        expiredItemsBefore: 0,
        expiredItemsAfter: 0,
        problems: [],
        leftoverCauses: [],
        medications: [],
      };

    const mastReductionPct =
      assessment.mastBefore > 0
        ? Math.round(((assessment.mastBefore - assessment.mastAfter) / assessment.mastBefore) * 100)
        : 0;
    const mastPassed = assessment.mastAfter <= 6 || mastReductionPct >= 20;
    const knowledgePassed = assessment.knowledgeAfter >= 8;
    const totalBefore = homeVisit.leftoverItemsBefore + homeVisit.expiredItemsBefore;
    const totalAfter = homeVisit.leftoverItemsAfter + homeVisit.expiredItemsAfter;
    const leftoverReduced = totalAfter < totalBefore;

    return {
      ...p,
      assessment,
      homeVisit,
      mastPassed,
      mastReductionPct,
      knowledgePassed,
      leftoverReduced,
      riskBefore: getMastRiskLevel(assessment.mastBefore),
      riskAfter: getMastRiskLevel(assessment.mastAfter),
    };
  });
}

export function filterEnrichedPatients(
  patients: EnrichedPatient[],
  filters: FilterState
): EnrichedPatient[] {
  return patients.filter((p) => {
    if (filters.ageGroups.length > 0 && !filters.ageGroups.includes(p.ageGroup)) {
      return false;
    }
    if (
      filters.diseases.length > 0 &&
      !filters.diseases.some((d) => p.diseases.includes(d))
    ) {
      return false;
    }
    if (filters.careTypes.length > 0 && !filters.careTypes.includes(p.careType)) {
      return false;
    }
    if (filters.channels.length > 0 && !filters.channels.includes(p.channel)) {
      return false;
    }
    if (filters.problemFilter && !p.homeVisit.problems.includes(filters.problemFilter)) {
      return false;
    }
    if (filters.causeFilter && !p.homeVisit.leftoverCauses.includes(filters.causeFilter)) {
      return false;
    }
    return true;
  });
}

export function summarizeMedicationUnits(items: MedicationItem[]): {
  totalItems: number;
  totalUnits: number;
  byUnit: Record<MedicationUnit, number>;
  goodItems: number;
  goodUnits: number;
  expiredItems: number;
  expiredUnits: number;
} {
  const byUnit: Record<MedicationUnit, number> = { เม็ด: 0, แผง: 0, ขวด: 0 };
  let totalUnits = 0;
  let goodItems = 0;
  let goodUnits = 0;
  let expiredItems = 0;
  let expiredUnits = 0;

  for (const item of items) {
    byUnit[item.unit] = (byUnit[item.unit] || 0) + item.quantity;
    totalUnits += item.quantity;
    if (item.category === 'ยาเหลือใช้สภาพดี') {
      goodItems += 1;
      goodUnits += item.quantity;
    } else {
      expiredItems += 1;
      expiredUnits += item.quantity;
    }
  }

  return {
    totalItems: items.length,
    totalUnits,
    byUnit,
    goodItems,
    goodUnits,
    expiredItems,
    expiredUnits,
  };
}

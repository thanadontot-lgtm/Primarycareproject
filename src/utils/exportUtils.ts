import { EnrichedPatient } from '../types/dashboard';

export function exportPatientsToCsv(patients: EnrichedPatient[], filename = 'ban-thung-suk-patients.csv'): void {
  const headers = [
    'รหัสผู้ป่วย (PDPA)',
    'ช่วงอายุ (ปี)',
    'โรคประจำตัว',
    'ลักษณะการดูแล',
    'ช่องทางติดตาม',
    'MAST ก่อนโครงการ',
    'MAST หลังโครงการ',
    'MAST ลดลง (%)',
    'สถานะเกณฑ์ MAST',
    'ความรู้ก่อนโครงการ',
    'ความรู้หลังโครงการ',
    'ยาตกค้างก่อน (รายการ)',
    'ยาตกค้างหลัง (รายการ)',
    'ปัญหาการใช้ยาที่พบ',
    'สาเหตุที่มียาเหลือใช้',
    'สถานะลดยาตกค้าง',
  ];

  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = patients.map((p) => [
    p.id,
    p.ageGroup,
    p.diseases.join(' / '),
    p.careType,
    p.channel,
    p.assessment.mastBefore,
    p.assessment.mastAfter,
    `${p.mastReductionPct}%`,
    p.mastPassed ? 'ผ่านเกณฑ์' : 'ติดตามใกล้ชิด',
    p.assessment.knowledgeBefore,
    p.assessment.knowledgeAfter,
    p.homeVisit.leftoverItemsBefore + p.homeVisit.expiredItemsBefore,
    p.homeVisit.leftoverItemsAfter + p.homeVisit.expiredItemsAfter,
    p.homeVisit.problems.join(' / '),
    p.homeVisit.leftoverCauses.join(' / '),
    p.leftoverReduced ? 'ลดลง' : 'คงที่',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Compresses an uploaded image file to a reasonably sized JPEG/PNG DataURL so it fits cleanly in localStorage.
 */
export function compressImageFile(file: File, maxDimension = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์รูปภาพไม่ถูกต้อง'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        resolve(canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', isPng ? undefined : 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

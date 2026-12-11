// Readiness copy shared by the showcase home page and the service page.
// One source so both pages always say the same thing about the vertical's status.

export type AgencyStatus = 'incubating' | 'target' | 'locked';

export type ReadinessCopy = Readonly<{ label: string; note: string }>;

export const statusCopy: Readonly<Record<AgencyStatus, ReadinessCopy>> = {
  incubating: {
    label: 'กำลังทดลองตลาด',
    note: 'กำลังทดลองว่าใครต้องการบริการนี้ ข้อเสนอแบบไหนเหมาะ และคุ้มที่จะทำไหม ก่อนเปิดรับงาน',
  },
  target: {
    label: 'กำลังเตรียมเปิดให้บริการ',
    note: 'หน้านี้ให้อ่านแนวคิดบริการได้ แต่ยังไม่รับงานจนกว่าจะมีผู้รับผิดชอบงานและตัวอย่างผลงานจริง',
  },
  locked: {
    label: 'future capability',
    note: 'เป็นงานที่วางแผนไว้ในอนาคต ใช้ศึกษาและหาพันธมิตร ยังไม่รับข้อมูลและยังไม่รับประกันบริการ',
  },
};

export function readinessCopy(status: AgencyStatus): ReadinessCopy {
  return statusCopy[status];
}

// Who does the work, in one place: /about shows all of it, the home page a short part.
export const makerIntro = 'Kinetik ทำงานโดยบุ๊ค (Book Chaowalit) นักพัฒนาซอฟต์แวร์ในกรุงเทพฯ คุณคุยกับคนที่ลงมือทำเองตั้งแต่วันแรกจนส่งมอบ ไม่มีคนกลาง';

// The owner's own site. Linked once, at the end of the home page; no other page links it.
export const MAKER_SITE_URL = 'https://bookchaowalit.com/';

const alone = 'ทำงานคนเดียว ใช้ AI ช่วยเขียนและตรวจโค้ด ทุกงานทดสอบกับงานจริงก่อนส่งมอบ';
const quote = 'ก่อนเริ่มงานมีใบเสนอราคาที่ระบุขอบเขต ราคาสุดท้าย และวันส่ง เป็นลายลักษณ์อักษร';
const demo = 'อยากเห็นของจริงก่อนตัดสินใจ: แชตบอท จองคิว และสรุปยอดขาย มีเดโมให้ลองได้เลย บางงานทำตัวอย่างเล็กให้ดูก่อนตกลงได้ คุยกันในวันนัด';
const paperwork = 'รับงานในนามบุคคลธรรมดา ยังไม่ได้จดทะเบียนบริษัท ออกใบเสร็จรับเงินได้ ลูกค้าที่เป็นนิติบุคคลหักภาษี ณ ที่จ่ายได้ตามปกติ';

export const makerWays = [alone, quote, demo, paperwork] as const;
export const makerWaysShort = [alone, quote, paperwork] as const;

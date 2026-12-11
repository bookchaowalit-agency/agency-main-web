# ขั้นตอนรายบทบาทของ Kinetik และ Agency Hub

ให้เจ้าของแยกอนุมัติฉบับหน้าเดโม งานออกแสดง การตั้งค่า indexing และการเพิ่มช่องรับ inquiry ขั้นสุดท้ายอ้าง Product Brief และมติของหน้าที่จะส่ง

ซอร์สที่ใช้ตรวจ `43e15f2a8b46` วันที่ 2 ธันวาคม 2026

| รายการ | วิธีใช้ในการทบทวน |
|---|---|
| หน่วยที่จะตรวจ | หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision |
| ใช้ input จาก | typed content, route inventory, approved pSEO paths และ local page tests |
| วิธีตรวจ | ตรวจข้อความ ลิงก์ ตัวอย่างสังเคราะห์ และขอบเขต noindex โดยแยก offer จาก delivery evidence |
| ส่งกลับเมื่อ | claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing |
| เกณฑ์ที่ต้องขอมติ | ให้เจ้าของทวน Wave 1 และ scope ของข้อเสนอแยกจากการอนุมัติ indexing หรือรับ lead |
| ขอบเขตข้อมูล | ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต |

ขั้นในตารางระบุบทบาทที่รับงานตามขอบเขต เจ้าของโครงการต้องยืนยันผู้รับและผู้ตรวจจริง หากผลถูกจำกัดด้วย fixture, ข้อมูลไม่ครบ หรือ gate ของ environment ยังเปิด ให้บันทึกข้อจำกัดและส่งกลับผู้รับผิดชอบพร้อม revision

อ้างอิง [README.md](../../README.md), [PRODUCT.md](../../PRODUCT.md), [01-business-process.md](../../docs/diagrams/01-business-process.md), [generate-showcase-sites.mjs](../../scripts/generate-showcase-sites.mjs), [site-links.test.tsx](../../tests/site-links.test.tsx)

ไฟล์นี้เป็นร่างใน working tree ใช้คู่กับ Product Brief และผลตรวจที่ผูกกับ commit อ้างอิง การรับมอบหรือเผยแพร่ใช้ขั้นอนุมัติของ repo เจ้าของ

<a id="engineering-design"></a>

## ออกแบบขั้นตอนและเกณฑ์รับงาน

เริ่มเมื่อ มี fixture ข้อจำกัด และ acceptance question

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:engineering:design@backend-engineer` | ระบุ contract, validation และ failure class ที่รองรับ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision แล้วเก็บ expected output ใน test plan | API/schema decision และ error contract |
| `book-dev:engineering:design@business-analyst` | เขียน trace จาก typed content, route inventory, approved pSEO paths และ local page tests ไปยังผลรับมอบ ผูกตัวอย่างผ่าน ปฏิเสธ และไม่ทราบกับ fixture | process map, traceability matrix และ acceptance criteria |
| `book-dev:engineering:design@devops-sre-platform` | ระบุ lockfile หรือ toolchain ที่ใช้ทวน revision และวิธีเลือก artifact รุ่นก่อนเมื่อพบ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing | delivery/recovery design และ environment contract |
| `book-dev:engineering:design@frontend-engineer` | ระบุหน้าที่แสดงผลและข้อผิดพลาดของ หน้า Kinetik และ showcase ที่สร้างจาก typed content ทำตัวอย่างการส่งต่อด้วย fixture เมื่อผู้รับงานเป็นเจ้าของ consumer | component/state contract และ UI integration notes |
| `book-dev:engineering:design@product-manager` | กำหนด scope ที่ขอรับสำหรับ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision และใช้กรณี claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing เป็นคำถามที่เจ้าของต้องตัดสิน | prioritised scope และ acceptance criteria |
| `book-dev:engineering:design@qa-test-engineer` | ออกแบบเคสเจาะกฎของโครงการ ตรวจข้อความ ลิงก์ ตัวอย่างสังเคราะห์ และขอบเขต noindex โดยแยก offer จาก delivery evidence และชี้วิธีตรวจซ้ำใน `tests/site-links.test.tsx` | test plan, fixture contract และ coverage matrix |
| `book-dev:engineering:design@security-privacy-engineer` | ระบุ access และข้อมูลที่ต้องกรองก่อนนำผลมาเทียบตามขอบเขต ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต | security/privacy decision และ control plan |
| `book-dev:engineering:design@solution-architect` | กำหนด interface ระหว่าง `PRODUCT.md` กับผลลัพธ์ พร้อมจุดที่ต้องบันทึก revision และ compatibility | architecture decision record และ interface contract |
| `book-dev:engineering:design@technical-writer` | วางทางเข้าจาก README ไปยังวิธีทำ หลักฐาน และข้อยกเว้นของ หน้า Kinetik และ showcase ที่สร้างจาก typed content ที่คนรับช่วงต้องทราบ | document map และ template selection |
| `book-dev:engineering:design@ux-ui-designer` | ทำ wireflow ของ หน้า Kinetik และ showcase ที่สร้างจาก typed content แบบที่คนรับงานอ่านสถานะปกติ และสถานะ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ได้ชัด | wireflow, UI states และ accessibility acceptance |

<a id="analytics-collect"></a>

## เก็บผลที่ย้อนตรวจได้

เริ่มเมื่อ มี fixture ที่ใช้ได้ ผลรอบ และ revision ที่จับคู่กัน

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:analytics:collect@business-analyst` | จับคู่ input, expected result และผลผิดพลาดของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision กับหลักฐานที่ใช้ได้ | source-to-requirement mapping |
| `book-dev:analytics:collect@data-analyst-bi` | รวบรวม จำนวน route ที่ตรวจครบกับข้อความที่มี evidence และผู้อนุมัติ โดยแยก skipped, unknown, not comparable และรายการที่ทวนแล้ว | coverage note และ source snapshot reference |
| `book-dev:analytics:collect@data-engineer` | ตรึง typed content, route inventory, approved pSEO paths และ local page tests กับ source revision ต่อรอบ เก็บตัวระบุรอบและขั้นคำนวณให้ผู้ตรวจทำซ้ำได้ | versioned snapshot และ manifest |
| `book-dev:analytics:collect@product-manager` | กำหนดว่าจะใช้ จำนวน route ที่ตรวจครบกับข้อความที่มี evidence และผู้อนุมัติ ตอบเรื่องใด แล้วจดขอบเขตรอบและผู้อนุมัติแหล่ง | product source acceptance note |
| `book-dev:analytics:collect@project-delivery-manager` | เก็บรายการที่เก็บได้จริงและที่ยังขาด พร้อมผู้รับงานและขอบเขตของรอบถัดไป | dependency/status record |
| `book-dev:analytics:collect@qa-test-engineer` | เทียบผลจาก `tests/site-links.test.tsx` กับกรณี claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ก่อนรับค่ามาใช้รวมในรายงาน | collection fixture check |
| `book-dev:analytics:collect@security-privacy-engineer` | ตรวจว่าตัวอย่างและ log ปฏิบัติตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ก่อนเก็บรวม | access/privacy disposition |

<a id="analytics-analyze"></a>

## วิเคราะห์ผลและข้อยกเว้น

เริ่มเมื่อ ตัวหารและความหมายของผลแยกไว้แล้ว

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:analytics:analyze@business-analyst` | ไล่ข้อผิดพลาด claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing กลับไปหา requirement และจำแนกเป็นข้อขาดของ input, implementation หรือหลักฐาน | assumption/interpretation note |
| `book-dev:analytics:analyze@data-analyst-bi` | เทียบกลุ่มที่มีตัวหารและเงื่อนไขตรงกัน แยกค่า unknown และผลที่ยังทวนซ้ำไม่ได้ | reproducible analysis artifact |
| `book-dev:analytics:analyze@data-engineer` | เทียบ typed content, route inventory, approved pSEO paths และ local page tests ระหว่าง revisions เพื่อหาเหตุว่าความต่างมาจาก source, transform, environment หรือการเลือก sample | dataset/query lineage pack |
| `book-dev:analytics:analyze@product-manager` | ใช้ จำนวน route ที่ตรวจครบกับข้อความที่มี evidence และผู้อนุมัติ ทบทวนว่าหลักฐานสนับสนุนการตัดสินใจในขอบเขต หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision เพียงใด | decision-focused insight |
| `book-dev:analytics:analyze@project-delivery-manager` | ส่งผลที่ทวนได้พร้อมผลกระทบ หลักฐานและผู้ตัดสินเพื่ออัปเดต backlog | analysis review agenda |
| `book-dev:analytics:analyze@qa-test-engineer` | ทำซ้ำกรณี claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing จาก `tests/site-links.test.tsx` และแยกสิ่งที่ต้องทบทวนด้วย test เพิ่ม | reproduction check result |
| `book-dev:analytics:analyze@security-privacy-engineer` | ตรวจขอบเขตผู้รับรายงานและระบุข้อจำกัดถ้าผลแยกกลุ่มสืบกลับถึงข้อมูลภายใน | disclosure/redaction note |

<a id="analytics-decide"></a>

## ลงมติจากหลักฐาน

เริ่มเมื่อ มีตัวเลือก ผลที่ทวนซ้ำได้ และผู้มีอำนาจตัดสิน

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:analytics:decide@business-analyst` | บันทึกทางเลือกและหลักฐาน วิธีตีความ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing และข้อยกเว้นที่ยังต้องยอมรับ | decision rationale และ follow-up criteria |
| `book-dev:analytics:decide@data-analyst-bi` | แนบตัวหาร ช่วงเวลา และรายการที่ยังขาดของ จำนวน route ที่ตรวจครบกับข้อความที่มี evidence และผู้อนุมัติ ให้ owner ตรวจความน่าเชื่อถือก่อนตัดสิน | insight pack และ measurement follow-up |
| `book-dev:analytics:decide@data-engineer` | ตรึง typed content, route inventory, approved pSEO paths และ local page tests และ revision ที่ใช้ตัดสิน ระบุวิธี rerun หรือเปรียบเทียบผลในสัญญารุ่นถัดไป | measurement handoff contract |
| `book-dev:analytics:decide@product-manager` | พิจารณาผล จำนวน route ที่ตรวจครบกับข้อความที่มี evidence และผู้อนุมัติ และเลือกเดินต่อ จำกัดขอบเขต หรือพักงานตามเกณฑ์นี้ ให้เจ้าของทวน Wave 1 และ scope ของข้อเสนอแยกจากการอนุมัติ indexing หรือรับ lead | owned product decision record |
| `book-dev:analytics:decide@project-delivery-manager` | บันทึกมติ ผู้รับช่วง และวันที่ติดตาม กำหนดผลที่ต้องใช้ก่อนย้ายงานหรือปิด gate | decision handoff และ follow-up plan |
| `book-dev:analytics:decide@qa-test-engineer` | แยกผล fixture ใน `tests/site-links.test.tsx` จากหลักฐาน target แล้วกำหนดข้อที่ต้องตรวจซ้ำถ้ารับการเปลี่ยน | outcome verification checklist |
| `book-dev:analytics:decide@security-privacy-engineer` | ตรวจว่า decision ใช้หลักฐานตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต และมีคนรับผิดชอบขอบเขตหากเปิดขั้นต่อไป | residual risk handoff |

<a id="knowledge-classify"></a>

## จำแนกเอกสารและสิทธิ์เข้าถึง

เริ่มเมื่อ รู้เจ้าของและระดับของ artifact

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:knowledge:classify@business-analyst` | จำแนก typed content, route inventory, approved pSEO paths และ local page tests เป็นข้อกำหนด ผลการตรวจ มติ และข้อยกเว้นจากกรณี claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing | process-linked metadata |
| `book-dev:knowledge:classify@knowledge-manager` | ลง data owner, revision, audience และสถานะทวน ให้ค้นกลับไปที่ `PRODUCT.md` ได้ | searchable classified record |
| `book-dev:knowledge:classify@product-manager` | ติดป้ายหลักฐาน หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ว่าเป็น fixture, draft, accepted หรือรอ owner และจดขอบเขตที่จะใช้ | audience metadata |
| `book-dev:knowledge:classify@qa-test-engineer` | สุ่มทวนลิงก์ไป `tests/site-links.test.tsx` และ revision ที่กำกับไว้ ส่งกลับหลักฐานที่ขาด provenance | metadata validation result |
| `book-dev:knowledge:classify@security-privacy-engineer` | จำแนกข้อมูลตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต และทบทวนว่า evidence ฉบับใดเปิดให้ผู้รับได้ | security metadata record |
| `book-dev:knowledge:classify@technical-writer` | จัดทางเข้าเอกสารตามผู้อ่าน หน้า Kinetik และ showcase ที่สร้างจาก typed content และชี้ว่าเอกสารใดเป็นคู่มือ ผลตรวจหรือคำตัดสิน | controlled document metadata |

<a id="knowledge-synthesize"></a>

## สรุปเพื่อส่งต่อ

เริ่มเมื่อ มีข้อกำหนด ผลตรวจ และข้อที่ยังเปิด

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:knowledge:synthesize@business-analyst` | แปลงกรณี claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing เป็นข้อจำกัดที่ชัดเจนพร้อมเกณฑ์ที่ต้องพิสูจน์และบทบาทผู้ตรวจ | traceable process explanation |
| `book-dev:knowledge:synthesize@knowledge-manager` | รักษาดัชนีจากข้อกำหนดไป `PRODUCT.md`, fixture และ Gap ID เพื่อย้อนตรวจที่มาของผลสรุป | source map และ synthesis draft |
| `book-dev:knowledge:synthesize@product-manager` | สรุปว่าผล หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision รองรับอะไรและมติไหนยังเปิด โดยโยงกับวัตถุประสงค์ของโครงการ | decision-ready synthesis |
| `book-dev:knowledge:synthesize@qa-test-engineer` | ทำตามตัวอย่างจาก `tests/site-links.test.tsx` แล้วทวนว่าคำอธิบายยังตรงกับ revision ของเครื่องมือ | claim review result |
| `book-dev:knowledge:synthesize@security-privacy-engineer` | ทวนสรุปประกอบตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ก่อนจัดทำฉบับที่แชร์ได้ | redaction review note |
| `book-dev:knowledge:synthesize@technical-writer` | สรุปวิธีใช้ หน้า Kinetik และ showcase ที่สร้างจาก typed content เป็นตัวอย่างที่ทำซ้ำได้พร้อมจุดเริ่ม ผลคาดหวัง และทางเมื่อผิด | reviewable draft |

<a id="knowledge-review"></a>

## ทบทวนเมื่อ input หรือ revision เปลี่ยน

เริ่มเมื่อ มีรุ่นใหม่หรือผลตรวจต่างจากรอบก่อน

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:knowledge:review@business-analyst` | ย้อนคำกล่าวอ้างไปยัง typed content, route inventory, approved pSEO paths และ local page tests และบันทึก drift ของ requirement หรือเงื่อนไขที่เปลี่ยน | freshness/impact review |
| `book-dev:knowledge:review@knowledge-manager` | ตรวจ owner, audience และ revision ของผลที่อ้าง ระงับการใช้หลักฐานหมดอายุจนกว่าจะทวนใหม่ | freshness review record |
| `book-dev:knowledge:review@product-manager` | ทวน scope ของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision กับรายการค้างใน Gap table แล้วให้เจ้าของเลือกสิ่งที่ต้องปรับ | knowledge outcome review |
| `book-dev:knowledge:review@qa-test-engineer` | รัน fixture ตัวแทนใน `tests/site-links.test.tsx` และผูกผลล่าสุดกับ revision และข้อที่ยังต้องรอรับมอบ | repeat-use acceptance result |
| `book-dev:knowledge:review@security-privacy-engineer` | ตรวจขอบเขตผู้รับ การคงข้อมูล และหลักฐานตอนนำออกตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต | permission/freshness risk review |
| `book-dev:knowledge:review@technical-writer` | ทวนคู่มือ หน้า Kinetik และ showcase ที่สร้างจาก typed content กับ `PRODUCT.md` และ `tests/site-links.test.tsx` เมื่อเส้นทางหรือรูป artifact เปลี่ยน | freshness and usability result |

## ผู้รับช่วงและหลักฐานปิดงาน

ส่งผลตรวจและข้อยกเว้นให้คนที่ตัดสินได้ เก็บ revision, run/fixture, ผู้ตรวจและคำตัดสินใน repo เจ้าของ ถ้าขั้นอยู่นอก scope ให้บันทึกเหตุผลและ trigger ที่จะเปิดใหม่ เมื่อผลยังไม่ครบให้คงขั้นไว้เปิด

## เกณฑ์ตรวจ รับมอบ และส่งต่อของ Kinetik และ Agency Hub

ใช้เมื่อออกแบบ change, ตรวจ candidate หรือเตรียมส่งผลให้ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ ซอร์สที่ใช้ตรวจ `43e15f2a8b46` วันที่ 2 ธันวาคม 2026

| รายการ | ใช้เป็นเกณฑ์ของโปรเจกต์ |
|---|---|
| หน่วยตรวจ | หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision |
| หลักฐานตั้งต้น | typed content, route inventory, approved pSEO paths และ local page tests |
| หลักฐาน QA ที่ต้องเตรียม | ทวนหน้าที่จะส่งแบบ static จาก scope ที่เจ้าของยอมรับ ตรวจ href, noindex, evidence และข้อความราคา |
| เหตุให้พักการรับ | claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing |
| วิธีเตรียมถอยกลับ | คง artifact ที่ผ่านทบทวนล่าสุดไว้ และขอคำตัดสินแยกสำหรับการตั้งค่า indexing และการเพิ่มช่องรับ inquiry |
| ผู้รับมติ | เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ |

ผลในเครื่องอ้างกับ `43e15f2a8b46` ผลทดสอบอ้างกับ commit ที่บันทึกไว้ ส่วนขั้นรับรุ่นของ working tree ให้ตรวจใหม่ตาม revision ที่เจ้าของยอมรับ ไฟล์นี้อยู่ในร่างตามกติกา commit ของ repo

แนบ revision, ขอบเขตที่ตรวจได้, ผลที่เห็น, ข้อจำกัด, ผู้ตรวจ และคำตัดสินกับ artifact ใน repo เจ้าของ ถ้าชุดตรวจหรือ approval ของ target ยังไม่ถึงเกณฑ์ ให้บันทึกผลที่มีและเลือก hold

อ้างอิง [01-business-process.md](../../docs/diagrams/01-business-process.md) · [PRODUCT.md](../../PRODUCT.md) · [generate-showcase-sites.mjs](../../scripts/generate-showcase-sites.mjs) · [site-links.test.tsx](../../tests/site-links.test.tsx)

<a id="engineering-verify"></a>

### ตรวจผลกับซอร์สและเกณฑ์รับงาน

เริ่มเมื่อ มี candidate, test fixture และ expected outcome ที่จับคู่ได้

| ขั้นและบทบาท | วิธีทำใน repo นี้ | ผลที่ผู้ตรวจต้องได้รับ |
|---|---|---|
| `book-dev:engineering:verify@product-manager` | เทียบ expected outcome กับผลที่ตรวจจริงของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ส่งรายการ accept, exception หรือ hold ให้ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ พร้อมเหตุผล | product acceptance record |
| `book-dev:engineering:verify@business-analyst` | ทวน trace และ test case ของ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing แล้วเก็บผล observed คู่กับเกณฑ์ที่ผู้ใช้หรือเจ้าของยืนยัน | acceptance matrix พร้อมผลตรวจ |
| `book-dev:engineering:verify@ux-ui-designer` | ทำ walkthrough ของ หน้า Kinetik และ showcase ที่สร้างจาก typed content ด้วยข้อมูลปกติและเคสผิด แล้วส่ง defect ที่ทำให้คนอ่านผลสับสน | UI review result และ defect list |
| `book-dev:engineering:verify@solution-architect` | ทวน contract และ failure behavior ของ `PRODUCT.md` กับข้อจำกัดในเอกสาร ติดป้าย dependency ที่ยังต้องมีผลใน target | contract/non-functional verification result |
| `book-dev:engineering:verify@frontend-engineer` | เก็บผลตรวจ output, state, source link และ defect disposition ของ surface ที่มี ระบุเงื่อนไขตรวจกับ UI ของ consumer หากเป็น API-only | frontend verification report และ defect disposition |
| `book-dev:engineering:verify@backend-engineer` | ตรวจผลรับ ปฏิเสธ และการทำซ้ำของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision แล้วส่ง expected/observed กับ recovery evidence ที่มี | API verification report พร้อม actual response/result |
| `book-dev:engineering:verify@qa-test-engineer` | ใช้ `tests/site-links.test.tsx` และเกณฑ์ของโครงการ ทวนหน้าที่จะส่งแบบ static จาก scope ที่เจ้าของยอมรับ ตรวจ href, noindex, evidence และข้อความราคา บันทึก pass, skip, fail และสิ่งที่ต้องทวนเพิ่มก่อน acceptance | test run report, defect list และ acceptance recommendation |
| `book-dev:engineering:verify@security-privacy-engineer` | ทวนสิทธิ์และผลปฏิเสธใน fixture พร้อมบันทึก residual risk และเกณฑ์ต่อข้อมูล ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต | security/privacy test result และ residual risk |
| `book-dev:engineering:verify@devops-sre-platform` | เก็บ build, readiness และผล local ที่ผูกกับ revision แยกงาน recovery และ smoke ที่ต้องรอ environment | build/health/recovery run report |
| `book-dev:engineering:verify@technical-writer` | ให้ผู้ตรวจทำตามคำอธิบายของ หน้า Kinetik และ showcase ที่สร้างจาก typed content จาก revision เดียวกัน แล้วอัปเดตขั้นที่ผลจริงหรือ error ต่างจากคู่มือ | documentation verification result |

<a id="engineering-release-readiness"></a>

### ทบทวนก่อนรับรุ่น

เริ่มเมื่อ มี revision ที่จะรับ ผลตรวจตาม scope และผู้ที่มีอำนาจตัดสิน

| ขั้นและบทบาท | วิธีทำใน repo นี้ | ผลที่ผู้ตรวจต้องได้รับ |
|---|---|---|
| `book-dev:engineering:release-readiness@product-manager` | ขอคำตัดสินจาก เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ ตามเงื่อนไขของโครงการ ให้เจ้าของทวน Wave 1 และ scope ของข้อเสนอแยกจากการอนุมัติ indexing หรือรับ lead บันทึกทางเลือก hold และผู้รับผลก่อนเปิดขอบเขตใหม่ | go/no-go decision และ outcome owner handoff |
| `book-dev:engineering:release-readiness@business-analyst` | จัดรายการข้อกำหนดกับผลรับมอบของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision พร้อม unresolved decision จาก claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing และบุคคลที่ต้องรับ | requirements handoff และ unresolved decision list |
| `book-dev:engineering:release-readiness@ux-ui-designer` | ทวนขั้นก่อนและหลังใช้ หน้า Kinetik และ showcase ที่สร้างจาก typed content กับ reviewer จาก candidate เดียวกัน เก็บ known limitation ที่ผู้รับรุ่นต้องเห็น | approved design handoff และ known design limitations |
| `book-dev:engineering:release-readiness@solution-architect` | ผูก revision ของ `PRODUCT.md` กับ dependency และข้อมูลรับรองการทำงานของ consumer จดสิ่งที่ต้องมีเพิ่มก่อนให้ Go | architecture readiness decision และ dependency handoff |
| `book-dev:engineering:release-readiness@frontend-engineer` | ทวน build และหน้าหรือ output ที่เปิดให้ผู้รับเห็นใน หน้า Kinetik และ showcase ที่สร้างจาก typed content ส่ง artifact, fixture และจุดที่ต้องทดสอบบน preview | frontend build evidence และ handoff notes |
| `book-dev:engineering:release-readiness@backend-engineer` | ตรวจ behavior ของ candidate ตาม ตรวจข้อความ ลิงก์ ตัวอย่างสังเคราะห์ และขอบเขต noindex โดยแยก offer จาก delivery evidence เก็บสถานะก่อนเปลี่ยนและขั้นยืนยันข้อมูลหรือ contract หลัง recovery | backend release checklist และ recovery evidence |
| `book-dev:engineering:release-readiness@qa-test-engineer` | รวบรวมข้อเท็จจริงจาก `tests/site-links.test.tsx` และรายการที่ต้องทวนก่อนปล่อยรุ่น ทวนหน้าที่จะส่งแบบ static จาก scope ที่เจ้าของยอมรับ ตรวจ href, noindex, evidence และข้อความราคา ออกคำแนะนำรับหรือ hold ตามขอบเขต | QA sign-off หรือ explicit hold recommendation |
| `book-dev:engineering:release-readiness@security-privacy-engineer` | ตรวจการเผยแพร่และสิทธิ์ โดยยึด ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ส่งผล review หรือเหตุ hold ไปยังผู้อนุมัติ | security approval หรือ documented hold |
| `book-dev:engineering:release-readiness@devops-sre-platform` | เก็บ release candidate และ monitoring/checklist เสนอวิธีคืนสภาพให้เจ้าของรับ คง artifact ที่ผ่านทบทวนล่าสุดไว้ และขอคำตัดสินแยกสำหรับการตั้งค่า indexing และการเพิ่มช่องรับ inquiry | release checklist, monitoring handoff และ rollback rehearsal result |
| `book-dev:engineering:release-readiness@technical-writer` | จัด release notes, ข้อจำกัดและทางส่งต่อของ หน้า Kinetik และ showcase ที่สร้างจาก typed content พร้อม revision, evidence และผู้ถือมติ | release notes และ handoff documentation pack |

<a id="analytics-validate"></a>

### ตรวจความน่าเชื่อถือของผล

เริ่มเมื่อ มีตัวหาร วิธีเก็บ และข้อที่ไม่ควรรวมเป็นผลผ่าน

| ขั้นและบทบาท | วิธีทำใน repo นี้ | ผลที่ผู้ตรวจต้องได้รับ |
|---|---|---|
| `book-dev:analytics:validate@product-manager` | ทวนว่า จำนวน route ที่ตรวจครบกับข้อความที่มี evidence และผู้อนุมัติ ใช้ตัดสินประเด็นของโครงการได้ จดผลกระทบและสิ่งที่ยังไม่รู้ก่อนให้เจ้าของรับผล | product impact ของ anomaly |
| `book-dev:analytics:validate@business-analyst` | เทียบความหมายของ input/output กับ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ระบุว่าข้อแตกต่าง claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing เป็นผลจริงหรือข้อจำกัดของหลักฐาน | business validation disposition |
| `book-dev:analytics:validate@data-analyst-bi` | ตรวจ denominator, ช่วงเวลา และกลุ่ม pass/fail/skip ให้สอดคล้องกับ metric และเก็บ quality report แยกกลุ่มเทียบไม่ได้ | data quality report |
| `book-dev:analytics:validate@data-engineer` | ตรวจที่มาของ typed content, route inventory, approved pSEO paths และ local page tests และ revision ให้ผู้ตรวจทำซ้ำได้ จากนั้นทวนกรณีเทียบกับ `PRODUCT.md` | data quality control report |
| `book-dev:analytics:validate@qa-test-engineer` | เลือกรอบตัวแทนและทำซ้ำกรณีผิดที่ `tests/site-links.test.tsx` แนบ expected, observed และข้อยกเว้น | validation test report |
| `book-dev:analytics:validate@security-privacy-engineer` | ทวนหลักฐานตั้งแต่ขั้นรวบรวมจนส่งต่อว่าตรงขอบเขต ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ถ้าขาดสิทธิ์ให้พักผลไว้ | privacy validation result |
| `book-dev:analytics:validate@project-delivery-manager` | ผูก anomaly กับผู้รับเรื่อง วันทบทวน และเงื่อนไขปิดก่อนให้ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ นำผลไปตัดสิน | issue ownership log |

<a id="knowledge-publish"></a>

### ทบทวนเอกสารที่จะส่งต่อ

เริ่มเมื่อ มีผู้รับ revision ขอบเขตข้อมูล และเกณฑ์ขออนุมัติ

| ขั้นและบทบาท | วิธีทำใน repo นี้ | ผลที่ผู้ตรวจต้องได้รับ |
|---|---|---|
| `book-dev:knowledge:publish@product-manager` | ขอให้ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ รับขอบเขตผู้รับและแหล่งหลักฐานก่อนส่งคู่มือหรือผลงานที่เกี่ยวกับ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision | approved knowledge handoff |
| `book-dev:knowledge:publish@business-analyst` | แนบข้อกำหนดและข้อจำกัดของ หน้า Kinetik และ showcase ที่สร้างจาก typed content ให้ผู้รับรู้ว่าหลักฐานไหนใช้ได้และเมื่อไรต้องส่งกลับ | process handoff note |
| `book-dev:knowledge:publish@knowledge-manager` | ระบุ revision, artifact, audience, owner และ approval ของฉบับที่จะให้เข้าถึง | versioned approved artifact |
| `book-dev:knowledge:publish@technical-writer` | เตรียมคู่มือทำซ้ำและข้อผิดพลาดที่เกี่ยวกับ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ตัดลิงก์ที่ผู้รับเปิดไม่ได้ | published guide/runbook |
| `book-dev:knowledge:publish@security-privacy-engineer` | ตรวจสำเนาที่เสนอให้แชร์ตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต และคงขั้นไว้เปิดหากหาเจ้าของอนุมัติไม่ได้ | disclosure approval |
| `book-dev:knowledge:publish@qa-test-engineer` | ลองเปิดเอกสารและตรวจผลตัวอย่างจาก `tests/site-links.test.tsx` ในบริบทของผู้รับที่ได้รับอนุญาต | publication test report |

<a id="engineering-implement"></a>

## ลงมือแก้และส่งงานของ Kinetik และ Agency Hub

เริ่มเมื่อมี scope ที่เจ้าของรับและวิธีตรวจของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ขั้นนี้อยู่ในร่าง working tree ของ Agency Hub ตามนโยบาย commit ของ repo

หลักฐาน local ที่ใช้เทียบกับงานใหม่อ้างซอร์ส `43e15f2a8b46` สำหรับ revision ที่จะรับจริงให้บันทึกผลจาก fixture และ environment ที่มีอำนาจรับผลของรุ่นนั้น

อ้างอิง [PRODUCT.md](../../PRODUCT.md) · [01-business-process.md](../../docs/diagrams/01-business-process.md) · [generate-showcase-sites.mjs](../../scripts/generate-showcase-sites.mjs) · [site-links.test.tsx](../../tests/site-links.test.tsx)

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:engineering:implement@product-manager` | บันทึก scope ของ patch สำหรับ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision พร้อมสิ่งที่ยอมรับและเงื่อนไขพักตามเกณฑ์นี้ ให้เจ้าของทวน Wave 1 และ scope ของข้อเสนอแยกจากการอนุมัติ indexing หรือรับ lead ส่งเฉพาะขอบเขตที่ owner รับไปทำ | scope decision log และ accepted change list |
| `book-dev:engineering:implement@business-analyst` | ปรับ trace จาก typed content, route inventory, approved pSEO paths และ local page tests ไปถึงผลที่เปลี่ยน ระบุ acceptance เดิมและใหม่ รวมถึงเคส claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ที่ต้องทวน | clarification record และ updated traceability |
| `book-dev:engineering:implement@ux-ui-designer` | จัด input และตัวอย่างผลปกติ/ผิดของ หน้า Kinetik และ showcase ที่สร้างจาก typed content ที่ผู้พัฒนาทำตามได้ ถ้าเป็น CLI/API ให้ส่งตัวอย่าง output หรือ error ให้ผู้ดูแล consumer | implementation-ready design handoff |
| `book-dev:engineering:implement@solution-architect` | ทวน patch ที่ `PRODUCT.md` กับ dependency และ contract ที่ระบุ เก็บส่วนที่เข้ากันได้และข้อเสนอที่ต้องให้เจ้าของรับก่อนย้าย boundary | architecture conformance note |
| `book-dev:engineering:implement@frontend-engineer` | แก้ส่วนที่ผู้ใช้เห็นของ หน้า Kinetik และ showcase ที่สร้างจาก typed content ตามถ้อยคำและ state ที่รับแล้ว ทวนผล fixture ถ้า repo เป็น backend/library ให้ส่ง integration note ให้เจ้าของ UI ก่อนเปลี่ยน contract | tested frontend change พร้อม actual test result |
| `book-dev:engineering:implement@backend-engineer` | แก้ logic ของ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ที่ `PRODUCT.md` ภายใต้กฎของโครงการ ตรวจข้อความ ลิงก์ ตัวอย่างสังเคราะห์ และขอบเขต noindex โดยแยก offer จาก delivery evidence แล้วแนบผลจาก fixture สำหรับเคสเดิมและเคสเปลี่ยนกับ migration note เมื่อ schema เปลี่ยน | tested backend change และ migration note |
| `book-dev:engineering:implement@qa-test-engineer` | จับ acceptance กับ `tests/site-links.test.tsx` และเพิ่มหรือขยายเคสของ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing เมื่อผลที่มีอยู่ยังพิสูจน์ไม่ได้ เก็บ expected, observed, revision และ defect disposition | automated/manual test cases |
| `book-dev:engineering:implement@security-privacy-engineer` | ทวนสิทธิ์และผลของการเปลี่ยนแปลงตามขอบเขต ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ตรวจตัวอย่าง log/fixture ก่อนส่งต่อและเก็บเหตุผลของข้อยกเว้น | control implementation note |
| `book-dev:engineering:implement@devops-sre-platform` | บันทึกรูปแบบ build/test ที่ทำซ้ำได้จาก lockfile และ revision เก็บ candidate กับวิธีกลับก่อนหน้าเมื่อเจอ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing รับมติ target แยกก่อนใช้จริง | repeatable automation/config change |
| `book-dev:engineering:implement@technical-writer` | อัปเดตเส้นทางการใช้งานใน หน้า Kinetik และ showcase ที่สร้างจาก typed content ขั้นทดสอบและทางแก้เมื่อผิด แล้วเชื่อม source change, `tests/site-links.test.tsx`, และผู้รับช่วงในเอกสารของ revision เดียวกัน | updated guide/runbook พร้อม source links |

เมื่อส่ง patch ให้ระบุ scope, revision, ผลตรวจ, ข้อจำกัดและคนรับงาน รอคำตัดสินก่อนย้ายข้อมูลหรือเปลี่ยนขอบเขตที่ต้องอนุมัติ

## สำรวจ เก็บหลักฐาน และใช้ผลของ Kinetik และ Agency Hub

หน่วยงานในส่วนนี้คือ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ซอร์สที่ใช้อ้าง `43e15f2a8b46` และผล local ก่อนหน้าอ้าง `43e15f2a8b46` ตรวจแล้วว่าความเปลี่ยนแปลงระหว่าง revision เป็นเอกสาร ผู้รับผลคือ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่

เริ่มจาก typed content, route inventory, approved pSEO paths และ local page tests เมื่อพบ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ให้แยกเหตุ ผลที่ยืนยันได้ และผู้รับผิดชอบก่อนขยาย scope

อ้างอิง [PRODUCT.md](../../PRODUCT.md) · [01-business-process.md](../../docs/diagrams/01-business-process.md) · [generate-showcase-sites.mjs](../../scripts/generate-showcase-sites.mjs) · [site-links.test.tsx](../../tests/site-links.test.tsx)

<a id="role-metric-01"></a>

### ตัววัดสำหรับทบทวนหลักฐาน ROLE-METRIC-01

| รายการ | ขอบเขตที่ต้องยืนยันก่อนใช้ |
|---|---|
| ตัวนับ | หน้า Kinetik ที่ตรวจ CTA, noindex และคำอ้างครบสำหรับฉบับที่เลือก |
| ตัวหาร | หน้าใน candidate ที่เจ้าของกำหนดให้ทวน |
| แยกออกจากผลผ่าน | แยก draft, vertical คนละ revision และงานที่ไม่มีสิทธิ์ใช้ |
| ใช้ประกอบการตัดสิน | ให้เจ้าของเลือกปรับข้อความหรือพักการนำไปโชว์ |
| รอบที่ทวน | ต่อ revision, fixture set หรือ run scope ที่ประกาศและตรวจซ้ำได้ |
| ผู้รับหลักฐาน | เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ |

ตัววัดนี้เป็นข้อเสนอสำหรับทวน fixture และ artifact ให้รายงานจำนวนผ่านและจำนวนที่เลือกตรวจคู่กัน หากตัวหารเป็นศูนย์ให้บันทึกว่าไม่มีข้อมูลสำหรับคำนวณ ให้เก็บผลที่ยังไม่ทราบและผลอยู่นอก scope แยกจากผ่าน ก่อนใช้เป็น KPI ของระบบ เจ้าของต้องยืนยัน baseline, target, รอบเก็บ และสิทธิ์แหล่งข้อมูล

<a id="engineering-discover"></a>

### สำรวจโจทย์และขอบเขต

เริ่มเมื่อ ผู้ใช้หรือผู้ดูแลต้องตัดสินว่าจะแก้อะไรในขอบเขตโครงการ

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:engineering:discover@product-manager` | ถามผู้ใช้ว่าจะตัดสินอะไรจาก หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision และบันทึก outcome, scope และข้อที่จะพัก ให้ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ รับก่อนเริ่มเปลี่ยน | product problem brief และ outcome hypothesis |
| `book-dev:engineering:discover@business-analyst` | ลากทางเดินจาก typed content, route inventory, approved pSEO paths และ local page tests สู่ผลที่ผู้รับต้องใช้ แยกคำถามที่ต้องพิสูจน์จาก claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ไว้ใน discovery brief | discovery brief และ stakeholder requirement log |
| `book-dev:engineering:discover@ux-ui-designer` | ให้ผู้รับลองอ่าน หน้า Kinetik และ showcase ที่สร้างจาก typed content เมื่อมีข้อมูล ไม่มีข้อมูล หรือพบ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing จดงานที่ยังทำต่อไม่ได้และข้อมูลที่เขาต้องการ | user task map และ experience constraints |
| `book-dev:engineering:discover@solution-architect` | วางแผนที่ของ `PRODUCT.md`, dependency และผู้ถือข้อมูล แยก fixture local จากงานที่ต้องขอมติตามขอบเขต | context map และ boundary constraints |
| `book-dev:engineering:discover@frontend-engineer` | ทำบัญชีหน้าหรือ output ที่ checkout มี และบันทึก state/error ที่ผู้ใช้เห็น ถ้าส่วนแสดงผลอยู่ฝั่ง consumer ให้ระบุผู้รับ integration note | client surface inventory และ state questions |
| `book-dev:engineering:discover@backend-engineer` | ตรวจ input/output และ error classes ใน `PRODUCT.md` ระบุสัญญาที่กระทบ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision และผู้มีสิทธิ์รับการเปลี่ยน | service boundary และ data rule inventory |
| `book-dev:engineering:discover@qa-test-engineer` | เลือกเคสจาก `tests/site-links.test.tsx` เป็นฐาน และเพิ่มคำถามตรวจรับสำหรับ claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing ที่ยังไม่มีผลพิสูจน์ | risk-based acceptance question list |
| `book-dev:engineering:discover@security-privacy-engineer` | จำแนก input, fixture และ log ตามขอบเขต ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ระบุผู้รับผิดชอบที่ตัดสินการเปิดใช้ข้อมูล | data classification และ threat inventory |
| `book-dev:engineering:discover@devops-sre-platform` | จด toolchain, dependency, local artifact และขอบเขตการใช้ target ที่จำเป็นต่อการตรวจซ้ำ | runtime dependency map และ SLO questions |
| `book-dev:engineering:discover@technical-writer` | ระบุคนอ่านของ หน้า Kinetik และ showcase ที่สร้างจาก typed content และเอกสารที่ใช้ตรวจ หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ผูกคำถามที่ยังไม่ทราบกับคนรับเรื่อง | documentation audience/boundary brief |

<a id="analytics-define-metric"></a>

### กำหนดตัววัดที่ตรวจซ้ำได้

เริ่มเมื่อ ตกลงหน่วยตรวจ แหล่งข้อมูล และคำถามที่ owner จะใช้ตัววัดตอบ

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:analytics:define-metric@product-manager` | ระบุว่าผล [ROLE-METRIC-01](#role-metric-01) จะช่วยตัดสินเรื่องใดจาก หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision ให้ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ รับ scope และจดวันที่จะเริ่มเก็บ baseline | decision-ready metric brief |
| `book-dev:analytics:define-metric@business-analyst` | นิยามหนึ่งหน่วยที่จะนับ เกณฑ์ผ่าน และผลที่ยังไม่ทราบตามตาราง [ROLE-METRIC-01](#role-metric-01) พร้อมเหตุผลของข้อยกเว้น | metric requirement และ acceptance definition |
| `book-dev:analytics:define-metric@data-analyst-bi` | ทำแบบผลแยกตัวนับ ตัวหาร ผลที่เข้าเกณฑ์แต่ยังขาด และผลอยู่นอก scope ระบุช่วงเทียบกับ revision ก่อนเริ่มนับ | metric specification และ example query |
| `book-dev:analytics:define-metric@data-engineer` | ตรึง typed content, route inventory, approved pSEO paths และ local page tests และ revision ของ `PRODUCT.md` ให้ย้อนตรวจชุด input กับวิธีคำนวณได้ | source-field mapping |
| `book-dev:analytics:define-metric@qa-test-engineer` | ทวน `tests/site-links.test.tsx` กับตัวอย่าง expected ที่ผ่านและผิดเพื่อยืนยันว่าตัวนับตอบเกณฑ์ที่นิยาม | metric acceptance cases |
| `book-dev:analytics:define-metric@security-privacy-engineer` | ตรวจ granularity ของตัวนับและผู้รับตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต เก็บตัวระบุเท่าที่ใช้ยืนยัน | data minimisation note |
| `book-dev:analytics:define-metric@project-delivery-manager` | จด owner ของนิยาม รอบทบทวน และสิ่งที่ยังขาดสำหรับ baseline และเป้าหมายที่เจ้าของจะรับ | measurement delivery plan |

<a id="knowledge-capture"></a>

### เก็บวิธีทำและสิ่งที่เรียนรู้

เริ่มเมื่อ พบหลักฐานใหม่ เปลี่ยนข้อกำหนด หรือส่งงานจากรอบตรวจ

| ขั้นและบทบาท | วิธีทำในโครงการนี้ | ผลที่ต้องส่งให้ผู้ตรวจ |
|---|---|---|
| `book-dev:knowledge:capture@product-manager` | เก็บคำถามจากงาน หนึ่งหน้าบริการ หน้าราคา หรือการ์ดพอร์ตที่มี revision กับผลที่ใช้ซ้ำได้ และระบุเรื่องที่ เจ้าของข้อเสนอและผู้อนุมัติการเผยแพร่ ยังไม่ตัดสิน | knowledge intent brief |
| `book-dev:knowledge:capture@business-analyst` | ผูก requirement, revision และข้อยกเว้น claim เกินผลงานที่อนุญาต ช่องรับ inquiry ที่ยังไม่มี และ G2 global indexing กับหลักฐานที่ตรวจได้ พร้อมคนที่ต้องทวน | provenance note และ fact/assumption log |
| `book-dev:knowledge:capture@knowledge-manager` | ลง source owner, revision, audience และสถานะของหลักฐานใน repo เจ้าของ เชื่อมไป `PRODUCT.md` และผลตรวจที่เปิดให้ใช้ได้ | registered source note |
| `book-dev:knowledge:capture@technical-writer` | บันทึกวิธีทำใน หน้า Kinetik และ showcase ที่สร้างจาก typed content พร้อม input ผลปกติ ผลที่ต้องแก้ และชื่อผู้รับช่วงเมื่อผิด | source-aware notes |
| `book-dev:knowledge:capture@security-privacy-engineer` | ทวนข้อมูลที่จะเก็บตาม ตัด test payload ผู้ติดต่อ ราคาเฉพาะลูกค้า และหลักฐานบริษัทที่ยังไม่ได้รับอนุญาต ปิดพาธและ payload ที่ผู้รับไม่มีสิทธิ์ก่อนส่ง | source permission disposition |
| `book-dev:knowledge:capture@qa-test-engineer` | ตรวจว่าหลักฐานหรือกรณีตัวอย่างอยู่ใน revision เดียวกับ `tests/site-links.test.tsx` และทำตามคำอธิบายแล้วแยกผลผ่าน ข้าม และรอได้ | source reference test |

### ข้อมูลที่ต้องเก็บเมื่อส่งต่อ

เก็บ revision, source scope, input ที่เผยได้, วิธีนับ, expected/observed, ข้อที่ไม่ตรวจหรือที่รอ และผู้รับผิดชอบ ถ้าเปลี่ยนเงื่อนไขหรือใช้ผลเพื่อตัดสินงานจริง ให้แนบมติของเจ้าของพร้อมหลักฐานของรุ่นเป้าหมาย

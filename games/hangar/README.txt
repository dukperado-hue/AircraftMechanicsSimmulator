UNCLE'S AIRCRAFT HANGAR — Web version v3.5.3 (12 Dec 2026)
============================================================================

วิธีเล่น
- ดับเบิลคลิก index.html เปิดใน Chrome / Edge / Firefox (ไม่ต้องต่อเน็ต ทุกอย่างอยู่ในไฟล์เดียว)
- ใช้คีย์บอร์ด + เมาส์ บนคอมพิวเตอร์

How to play
- Double-click index.html (Chrome, Edge or Firefox). Works offline: three.js, fonts, logos and images are all inside this one file.

ปุ่มหลัก (งานซ่อม) / Main controls (maintenance jobs)
  W A S D เดิน · เมาส์ หันมอง · คลิก/E ใช้ หยิบ ถอด
  Tab การ์ดงาน (หยุดเกม) · M คู่มือ · F ไฟฉาย · L วาง/เก็บบันได · Space กระโดด
  Ctrl ค้าง หรือ C ย่อตัว · H ตัวช่วย · P เต็มจอ · N เสียง · Backspace เมนู
  Esc เมนูหยุดเกม (เล่นต่อ / เลือกด่าน / ออกเกม) · คลิกขวาค้าง วงล้อเครื่องมือ (หรือกด 1-6)
  U เปิด/ปิด ลุงหัวหน้าช่างช่วยบรีฟ
  โหมดอาชีพ (เมนูหลัก): รับงานลูกค้า ได้ค่าแรงตามคะแนน ซื้อชุดเครื่องมือเพื่อปลดล็อกงาน (บันทึกในเบราว์เซอร์)
  [ ] ความไวเมาส์
  Logbook: เซ็นปิดงานที่บอร์ดแล้วจะบันทึกลงสมุด ดูย้อนหลังได้ที่เมนูหลัก / เมนูหยุดเกม (Logbook: sign each job off at the board; view entries from the main or pause menu)

มินิเกมโบกเครื่องบิน / Marshalling minigame
  G ชี้ช่องจอด · Q คนนำทาง (wingwalker) · ↑ ตรงไป · ← → เลี้ยว · ↓ ชะลอ
  Space หยุด · X หยุดฉุกเฉิน · C หมอนรองล้อ · V ดับเครื่อง · B เต้น
  T มุมกล้อง · L กลางวัน/กลางคืน · P เต็มจอ · N เสียง · Esc เมนู · Backspace ออก

เนื้อหา / Contents
  Job cards: JC-001 walkaround, JC-002 cowling, JC-003 servicing, JC-004 jacking,
  JC-005 lights & electrical, JC-006 engine run-up, JC-007 oil & filter change
  + Marshalling minigame (day/night)

ไฟล์ / Files
  index.html      the whole game
  tooldrawer/     shop minigame: tool drawer (opened from the game)
  fluidstore/     shop minigame: fluid & chemical store (opened from the game)
  assets/         three.min.js (used by the shop minigames), logo.svg, uncles.png, logo-pixellab.png

หมายเหตุ / Notes
  - Prototype. Job-card text paraphrases general procedures; not for real maintenance or training.
  - Aircraft, registration (HS-SKY) and all 3D models are built in code; no third-party models.

Third-party licences
  - three.js r128 — MIT License, Copyright 2010-2021 three.js authors (embedded in index.html, copy in assets/)
  - Barlow Condensed (Jeremy Tribby) and IBM Plex Sans Thai (IBM) — SIL Open Font License 1.1 (embedded as web fonts)

v1.1: Esc pause menu, right-click tool wheel, briefing uncle (U), creak sound on control surfaces,
      ladder fall bug fixed, JC-007 lower cowl removal step added.
v1.2: JC-008 spark plugs (inspect, rotate, torque), JC-009 main wheel change (brake lining check),
      second tool bench, career mode (pay, accuracy score, random faults, tool kits).
v1.3: JC-010 induction air filter, JC-011 battery service, JC-012 nose strut servicing,
      JC-013 bird strike + windshield replacement, third tool bench, new career jobs and kit.
v1.4: Safety wire minigames (title menu + in jobs): twist wire on two bolts, oil filter, tight spot
      seen in a mirror with a flashlight; aileron turnbuckle (tension 40 +-10 lb, single wrap).
      New job JC-014 aileron cable tension, new twisting pliers model and cable tensiometer.
v1.5: Safety wire minigames rebuilt in 3D: poke the wire through the drilled bolt head, pull it through,
      A/D twist by hand, W clamp the pliers, drag to spin them; 3D turnbuckle. Graphics quality option (Esc menu).
v1.6: Safety wire fixes (no dead end when the twist or pigtail is short: W re-grips and twists more, X cuts
      straight from the pliers, a button bends the pigtail). New level 4: propeller hub, 6 bolts wired in 3 pairs.
v1.7: Arcade mode (pick mission, Training/Normal/Expert, time challenge, local leaderboards); unified scoring for every mission (accuracy 35, quality 25, safety 25, completion 15, speed bonus only in time challenge); career ranks Workshop Boy > Apprentice > Aircraft Mechanic > LAE (XP + assessed jobs), save backup/restore file.
v1.8: New missions: Torque Challenge (click-type wrench, cross pattern in two passes, overshoot if you pull fast through the click) and Electrical Troubleshooting (landing light inop, multimeter V/ohm, find one hidden fault, repair with power off, verify). Both in Arcade and the minigame menu.
v1.9: หาจุดชำรุดรอบเครื่อง (Defect hunt: สุ่มข้อบกพร่อง 3-5 จุด แจ้งผิดเสียคะแนน) · ส่องกล้อง borescope ในกระบอกสูบ 4 สูบ (ถ่ายภาพหลักฐาน แล้วตัดสินผล) · ทั้งสองอยู่ในโหมด Arcade และหน้ามินิเกมช่าง
v2.0: ความรู้สึกตอนเล่น: เสียงโรงซ่อม (ปั๊มลม วิทยุหอบังคับการ ปืนยิงรีเวท นกพิราบ ลมพัด เสียงก้องในโรงซ่อม) · คราบเขม่า คราบน้ำมัน แมลงติดขอบปีก ฝุ่นบนปีกและคราบเก่าบนพื้น · ฝุ่นลอยในอากาศ · เครื่องมือในมือใหญ่ขึ้น มีไฟส่อง และแกว่งตามการเดิน
v2.1: จอดำแสดงคำเตือนตอนเปิดเกม (โลโก้สตูดิโอ, คำเตือนแสงกะพริบ, ไม่ใช่เครื่องมือฝึกอบรมที่ได้รับรอง, เนื้อหา 12+, เครื่องหมายการค้า/แบรนด์ล้อเลียน, ไลเซนส์) กดข้ามได้ · ปุ่มไลเซนส์และเครดิตที่หน้าแรก · ไฟล์ LICENSES.txt
v2.2: English is the default language (Thai optional via Language button on the title and Esc menu) · realistic hangar: steel portal frames and roof trusses, corrugated cladding, block dado with hazard stripe, sliding doors open to the night apron, high-bay lamps, floor markings, tool cabinets, fire point, oil drums, parts shelving, office with mezzanine, GPU cart, safety signs
v2.3: Menus fit short screens (scroll, compact buttons, two-column title). Free FPS mouse look: raw pointer lock, near-zero smoothing, wider pitch; edge-turn fallback when the browser blocks mouse lock.
v2.4: Crew NPCs in the hangar (Jisoo briefs the job, Phonsak gives hints on E, Boonsong naps and fetches tools on E; toggle in Esc menu). Electrical troubleshooting now guided by a STEP bar with readings pinned on the schematic. Torque level is a full sequence: insert bolts, hand-tighten, snug with a ratchet, torque in two cross passes, then safety wire. Fullscreen button and P key work on every screen.
v2.5: Playtest fixes + maintenance logbook (sign off each job at the board).
v2.6: New name: Uncle's Aircraft Hangar. Simpler menu: Arcade / Career / Options.
      Arcade: Walk Around Check always open; every other level unlocks the first time you do it in Career.
      Career: Workshop Boy (marshalling + shop tasks: tool drawer, fluid store, safety wire) > Apprentice
      (customer aircraft jobs) > Aircraft Mechanic (Stores: parts wear at random, decide requisition /
      repair / return to service against the manual limit, within the customer's parts budget; diagnose
      pilot squawks before opening a job) > Licensed Aircraft Engineer.
      Options: music (new menu music made in code), sound, language, graphics, crew, uncle, credits, licenses.
      The four characters (Uncle, Jisoo, Phonsak, Boonsong) each have 100 random lines (EN/TH):
      safety, technical tips from the service manual, warnings, bragging, family, friends, gossip, pets.
v2.7: You start facing the aircraft; tool benches and the job card board stay in place but now face the aircraft.
      Jisoo guides new players from the bottom-left corner (teases, points to the JOB CARDS board, explains Tab
      to close the card), then Uncle briefs the job. Simpler Arcade screen (big tiles, scores on a button).
      Upbeat menu music.

v2.8
- First-day coaching: in the Walk Around Check, Uncle talks you through every step (what, where and why). Other job cards get a short "next step" hint. J repeats the line; turn it off in Options.
- New document check: open the pouch behind the pilot seat and inspect CoA, CoR, radio licence, POH, weight & balance and logbook. Sometimes one is expired, wrong or missing: flag it.

v2.9
- Marshalling: A/D now steer even while W is held (turn while beckoning), turns a little quicker.
- Marshalling coach: Uncle reads the situation and tells a trainee which signal to give next (G, W, A/D, S, Space, C, V). Off in Expert or via Options > Step-by-step coaching.

v2.9.1
- Safety wire (bench, oil filter, prop): when the correct entry hole is on the far side of the bolt head, the view now swings round so you can see and poke it, then swings back.

v2.9.2
- Safety wire: after the twist is done you can click the second bolt hole directly (no need to press E first).
- Minigame result screen fits the window (smaller picture, scrolls if needed) so the Continue buttons are always reachable; shop result text readable.

v2.9.3
- Safety wire: a bad twist must be cut off and redone, like real practice. Over-twisted (over ~8.5 twists/inch) locks the wire until you cut it (R). A "Cut & redo" button is available at any wire step.

v2.9.4
- Safety wire: no automatic camera swing. A hidden entry hole now shows as a big yellow dot through the bolt head, with a hint.
- Marshalling: Uncle coach moved to the bottom-right so it never covers the marshaller, plus jokes (beer after work...).
- Walkaround coach: Uncle cracks a joke now and then.

v3.0 (renamed: Uncle's Aircraft Hangar)
- Post-repair test after every career job. A wrong diagnosis (or a bad part let through) fails the test: half pay, reputation -1, and the aircraft comes back as a free comeback job with the same fault.
- Race the crew: beat Phonsak at safety wire or Boonsong at the tool drawer for a bonus.
- Hangar upgrades: LED lighting (no flashlight needed), tool cart (walk 30% faster), work platform (no ladder for high points), parts washer (repairs 40% cheaper).

v3.1
- Teardown bench (Career, Aircraft Mechanic): take a wheel, magneto or carburettor apart in the right order, inspect every inner part and find the bad one.
- Rivet patch repair: a tug tore the skin. Lay out the rivets (edge distance 2D, pitch 4D-6D), drill, deburr, clecos, then drive each rivet to a 1.5D shop head. Over-driven rivets must be drilled out.
- Differential compression test: turn the prop to TDC compression on each cylinder, apply 80 psi, read the gauge, and listen where a leak goes (exhaust valve, intake valve or rings).
- 100-hour inspection: customers fly between jobs and the tach climbs. Every 100 h the aircraft is due: walkaround, oil & filter, spark plugs and compression test, then sign it into the logbook for a big pay.

v3.2
- End-game job: cylinder top overhaul (Licensed Aircraft Engineer, or after two signed 100-hour inspections). Borescope, compression test (the leak you hear tells you what is bad), cylinder teardown to find it (burnt exhaust valve, carboned intake valve, worn rings or scored bore), then the engine run-up. Sign it into the logbook for the biggest pay in the game.
- New teardown: cylinder (top overhaul) in the shop list.

v3.3
- Crew races are split screen: the right third shows your rival from the front at their bench, their workpiece filling up (safety wire / tools in the drawer), a progress bar and clock, and they never stop talking (chatter, fumbles, "nearly there").
- Rival times vary more every race (Phonsak 1:10-2:15, Boonsong 1:25-2:45) and the pace is uneven, with fumbles.

v3.4
- Crew change: Phonsak has left. New crew: Jummy (mechanic who loves running; jogs laps of the hangar, press E for the next step, safety-wire race rival) and Maew (Stores clerk who loves the lottery; press E for today's lucky number and a Stores tip, fluid-store race rival).
- New race: fluid & chemical store vs Maew.

v3.4.1
- Crew renamed: Jisoo is now Ploen (น้องเพลิน), Boonsong is now Jay (เจ).

v3.5
- New title scene: a small airstrip in the middle of Thai rice fields, drawn in a bright anime style: patchwork paddies, sugar palms, wind-blown grass, painted cumulus clouds, layered mountains, birds, a stilt house and a windsock. Two new camera shots (wide establishing view and a low shot through the grass). Grass and tree counts follow the Graphics quality setting. Marshalling and the hangar are unchanged.

v3.5.1
- Prop hub bolts (torque wrench stage): bolts and the wrench now turn clockwise seen from the bolt head when tightening (right-hand thread). They turned the wrong way before.

v3.5.2
- Torque wrench stage: the mouse is captured while you pull, so a long pull no longer gets stuck at the edge of the view or the screen. If you let go before the click, the pull so far is kept and you can drag again. The wrench needs a shorter drag.

v3.5.3
- ลุงหัวหน้าช่างเป็นตัวละคร 3D มีโครงกระดูก ยืนในโรงซ่อม หันมามองเรา ขยับมือตอนบรีฟ (Uncle is now a rigged, animated 3D person in the hangar)
- ตั้งค่า > ใส่ภาพผิวลุง 3D (PNG 2048x2048 แบบตุ๊กตากระดาษ) / ดาวน์โหลดแม่แบบ / คืนค่าเดิม · ปิดได้ที่ "ลุง 3D ในโรงซ่อม"

v3.5.4
- ลุง 3D (ตัวที่มีโครงกระดูก) ใส่ชุดหมีช่างสีชมพูเป็นค่าเริ่มต้น: ซิปหน้า แขนยาว กระเป๋าต้นขา หลังเขียน UNCLE (หน้า สร้อย รองเท้าบูทเหมือนเดิม) · "ดาวน์โหลดแม่แบบ" ได้แม่แบบชุดชมพู · ถ้าเคยใส่ภาพผิวของตัวเองไว้ กด "คืนค่าเดิม" เพื่อเห็นชุดชมพู
  (Uncle 3D now wears pink mechanic coveralls by default; outfit = SKINPAINT.PRESETS.unclePink)

v3.5.5
- ทุกคนในโรงซ่อมใส่ชุดหมีสีชมพู และใช้ตัว 3D มีโครงกระดูกแบบเดียวกับลุง มีหน้าตาของตัวเอง (เพลิน จุมมี่ แมว เจ) เดิน/วิ่ง/คุย/นั่งหลับมีท่าทางจริง
- น้องเพลินหน้าตาน่ารัก: ตาโตกลมมีประกาย ขนตา คิ้วบาง ผมหน้าม้า แก้มชมพู ปากชมพู (รูปมุมซ้ายล่างก็เป็นหน้าใหม่)
- จุมมี่ใส่หมวกแดง เจใส่หมวกน้ำเงิน แมวใส่แว่นม่วง · หลังชุดเขียนชื่อแต่ละคน
- มินิเกมข้าง (อีกแก้วน่า! / Pig / Manly Flight): ทีมงานใส่ชุดชมพู · อีกแก้วน่า!: แก้วขอบหนา ผนังแก้วหนา

# Corporate Kalesh V2: Poora Game Design

Ye `STORY.md` aur `RESTRUCTURE.md` ki kahani aur combat ko aage badhata hai. Jahan farak ho, V2 maano.

## 1. Duniya: Synergix Tower

Ek hi building, khula ghoomna, naye floors story ke saath unlock.

| Jagah | Kya milta hai | Lock kab khulta hai |
|---|---|---|
| Parking | Tutorial fight, Arjun ki purani scooter | Shuru se |
| Reception + pantry | Sharma ji (hub, upgrades, gossip) | Shuru se |
| Open floor | NPC missions, printer, props | Act 1 |
| HR wing | Stealth, file chori | Act 2 |
| Server basement | Raat wala mission, dark combat | Act 3 |
| Terrace | Rocky fight, emotional scenes | Act 3 |
| 13th floor | "Global Head" ka band cabin | Act 4 |

## 2. Kahani: 5 Acts

**Act 1, "Family":** slides chori, Rocky ko promotion. Anjaan message: *"Friday se pehle tumhe nikaalenge."*
Twist: printer mein Arjun ka termination letter, future date ke saath.

**Act 2, "HR tumhara dost hai":** HR wing mein ghuso. Har employee ki "exit file" pehle se bani hai, Neha ki bhi. Neha dushman lagti hai.
Twist: Neha andar reh kar saboot jama kar rahi thi. Aur file mein Khanna ke sign nahi, **"Mr. Peterson, Global Head"** ke hain.

**Act 3, "Sabse lambi raat":** demo bachao, data udd jaata hai, Rocky pakda jaata hai. Terrace par Rocky se fight.
Twist: Rocky haar kar batata hai ki plan Khanna ka tha, aur agla number uska hai. Wahan se ally.

**Act 4, "13th floor":** Peterson ko kisi ne kabhi dekha nahi, sirf speaker par awaaz. Cabin kholo: andar ek voice changer aur Khanna ka charger.
Twist: **Peterson hai hi nahi.** Har layoff Khanna khud karta tha aur "upar se order hai" bolta tha.
Doosra jhatka: Khanna ko pata tha ki tum aaoge. Security, demo ka blame, termination.

**Act 5, "Kalesh":** Walk Away ya Fight Back.
Twist: beech fight mein pata chalta hai ki Sharma ji co-founder hain, aur unhone Arjun ko apna badla lene ke liye chuna tha. Arjun: *"Aap bhi use hi kar rahe the?"* Sharma ji: *"Haan. Isliye ab faisla tumhara."*

**Endings:** Walk Away (turant khatam), Haar (office se bahar phenka), Jeet (naya boss). Jeet ke baad Arjun 7 PM par "quick call" type karta hai. Player chunta hai: **Send** ya **Delete**.

## 3. Combat: asli fighting

| Move | Touch | Keyboard |
|---|---|---|
| Move | Left joystick | WASD |
| Light punch (3-hit combo) | 👊 | J |
| Kick | 🦵 | K |
| Heavy (hold karke) | 👊 hold | J hold |
| Block | 🛡 hold | L |
| Parry (hit se theek pehle) | 🛡 tap | L tap |
| Dodge roll | 💨 | Space |
| Grab aur throw | ✋ | E |
| Prop uthao aur maaro | ✋ prop ke paas | E |
| Special | 🔥 | Q |

**Combos:** J J J = File Flurry. J J K = Chair Sweep. K K (hold J) = Appraisal Uppercut. Parry ke baad J = counter.

**Meters:** HP, Stamina (dodge aur heavy kharch karte hain), Gussa (maarne aur parry se bharta hai).

**Props:** keyboard (tez), chair (door tak), fire extinguisher (dhundh), printer (bhaari stun).

**Specials:** "Reply All" (area attack), "Notice Period" (boss slow), "Full & Final" (finisher).

**Feel:** har hit par 60 ms freeze, halka camera shake, bada text ("DHISHOOM", "PER MY LAST LAAT"), dheema finisher.

| Boss | Style | Kaise haraoge |
|---|---|---|
| Security Bhaiya | Dheema, pakadta hai | Dodge seekho |
| Priya HR | Door se forms phenkti hai | Parry karke wapas |
| Rocky | Tez, nakal karta hai | Combo badlo |
| Khanna, phase 1 | Chair, laptop | Punish after miss |
| Khanna, phase 2 | Interns bulata hai | Area special |
| Khanna, phase 3 "Peterson Mode" | Nakli accent, shockwave | Parry, phir finisher |

## 4. Gaali aur dialogue

18+ toggle: **Family Mode** (beep) ya **Kalesh Mode**. Gaali rahegi, par maa-behen, jaati, dharm, gender aur body wali nahi.

| Kab | Line |
|---|---|
| Arjun hit maarta hai | "Ye le, saale!" / "Rakh apna feedback, kamine!" |
| Heavy hit | "Chaar saal ka hisaab, harami!" |
| Parry | "Ghanta lagega mujhe!" |
| Khanna hit maarta hai | "Baith ja, gadhe!" / "Teri aukaat 2 rating ki hai!" |
| Khanna girta hai | "Arre saala... HR! HR!!" |
| Rocky | "Bro kasam se, main bhi chutiya bana hoon!" |
| Finisher | "Family gayi tel lene!" |

Ek line 8 second mein dobara nahi.

## 5. Build order (coding agent ko ek-ek karke do)

1. "Read AGENTS.md and docs. Build a grey-box 3D combat arena with move, combo, block, parry, dodge. Keep combat rules in src/core with tests. Do not remove existing modes."
2. "Add Khanna's three phases with clear warnings, and tune so a new player can win by the third try."
3. "Add props, specials, hit-stop, camera shake, voice lines and the 18+ toggle."
4. "Join parking, pantry and open floor into one world with quests. Move Act 1 into it."
5. "Add Acts 2 to 5, one pull request each."

Pehle kaam ke baad phone par khel kar dekho. Fight mein maza aaye tabhi aage badho.
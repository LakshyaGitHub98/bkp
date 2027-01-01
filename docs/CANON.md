# Corporate Kalesh V2 · 3:12 AM

Stripped-down story and implementation reference for V2. Contains spoilers.

## Sources

[STORY_SUSPENSE.md](STORY_SUSPENSE.md) controls the plot. The master task controls round three, the order of the victory scenes, and the audio treatment. [GAME_V2.md](GAME_V2.md) supplies world and combat design where these decisions allow it. [story.md](story.md) describes the existing campaign.

The checked-in [SCRIPT.md](SCRIPT.md) is byte-for-byte identical to GAME_V2.md. STORY_SUSPENSE.md explicitly carries forward the SSB prologue, Arjun's low mood, chai-sutta, swearing and army form. Their exact script, the low-mood gameplay and the epilogue dialogue are pending the intended SCRIPT.md. Implementations should label any placeholders as such.

## Cold open and prologue

Implementation note for playtesting. The current prologue, three morning interactions, dismissal, walk-away and defeat text, billing line, chair conversation and credits in `src/content/night-shift.ts` and `src/content/greybox-copy.ts` are draft writing where the intended SCRIPT.md was unavailable. The rooftop and audit outcomes follow STORY_SUSPENSE.md. The game uses Family Mode by default, including substitutions for insults targeting family members in the original draft.

Thursday, 3:12 AM. CCTV shows someone in a grey hoodie at Arjun Mishra's desk. His card is used and the client data disappears. The face is obscured. Khanna accuses Arjun over the footage. Cut to black. **72 ghante pehle.**

The SSB prologue sets up Arjun's Army ambition and his struggle with low mood. Keep the chai-sutta and “Kal” beats in this arc. The unfinished Territorial Army form becomes a deadline in Chapter 4. The script and mechanics for these scenes remain open.

## Five chapters

| Chapter | What the player sees or does | What the chapter establishes |
|---|---|---|
| **1. Kursi No. 14** · Monday | Neha borrows Arjun's grey hoodie because of the AC. Khanna credits Rocky with Arjun's slides. Players find the note under the desk, signed **K**, warning that the current occupant is next. | Kabir Sethi used to sit there and was fired a year ago. The day ends with Kabir's attendance showing a login at 9:14 AM that morning. |
| **2. Bhoot employee** · Tuesday | Kabir keeps logging in while his seat sits empty. Sharma ji breaks a cup when asked about him. A message from Kabir's number directs Arjun to Khanna's Friday file and warns about HR and Rocky. Rocky takes an envelope from Khanna's cabin. | The Friday file lists 23 people already fired, then Arjun and Rohit “Rocky” Bansal. Khanna knows about Arjun's Army ambition. |
| **3. Gaddar** · Wednesday | Arjun blames Neha for telling Khanna. She urges him to go home early. He stays and fights Rocky on the terrace. | The envelope contained Rocky's own warning. The two uncover the scheme. Khanna bills the client for staff he dismissed while keeping their IDs active. He learned about Arjun's Army plans from the draft on the company laptop. Arjun goes back to his PG and falls asleep. At 3:12 AM his phone receives the card-use alert. |
| **4. Tu hi hai** · Thursday | Khanna shows the opening footage and threatens a police complaint. It is the last night to submit the TA form. The player pauses and examines the footage. | The figure holds the cup in their left hand and the sleeve has Monday's tea stain. Neha is left-handed and borrowed the hoodie. |
| **5. Neha Sethi** · Thursday | Arjun confronts Neha on the terrace. She admits using his card and deleting the data. | A data incident triggers an external audit under the contract. Neha wanted the auditor to find the ghost billing. She planned to clear Arjun afterwards and could not promise she would succeed. She is Neha Iyer Sethi, Kabir's wife. She sent the messages from his number. She initially approached Arjun as part of her plan, then came to care about him. |

### Fair-play clues

- Show the hoodie loan and tea stain in Chapter 1. Show Neha drinking with her left hand in the tea scenes.
- Use “yaar” with two a's in the anonymous messages and in Neha's chat.
- Let Sharma ji's reaction to Kabir and Neha's request to leave early play naturally.
- Keep Rocky's envelope, Kabir's login and Khanna's surprising knowledge visible. Their explanations come through the story.
- Present clues in props, chat, behaviour and footage. Let players inspect them without highlighting which ones solve the mystery.

## Dismissal, choice and fight

Khanna fires Arjun publicly and brings up Arjun's mother. **Nikal jao** leads to Walk Away. **Saavdhan** leads to the confrontation and Khanna fight. Defeat leads to the third ending with a rematch path. The final wording for Walk Away and Defeat awaits the intended script.

Rounds one and two use GAME_V2's pressure patterns. Khanna uses the chair and laptop first, then calls interns. Round three is **Hum Family Hain**. Neha plays Khanna's billing recording in the office. Its reveal is the deliberate billing of dismissed staff through active IDs. The exact recorded line and the gameplay window it creates are open. Use subtitles and the Web Audio mumble treatment for the in-world recording.

## Victory and the auditor

After the win, the auditor asks **“3:12 par kaun tha?”** The player has **10 seconds**.

| Decision | Consequence |
|---|---|
| **“Neha.”** | Arjun is cleared and submits his form. Neha faces a case. At the gate, Kabir says she did it for him. |
| **“Main tha.”** | Neha is spared and Arjun's Army plans are held up. |
| **Silence / timeout** | Rocky claims he used the card. He is lying and takes the blame himself for the first time. |

After the auditor decision and its consequence, **Sharma ji offers Arjun the chair** on every victory route. Present the offer without disclosing the later audit finding or Sharma ji's ownership. The offer's exact dialogue, Arjun's answer and the rest of the epilogue await SCRIPT.md. The retired 7 PM quick-call sting is outside this canon.

## Post-credit

One month later, the auditor's report reconstructs two events from the incident. At **03:12**, Neha used Arjun's card. At **03:15**, a second session from the cabin system tried to erase the audit trail. The name is **R. Sharma**. Sharma ji puts down a cup of chai and says, **“Company meri thi, beta. Audit mein sirf Khanna nahi fasta.”** Cut to Season 2.

## Continuity for implementation

- Keep the cut to “72 ghante pehle” as the source's transition. The named weekdays are the chapter anchors. Avoid adding precise Monday timestamps that contradict that card.
- Treat the Friday file as the dismissal list. It carries the names already removed plus the next two targets.
- The 13th floor can stay as a gated tower location. Its Chapter 4 purpose and unlock criteria need a story beat before implementation.
- Neha's billing recording and the later audit report are separate evidence. The billing recording exposes Khanna. The audit report reveals the second session and R. Sharma.
- The old Rocky/password/Golu explanation and the invented executive/voice-changer storyline are superseded. The audit ending tracks Walk Away, Defeat and Victory, with three auditor outcomes inside Victory.
- Handle swearing under the planned default Family Mode and age-confirmed Kalesh Mode. Keep content within AGENTS.md's satire and safety rules.

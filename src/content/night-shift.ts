import type { Speaker } from './sound'

export const chapters = ['72 ghante pehle','Somvaar · Kursi No. 14','Mangalvaar · Bhoot employee',
  'Budhvaar · Gaddar','Guruvaar · Tu hi hai','Guruvaar · Neha Sethi']
export const locations = {
  pantry:[1.6,3,'Pantry'], stage:[-1.6,8,'Team huddle'], desk:[1.6,11,'Desk 14'],
  log:[-1.6,15,'Attendance'], reception:[-1.6,1,'Reception'], hr:[1.6,24,'HR wing'],
  cabin:[-1.6,44,'Cabin'], terrace:[1.6,37,'Terrace lift'], server:[-1.6,30,'Server lift'],
  camera:[1.6,22.8,'Security'], exit:[-1.6,1,'Gate'],
} as const
export type Place = keyof typeof locations
export type Line = [Speaker | 'Office' | 'Phone' | 'Audit' | 'CCTV',string]
export type Task = {
  chapter:number; place:Place; goal:string; lines:Line[]
  challenge?: 'file'|'rocky'|'billing'|'cctv'|'choice'|'note'
}

export const intro: Line[] = [
  ['CCTV','Thursday · 03:12 AM · Desk 14. Card accepted. Client archive deleted.'],
  ['Khanna','Pehchaana, {saale}? Ye tu hai.'],
  ['Office','72 ghante pehle'],
  ['Phone','SSB result · Not recommended. Papa ki teen missed calls.'],
  ['Papa','Result rehne de. Tu theek hai?'],
  ['Arjun','Roz subah alarm bajta hai. Main uthne se pehle hi thak jaata hoon.'],
  ['Office','PG · 7:30 AM. Jooton pe dhool hai. Phone pe Territorial Army ka form khula hai.'],
]
export const chores = [
  ['Jootey pehno','Gali ke kone tak chal aaya. Aaj ke liye bas.'],
  ['Papa ko call karo','Papa ne poochha, “Chai pi?” Das minute tak bas chai ki baat hui.'],
  ['TA form kholo','Naam bhar diya. Draft save ho gaya. Thursday tak submit karna hai.'],
] as const
export const tasks: Task[] = [
  {chapter:1,place:'pantry',goal:'Neha ke saath chai',lines:[
    ['Neha','Yaar, AC jaan le raha hai. Teri grey hoodie de na.'],
    ['Office','Neha baayein haath mein chai sambhaalti hai. Do boondein cuff pe girti hain.'],
    ['Arjun','Ab laundry bhi teri. Chai-sutta break khatam, chal.']]},
  {chapter:1,place:'stage',goal:'Client demo dikhao',lines:[
    ['Khanna','Rocky ki slides dekho. Isko kehte hain ownership.'],
    ['Arjun','Sir, ye toh maine kal raat…'],
    ['Khanna','Haan, laptop bhi tumhara hai. Projector pe naam likh dein?']]},
  {chapter:1,place:'desk',goal:'Desk 14 sambhaalo',challenge:'note',lines:[
    ['Office','Kursi ka ek pahiya phir atak gaya. Table ke neeche tape latak rahi hai.']]},
  {chapter:1,place:'log',goal:'Pichhli shift dekho',lines:[
    ['Priya','Pehle Kabir Sethi baithta tha wahaan. Ek saal ho gaya usko nikaale.'],
    ['Office','Attendance  /  Kabir Sethi  /  Logged in 09:14 AM  /  Aaj.']]},
  {chapter:2,place:'reception',goal:'Sharma ji se poochho',lines:[
    ['Arjun','Aaj bhi 9:14 pe login. Kabir waapas aa gaya kya?'],
    ['Sharma','Us ladke ki baat mat karo.'],
    ['Office','Cup haath se chhoot gaya. Sharma ji tukde binte rahe.'],
    ['Phone','Kabir Sethi · Yaar, Khanna ki Friday file dekho. HR par bharosa mat karna. Rocky par bhi.']]},
  {chapter:2,place:'cabin',goal:'Cabin ke baahar ruko',lines:[
    ['Office','Darwaaza khulta hai. Rocky ek brown envelope shirt mein daba ke nikal gaya.']]},
  {chapter:2,place:'hr',goal:'Friday file ki copy lo',challenge:'file',lines:[
    ['Office','Printer ki queue mein teen documents hain. Guard ka round shuru ho gaya.']]},
  {chapter:2,place:'stage',goal:'Khanna ki call lo',lines:[
    ['Khanna','Army ka sapna chhod de, beta. Yahaan bhi probation khatam nahi hua.'],
    ['Arjun','Maine toh sirf Neha ko bataya tha.']]},
  {chapter:3,place:'pantry',goal:'Neha se jawaab lo',lines:[
    ['Phone','Neha · Yaar, chai thandi ho rahi hai.'],
    ['Arjun','Mera form bhi forward kar diya tune?'],
    ['Office','Neha baayein haath se cup rakh deti hai.'],
    ['Neha','Aaj jaldi ghar jaana. Please.']]},
  {chapter:3,place:'terrace',goal:'Rocky ko roko',challenge:'rocky',lines:[
    ['Arjun','Slides le gaya. Ab envelope mein kya hai?'],
    ['Rocky','Haath hata, Arjun!']]},
  {chapter:3,place:'server',goal:'IDs aur bills milao',challenge:'billing',lines:[
    ['Rocky','Envelope mein meri hi warning thi, {chutiye}!'],
    ['Office','Basement · Payroll band. Client invoice ab bhi har mahine jaa raha hai.']]},
  {chapter:3,place:'desk',goal:'Laptop ki history padho',lines:[
    ['Rocky','Khanna ne 23 log nikaal diye. ID chalu, billing chalu. Isliye Kabir roz time pe aata hai.'],
    ['Office','Recent files · TA-draft.pdf · Viewed by admin / Khanna.'],
    ['Arjun','Neha ne kuch nahi bataya tha.']]},
  {chapter:3,place:'exit',goal:'PG ke liye niklo',lines:[
    ['Office','PG · Arjun joote utaare bina so gaya.'],
    ['Phone','03:12 AM · Your ID card was used.']]},
  {chapter:4,place:'cabin',goal:'Khanna se milo',lines:[
    ['Khanna','Tera card, teri hoodie. Data gaya. Police ko ye video bhej doon?'],
    ['Phone','Territorial Army · Applications close tonight.'],
    ['Arjun','Rocky ka envelope. Sharma ji ki night shift. Ya Khanna khud?']]},
  {chapter:4,place:'camera',goal:'Footage rok kar dekho',challenge:'cctv',lines:[
    ['CCTV','CAM 04  /  03:12  /  Desk 14. Kisi ka chehra nahi dikh raha.']]},
  {chapter:5,place:'terrace',goal:'Neha ko terrace pe bulao',lines:[
    ['Arjun','Tune kiya.'],['Neha','Haan.'],['Arjun','Mere naam se? Mere naam se, Neha?'],
    ['Neha','Tera card maine liya. Data gayab hoga to contract ke hisaab se bahar ka auditor aayega. Bhoot IDs pakdi jaayengi.'],
    ['Arjun','Aur main?'],['Neha','Audit ke baad bacha leti.'],['Arjun','Aur agar nahi bacha paati?'],
    ['Office','Neha chup hai. Neeche se lift ki ghanti sunaai deti hai.'],
    ['Neha','Neha Iyer Sethi. Kabir mera pati hai. Uske number se messages maine bheje the.'],
    ['Arjun','Aur pehle din ki chai?'],['Neha','Plan tha. Baad mein dosti sach ho gayi. Yahi galti ho gayi.']]},
  {chapter:5,place:'stage',goal:'Floor pe waapas aao',challenge:'choice',lines:[
    ['Khanna','Sab sun lo. Arjun Mishra, you’re fired. Apni maa ko bolna, fauji banne chala tha, naukri bhi nahi bacha paaya.']]},
]

export const puzzles = {
  note: ['Kahaan dekho?', ['Drawer','Table ke neeche','Monitor'],1,'Agar tum is kursi par ho, to agla number tumhara hai. K.'],
  file: ['Kaunsi print job?', ['Roster · THU','Salary · MON','Exit · FRI'],2,'Friday / 23 exits complete. Next up — Arjun Mishra, Rohit “Rocky” Bansal.'],
  billing: ['Exit list aur invoice mein kaun hai?', ['Kabir Sethi','Arjun Mishra','Rohit Bansal'],0,'K. Sethi / Exit last year / Billed 22 days this month. Approved by Khanna.'],
  cctv: ['Card kisne liya?', ['Sharma ji','Rocky','Khanna','Neha'],3,'Baaya haath. Aasteen pe chai. Monday se hoodie Neha ke paas hai.'],
} as const
export const frames = ['Card reader · Arjun Mishra','Baayein haath mein cup. Grey cuff pe chai ka daag.','Client archive · 0 files']
export const endings: Record<string,Line[]> = {
  walk:[['Arjun','ID rakh lo. Aaj raat mera ek aur form bharna hai.'],['Office','Gate pe pehli baar Arjun ne office ka phone silent kar diya.']],
  lose:[['Khanna','Meeting khatam.'],['Rocky','Bhai, is baar main tere saath khada hoon.']],
  neha:[['Arjun','Neha.'],['Audit','Arjun cleared. Neha par case darj hua.'],['Phone','Territorial Army · Application submitted.'],['Kabir','Usne sirf mere liye kiya tha.']],
  self:[['Arjun','Main tha.'],['Office','Neha ghar chali gayi. Arjun ki verification enquiry mein atak gayi. Form ki deadline nikal gayi.']],
  silence:[['Rocky','Sir, card maine use kiya.'],['Arjun','Jhooth bol raha tha. Pehli baar kisi aur ka blame le raha tha.']],
  chair:[['Sharma','Khanna ki kursi khaali hai, beta. Baithoge?'],['Arjun','Kal bataunga. Aaj Papa ka call lena hai.']],
  credits:[['Office','Corporate Kalesh  /  3:12 AM   ·   End credits\n\nCharacters · Microsoft Rocketbox / Avatar Studio\nEffects · Kenney\n\nArjun, Neha aur Rocky ki kahaani yahaan khatam nahi hui.']],
  sting:[['Audit','Ek mahine baad · 03:12 Neha Sethi. 03:15 Cabin session. Audit trail delete karne ki koshish.'],['Audit','User  /  R. Sharma'],['Sharma','Company meri thi, beta. Audit mein sirf Khanna nahi fasta.'],['Office','Season 2']],
}
export const dialogue = {
  kal:'Kal. Abhi bas do minute aur.', tomorrow:'Kal', ask:'3:12 par kaun tha?', replies:['Neha.','Main tha.','Chup raho'],
  wrong:'Ye match nahi hua. Phir dekho.', fileMiss:'Guard aa gaya. Print queue dobara kholo.',
  verdict:['Nikal jao','Saavdhan'],
  reminders:['Jootey darwaaze pe hi reh gaye.','Papa · Missed call','TA portal · Draft incomplete'],
  morning:['Ek chhota kaam. Bas itna hi.','Papa ko kya bolunga?','Form kholne ka mann nahi hai.'],
  officeChat:'Baat karein?',
}
export const staffChat: Partial<Record<Place,Line>> = {
  pantry:['Neha','Yaar, aaj chai meri taraf se.'], stage:['Rocky','Meeting ka agenda? Agli meeting fix karna.'],
  reception:['Sharma','Chai rakhi hai, beta.'], log:['Priya','Attendance ke liye bhi ticket daalna padta hai.'],
  cabin:['Khanna','Calendar mein slot lo.'],
}

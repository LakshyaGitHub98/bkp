export const cast = {
  arjun: ['Arjun Mishra', 0], khanna: ['Vikrant Khanna', 1], neha: ['Neha Iyer', 2],
  rocky: ['Rocky Bansal', 3], golu: ['Golu', 4], priya: ['Priya Malhotra', 5],
  sharma: ['Sharma ji', -1], papa: ['Papa', -1], office: ['Synergix Solutions', -1],
  screen: ['Project Garuda', -1], phone: ['Unknown number', -1], mail: ['Inbox', -1],
} as const

export type Scene = {
  id: string
  at: string
  who: keyof typeof cast
  text: string
  options?: string[]
  when?: string
  task?: 'chai' | 'lift' | 'desks' | 'dodge' | 'wires' | 'confront'
  seconds?: number
}

export const argumentsList = [
  ['years', 'Chaar saal se is manzil ki light main band karta hoon.'],
  ['credit', 'Slide par naam badalne se chhe mahine aapke nahi ho jaate.'],
  ['birthday', 'Maa ke birthday par bhi main yahin tha. Yaad hai?'],
  ['lie', 'Papa ko bola tha Manager hoon. Aaj sach bata doonga.'],
] as const

export const demoDay: Scene[] = [
  {id:'backup', at:'09:10 · QA desk', who:'neha', text:'Arjun, maine backup liya tha. Woh mujhse tumhare khilaaf gawahi likhwa rahe the.'},
  {id:'signature', at:'09:11 · QA desk', who:'neha', text:'Maine kaha, attendance sheet hai na? Aur apna naam galat likh diya.'},
  {id:'faith', at:'09:12 · 48 min baaki', who:'arjun', text:'Neha ki pen drive meri taraf badhi hui hai.', options:['Bharosa karo', 'Ab help karne aayi ho?']},
  {id:'trust', when:'faith0', at:'09:12 · QA desk', who:'arjun', text:'Mujhe tum par bharosa hai. Dikhao.'},
  {id:'logs', when:'faith0', at:'Saboot 02 · Access log', who:'neha', text:'Dekho, raat ke 2:40. Login tumhara hai, par access card Rocky ka.'},
  {id:'reject', when:'faith1', at:'09:12 · QA desk', who:'arjun', text:'Ab help karne aayi ho?'},
  {id:'gone', when:'faith1', at:'09:13 · QA desk', who:'office', text:'Neha pen drive jeb mein rakh leti hai. Screen par ab bhi zero hai.'},
  {id:'shared', when:'password0', at:'09:35 · Washroom', who:'rocky', text:'Bro, woh password jo tune diya tha… usse main hi login hua tha.'},
  {id:'stolen', when:'password1', at:'09:35 · Washroom', who:'rocky', text:'Tune mana kiya tha. Maine monitor ke neeche wali parchi se padh liya tha.'},
  {id:'confess', at:'09:36 · Washroom', who:'rocky', text:'Khanna sir ne kaha tha bas ek file badalni hai. Demo thoda atkega, blame tujh pe aayega.'},
  {id:'emi', at:'09:37 · Washroom', who:'rocky', text:'Poora data udd jaayega, mujhe nahi pata tha. Meri EMI hai, bro.'},
  {id:'empty', at:'10:00 · Client demo', who:'screen', text:'0 records found.\n\nClient laptop band karta hai. Khanna ke haath mein Friday ki tareekh wala letter hai.'},
  {id:'fired', at:'10:02 · Poore floor ke saamne', who:'khanna', text:'Ye hai humari family ka nalayak beta! Arjun, YOU ARE FIRED.'},
  {id:'object', at:'10:02 · Conference room', who:'arjun', text:'Sir, ek minute, meri baat toh…'},
  {id:'hr', at:'10:02 · Conference room', who:'khanna', text:'HR se baat karo.'},
  {id:'offline', at:'10:02 · Conference room', who:'priya', text:'Let’s take this offline.'},
  {id:'choice', at:'10:03 · Incoming call', who:'papa', text:'Phone baj raha hai. Ek haath mein box hai. Doosre mein Papa ka call.', options:['Walk Away', 'Fight Back']},
  {id:'confront', at:'10:04 · Box neeche rakha', who:'arjun', text:'Aaj meri baat poori hogi, sir.', task:'confront'},
  {id:'family', at:'Final boss · Boardroom', who:'khanna', text:'Beta, hum family hain.'},
  {id:'arena', at:'Final boss · Boardroom', who:'office', text:'Khanna ne tie dheeli ki. Coat ki silai khul gayi. Sabne kursiyaan hata di hain. Kisi ke paas popcorn bhi hai.', options:['Fight shuru karo']},
]
export const endings: Record<'walk'|'win'|'lose', Scene[]> = {
  walk:[
    {id:'box', at:'Lift · Ground floor', who:'office', text:'Ek mug. Maa ki photo. Ek sookha plant. Arjun ne sab box mein rakh liya. Lift band ho gayi.'},
    {id:'draft', at:'Papa · Unsent', who:'arjun', text:'Papa, ek baat batani thi…'},
    {id:'walk', at:'Ending 01', who:'office', text:'Har kahani mein hero ladta nahi. Aur woh bhi theek hai.'},
  ],
  win:[
    {id:'cooler', at:'Boardroom · Knockout', who:'office', text:'Khanna water cooler mein ulte latke hain. Sharma ji apron utaarte hain. Neeche suit hai. Purani photo ka doosra chehra mil gaya.'},
    {id:'shares', at:'Co-founder · 51% shares', who:'sharma', text:'Woh message maine bheja tha. Company ka ikyavan pratishat aaj bhi mera hai.'},
    {id:'promote', at:'Co-founder · 51% shares', who:'sharma', text:'Mujhe aisa aadmi chahiye tha jo sirf kaam nahi, awaaz bhi rakhe. Aaj se boss tum.'},
    {id:'boss', at:'Papa · Connected', who:'arjun', text:'Papa, Manager nahi… Boss ban gaya.'},
    {id:'sync', at:'19:00 · Team chat', who:'arjun', text:'Quick call? Bas 5 minute.'},
    {id:'stare', at:'19:00 · Seen by Neha', who:'neha', text:'…'},
    {id:'win', at:'Ending 02 · Season 2?', who:'phone', text:'Friday se pehle tumhe nikaalne ka plan ban chuka hai.'},
  ],
  lose:[
    {id:'gate', at:'Main gate', who:'office', text:'Khanna ne Arjun ko box samet bahar nikaal diya. Neha ne apna ID card table pe rakh diya. Phir Golu ne bhi.'},
    {id:'two', at:'Main gate · Do chai', who:'sharma', text:'Haar gaye? Achha hai. Pehli company maine bhi haar kar hi banayi thi.'},
    {id:'lose', at:'Ending 03', who:'office', text:'Naukri gayi. Izzat nahi.'},
  ],
}

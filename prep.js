/* Priprema za konzulat (serbische Fassung des Konsulats-Trainings aus MagyarApp): Lebenslauf (önéletrajz), Konsul-Fragen, Diktat & Schreiben, Lesen, Grammatik, Handschrift, Unterlagen.
   Läuft neben dem Lernweg (nicht gesperrt). Persönliche Daten bleiben nur im Speicher des Geräts (S.cv), nie im Code.
   Alle Oberflächentexte stehen in PT – so lässt sich das Modul leicht in die Schwester-Apps übertragen. */
"use strict";

const PT = {
  hub: "Priprema za konzulat", hubSub: "Biografija, pitanja konzula, pisanje, čitanje, gramatika",
  hubIntro: "U konzulatu moraš da govoriš, čitaš i pišeš. Konzul čita tvoju rukom pisanu biografiju i postavlja pitanja o njoj. Ovde vežbaš baš to.",
  hubTutor: "Iskreno: aplikacija ne zamenjuje profesora. Najbolje je uz nju imati online tutora koji priprema ljude za razgovor za državljanstvo – aplikacija je za svakodnevnu vežbu između časova.",
  strict: "Režim ispita (strogo)", strictInfo: "Bez rešenja unapred, akcenti se uvek računaju, izgovor mora biti tačniji. Kao kod konzula.",
  cv: "Moja biografija", cvSub: "Unesi svoje podatke – aplikacija piše biografiju na mađarskom",
  interview: "Razgovor s konzulom", interviewSub: "Pitanja o tvojoj biografiji i o Mađarskoj – odgovaraš na mađarskom",
  dict: "Diktat", dictSub: "Slušaj i piši tačno – akcenti se računaju",
  write: "Biografija napamet", writeSub: "Rečenicu po rečenicu, iz glave",
  read: "Čitanje", readSub: "Čitaj tekstove i odgovaraj na pitanja",
  gram: "Gramatika", gramSub: "Nastavci, konjugacija, prošlo vreme, pripadnost",
  hand: "Provera rukopisa", handSub: "Piši na papiru, slikaj, proveri",
  docs: "Moja dokumenta", docsSub: "Izvodi i prevodi – štikliraj",
  needCv: "Prvo unesi svoju biografiju – onda te konzul može pitati o njoj.",
  best: "Najbolji rezultat: ",
};

// ---------- Ungarische Bausteine ----------
const HU_MONTHS = ["január", "február", "március", "április", "május", "június", "július", "augusztus", "szeptember", "október", "november", "december"];
// Tagesendung im Datum: 1-jén, 2-án, 3-án, 4-én … 11-én, 20-án, 21-jén, 30-án, 31-jén
function huDaySuf(d) {
  if (d === 11) return "-én";
  const u = d % 10;
  if (!u) return d === 10 ? "-én" : "-án";
  return { 1: "-jén", 2: "-án", 3: "-án", 4: "-én", 5: "-én", 6: "-án", 7: "-én", 8: "-án", 9: "-én" }[u];
}
function huDate(iso, withSuf) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); if (!m) return "";
  const d = +m[3];
  return m[1] + ". " + HU_MONTHS[+m[2] - 1] + " " + d + (withSuf ? huDaySuf(d) : ".");
}
// Jahr + „in“: 1985-ben, 1990-ben, 1980-ban, 1900-ban, 2000-ben (richtet sich nach dem letzten gesprochenen Zahlwort)
function huYearIn(y) {
  y = parseInt(y, 10); if (!y) return "";
  const u = y % 10, t = Math.floor(y / 10) % 10, hd = Math.floor(y / 100) % 10;
  const U = { 1: "ben", 2: "ben", 3: "ban", 4: "ben", 5: "ben", 6: "ban", 7: "ben", 8: "ban", 9: "ben" };
  const TT = { 1: "ben", 2: "ban", 3: "ban", 4: "ben", 5: "ben", 6: "ban", 7: "ben", 8: "ban", 9: "ben" };
  return y + "-" + (u ? U[u] : t ? TT[t] : hd ? "ban" : "ben");
}
// Ort + „in“ nach Vokalharmonie: Berlinben, Hamburgban, Szabadka → Szabadkában. Ungarische Orte haben oft -on/-en (Budapesten) → Feld bleibt änderbar.
function huIn(place) {
  const p = String(place || "").trim(); if (!p) return "";
  const low = p.toLowerCase();
  if (/a$/.test(low)) return p.slice(0, -1) + "ában";
  if (/e$/.test(low)) return p.slice(0, -1) + "ében";
  const vs = low.match(/[aáoóuúeéöőüűiíä]/g) || [];
  for (let i = vs.length - 1; i >= 0; i--) {
    if (/[aáoóuú]/.test(vs[i])) return p + "ban";
    if (/[eéöőüűä]/.test(vs[i])) return p + "ben";
  }
  return p + "ben";
}
const HU_NUMW = ["", "Egy", "Két", "Három", "Négy", "Öt", "Hat", "Hét", "Nyolc", "Kilenc"];
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function huList(arr) { return arr.length <= 1 ? (arr[0] || "") : arr.slice(0, -1).join(", ") + " és " + arr[arr.length - 1]; }

const CV_COUNTRIES = [["Szerbia", "Szerbiában", "Srbija"], ["Jugoszlávia", "Jugoszláviában", "Jugoslavija"], ["Németország", "Németországban", "Nemačka"], ["Magyarország", "Magyarországon", "Mađarska"], ["Ausztria", "Ausztriában", "Austrija"],
  ["Svájc", "Svájcban", "Švajcarska"], ["Horvátország", "Horvátországban", "Hrvatska"], ["Bosznia-Hercegovina", "Bosznia-Hercegovinában", "Bosna i Hercegovina"], ["Montenegró", "Montenegróban", "Crna Gora"], ["Románia", "Romániában", "Rumunija"]];
const CV_JOBS = [["", "– izaberi –"], ["mérnök", "inženjer"], ["építőmérnök", "građevinski inženjer"], ["építőmunkás", "građevinski radnik"], ["értékesítési vezető", "šef prodaje"], ["ügyvezető igazgató", "direktor"], ["kereskedő", "trgovac"],
  ["informatikus", "informatičar"], ["könyvelő", "knjigovođa"], ["tanár", "nastavnik"], ["orvos", "lekar"], ["ápoló", "medicinski tehničar"], ["szakács", "kuvar"],
  ["sofőr", "vozač"], ["villanyszerelő", "električar"], ["vállalkozó", "preduzetnik"], ["nyugdíjas", "penzioner"], ["diák", "učenik, student"], ["*", "drugo zanimanje (upiši na mađarskom)"]];
const CV_DEGREES = [["", "– izaberi –"], ["érettségi", "srednja škola (matura)"], ["szakmunkás-bizonyítvány", "stručna škola / zanat"], ["főiskolai diploma", "viša škola"], ["egyetemi diploma", "fakultet"], ["általános iskola", "osnovna škola"]];
const CV_STATUS = { m: [["", "– izaberi –"], ["Nős vagyok.", "oženjen"], ["Nőtlen vagyok.", "neoženjen"], ["Elvált vagyok.", "razveden"], ["Özvegy vagyok.", "udovac"]],
  f: [["", "– izaberi –"], ["Férjnél vagyok.", "udata"], ["Hajadon vagyok.", "neudata"], ["Elvált vagyok.", "razvedena"], ["Özvegy vagyok.", "udovica"]] };
const CV_LANGS = [["angolul", "engleski"], ["németül", "nemački"], ["oroszul", "ruski"], ["horvátul", "hrvatski"], ["franciául", "francuski"], ["olaszul", "italijanski"], ["spanyolul", "španski"], ["szerbül", "srpski"]];
const CV_NATIVE = [["szerb", "srpski"], ["magyar", "mađarski"], ["horvát", "hrvatski"], ["német", "nemački"]];
const CV_HOBBIES = [["olvasni", "čitanje"], ["utazni", "putovanja"], ["főzni", "kuvanje"], ["sportolni", "sport"], ["futni", "trčanje"], ["kerékpározni", "vožnja bicikla"], ["úszni", "plivanje"],
  ["túrázni", "planinarenje"], ["zenét hallgatni", "slušanje muzike"], ["a családommal lenni", "vreme s porodicom"], ["focizni", "fudbal"], ["kertészkedni", "rad u bašti"], ["horgászni", "pecanje"]];

function cv() { return S.cv || (S.cv = { country: "Szerbia", native: "szerb", langs: [], hobbies: [] }); }
function cvPlaceIn(k) { const c = cv(); return c[k + "In"] || huIn(c[k]); }
function cvJob() { const c = cv(); return c.job === "*" ? (c.jobOwn || "").trim() : c.job || ""; }
function cvCountryIn() { const r = CV_COUNTRIES.find(x => x[0] === cv().country); return r ? r[1] : ""; }

// Lebenslauf als Satzliste {hu, de, key}; key verknüpft die Sätze mit den Konsul-Fragen
function cvSentences() {
  const c = cv(), out = [], add = (key, hu, de) => { if (hu) out.push({ key, hu, de }); };
  const name = [c.fam, c.given].filter(Boolean).join(" ");
  if (name) add("name", name + " vagyok.", "Ja sam " + [c.given, c.fam].filter(Boolean).join(" ") + ".");
  if (c.bday && c.bplace) add("born", huDate(c.bday, true) + " születtem " + cvPlaceIn("bplace") + (cvCountryIn() ? ", " + cvCountryIn() : "") + ".", "Rođen/a sam " + c.bday.split("-").reverse().join(".") + ". u mestu " + c.bplace + ".");
  if (c.mother || c.father) add("parents", [c.mother ? "Édesanyám neve " + c.mother : "", c.father ? "édesapám neve " + c.father : ""].filter(Boolean).join(", ").replace(/^é/, "É") + ".", cap1([c.mother ? "moja majka se zove " + c.mother : "", c.father ? "moj otac se zove " + c.father : ""].filter(Boolean).join(", ")) + ".");
  if (c.motherYear && c.motherPlace) add("motherBorn", "Édesanyám " + huYearIn(c.motherYear) + " született " + cvPlaceIn("motherPlace") + ".", "Moja majka je rođena " + c.motherYear + ". u mestu " + c.motherPlace + ".");
  if (c.gf) add("gf", !c.gfYear && !c.gfPlace ? "Nagyapám neve " + c.gf + "." : "Nagyapám, " + c.gf + ", " + (c.gfYear ? huYearIn(c.gfYear) + " " : "") + "született" + (c.gfPlace ? " " + cvPlaceIn("gfPlace") : "") + ".", "Moj deda " + c.gf + " je rođen" + (c.gfYear ? " " + c.gfYear + "." : "") + (c.gfPlace ? " u mestu " + c.gfPlace : "") + ".");
  if (c.ggf) add("ggf", !c.ggfYear && !c.ggfPlace ? "Dédapám neve " + c.ggf + "." : "Dédapám, " + c.ggf + ", " + (c.ggfYear ? huYearIn(c.ggfYear) + " " : "") + "született" + (c.ggfPlace ? " " + cvPlaceIn("ggfPlace") : "") + ".", "Moj pradeda " + c.ggf + " je rođen" + (c.ggfYear ? " " + c.ggfYear + "." : "") + (c.ggfPlace ? " u mestu " + c.ggfPlace : "") + ".");
  if (c.ggf || c.gf) add("roots", (c.citizen ? (c.ggf ? "Dédapám" : "Nagyapám") + " magyar állampolgár volt" : (c.ggf ? "Dédapám" : "Nagyapám") + " magyar származású volt") + ", ezért a családom magyar gyökerekkel rendelkezik.",
    "Moj " + (c.ggf ? "pradeda" : "deda") + (c.citizen ? " je bio mađarski državljanin" : " je bio mađarskog porekla") + ", zato moja porodica ima mađarske korene.");
  if (c.degree) add("school", "Iskolai végzettségem: " + c.degree + ".", "Moje obrazovanje: " + (CV_DEGREES.find(x => x[0] === c.degree) || ["", ""])[1] + ".");
  const job = cvJob();
  if (job) add("job", job === "nyugdíjas" ? "Nyugdíjas vagyok." : job === "diák" ? "Diák vagyok." : cap1(job) + "ként dolgozom" + (c.company ? " egy " + c.company + " cégnél" : "") + ".",
    "Radim kao " + ((CV_JOBS.find(x => x[0] === c.job) || ["", job])[1]) + (c.company ? " u firmi (" + c.company + ")" : "") + ".");
  if (c.live) add("live", (c.liveSince ? c.liveSince + " óta " : "Jelenleg ") + cvPlaceIn("live") + " élek.", "Trenutno živim u mestu " + c.live + (c.liveSince ? ", od " + c.liveSince + "." : "") + ".");
  if (c.status) add("status", c.status + (c.partner ? " " + (S.gender === "f" ? "A férjem" : "A feleségem") + " neve " + c.partner + "." : ""), "Bračno stanje: " + ((CV_STATUS[S.gender === "f" ? "f" : "m"].find(x => x[0] === c.status) || ["", ""])[1]) + (c.partner ? ", supružnik: " + c.partner : "") + ".");
  if (c.kids !== undefined && c.kids !== "") add("kids", +c.kids ? (HU_NUMW[+c.kids] || c.kids) + " gyermekem van." : "Nincs gyermekem.", +c.kids === 1 ? "Imam jedno dete." : +c.kids ? "Broj dece: " + c.kids + "." : "Nemam dece.");
  if (c.native) add("langs", "Az anyanyelvem a " + c.native + "." + (c.langs && c.langs.length ? " Beszélek " + huList(c.langs) + " is." : "") + " Most magyarul tanulok.",
    "Moj maternji jezik je " + ((CV_NATIVE.find(x => x[0] === c.native) || ["", ""])[1]) + "." + (c.langs && c.langs.length ? " Govorim i " + c.langs.map(l => (CV_LANGS.find(x => x[0] === l) || ["", l])[1]).join(", ") + "." : "") + " Sada učim mađarski.");
  if (c.hobbies && c.hobbies.length) add("hobby", "Szabadidőmben szeretek " + huList(c.hobbies) + ".", "U slobodno vreme volim: " + c.hobbies.map(x => (CV_HOBBIES.find(y => y[0] === x) || ["", x])[1]).join(", ") + ".");
  if (out.length >= 3) add("why", "Szeretném megkapni a magyar állampolgárságot, mert fontos számomra a családom magyar öröksége, a magyar nyelv és a kultúra.",
    "Želim mađarsko državljanstvo jer su mi važni mađarsko nasleđe moje porodice, jezik i kultura.");
  return out;
}
function cvText() {
  const c = cv(), s = cvSentences(); if (!s.length) return "";
  const today = new Date(), iso = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
  return "Önéletrajz\n\n" + s.map(x => x.hu).join(" ") + "\n\n" + (c.live ? c.live + ", " : "") + huDate(iso) + "\n" + [c.fam, c.given].filter(Boolean).join(" ");
}

// ---------- Konsul-Fragen ----------
const CV_QUESTIONS = { name: ["Hogy hívják?", "Kako se zovete?"], born: ["Mikor és hol született?", "Kada i gde ste rođeni?"], parents: ["Hogy hívják a szüleit?", "Kako se zovu Vaši roditelji?"],
  motherBorn: ["Hol született az édesanyja?", "Gde je rođena Vaša majka?"], gf: ["Mikor született a nagyapja?", "Kada je rođen Vaš deda?"], ggf: ["Ki volt a dédapja?", "Ko je bio Vaš pradeda?"],
  roots: ["Miért kéri a magyar állampolgárságot? Ki volt magyar a családjában?", "Zašto tražite državljanstvo? Ko je u Vašoj porodici bio Mađar?"],
  school: ["Mi az iskolai végzettsége?", "Koje je Vaše obrazovanje?"], job: ["Mi a foglalkozása?", "Šta ste po zanimanju?"], live: ["Hol él jelenleg?", "Gde trenutno živite?"],
  status: ["Házas?", "Da li ste u braku?"], kids: ["Van gyermeke?", "Imate li dece?"], langs: ["Milyen nyelveken beszél?", "Koje jezike govorite?"],
  hobby: ["Mit csinál a szabadidejében?", "Šta radite u slobodno vreme?"], why: ["Miért szeretne magyar állampolgár lenni?", "Zašto želite da postanete mađarski državljanin?"] };
const GENERAL_QA = [
  ["Mi Magyarország fővárosa?", "Koji je glavni grad Mađarske?", "Magyarország fővárosa Budapest."],
  ["Ki volt az első magyar király?", "Ko je bio prvi mađarski kralj?", "Az első magyar király Szent István volt."],
  ["Mit ünneplünk augusztus huszadikán?", "Šta slavimo 20. avgusta?", "Az államalapítást és Szent István királyt ünnepeljük."],
  ["Mit ünneplünk március tizenötödikén?", "Šta slavimo 15. marta?", "Az ezernyolcszáznegyvennyolcas forradalmat és szabadságharcot."],
  ["Mire emlékezünk október huszonharmadikán?", "Čega se sećamo 23. oktobra?", "Az ezerkilencszázötvenhatos forradalomra."],
  ["Ki írta a magyar Himnuszt?", "Ko je napisao mađarsku himnu?", "A Himnuszt Kölcsey Ferenc írta."],
  ["Milyen színű a magyar zászló?", "Koje boje ima mađarska zastava?", "A magyar zászló piros, fehér és zöld."],
  ["Melyik a legnagyobb tó Magyarországon?", "Koje je najveće jezero u Mađarskoj?", "A legnagyobb tó a Balaton."],
  ["Melyik folyó folyik át Budapesten?", "Koja reka teče kroz Budimpeštu?", "Budapesten a Duna folyik át."],
  ["Mi a magyar pénz neve?", "Kako se zove mađarski novac?", "A magyar pénz neve forint."],
  ["Hány éve tanul magyarul?", "Koliko dugo učite mađarski?", "Körülbelül egy éve tanulok magyarul."],
  ["Járt már Magyarországon?", "Da li ste već bili u Mađarskoj?", "Igen, már többször jártam Magyarországon."],
];
function interviewPool() {
  const own = cvSentences().filter(x => CV_QUESTIONS[x.key]).map(x => ({ q: CV_QUESTIONS[x.key][0], qde: CV_QUESTIONS[x.key][1], a: x.hu, ade: x.de }));
  const gen = GENERAL_QA.map(g => ({ q: g[0], qde: g[1], a: g[2], ade: "" }));
  // eigene Fragen zuerst (wie beim echten Gespräch), allgemeine gemischt dazwischen
  return own.length ? shuffle(own).slice(0, 7).concat(shuffle(gen).slice(0, 3)) : shuffle(gen).slice(0, 8);
}

// ---------- Lesetexte ----------
const READINGS = [
  { lvl: "A2", title: "Budapest", de: "Budimpešta je glavni grad Mađarske. Grad se sastoji od Bude i Pešte, koje razdvaja Dunav. Najpoznatiji most je Lančani most. U Budi su Tvrđava i Ribarska tvrđava, u Pešti zgrada Parlamenta. U Budimpešti živi oko 1,7 miliona ljudi.",
    text: "Budapest Magyarország fővárosa. A város két részből áll: Budából és Pestből. A kettőt a Duna választja el. A legismertebb híd a Lánchíd. Budán van a Budai Vár és a Halászbástya, Pesten pedig az Országház, ahol a parlament ülésezik. Budapesten körülbelül 1,7 millió ember él.",
    qs: [["Melyik folyó folyik át Budapesten?", "Koja reka teče kroz Budimpeštu?", ["A Duna", "A Tisza", "A Balaton", "A Dráva"]],
      ["Hol ülésezik a parlament?", "Gde zaseda parlament?", ["Az Országházban", "A Halászbástyán", "A Lánchídon", "A Budai Várban"]],
      ["Hány ember él Budapesten?", "Koliko ljudi živi u Budimpešti?", ["Körülbelül 1,7 millió", "Körülbelül 17 millió", "Körülbelül 170 ezer", "Körülbelül 10 millió"]]] },
  { lvl: "B1", title: "Levél a konzulátustól", de: "Pismo iz konzulata: poziv na lični razgovor u vezi sa zahtevom za pojednostavljeni prijem u državljanstvo. Poneti: pasoš, izvod iz matične knjige rođenih i biografiju svojeručno napisanu na mađarskom. Dokumenta u overenom prevodu na mađarski.",
    text: "Tisztelt Ügyfelünk! Értesítjük, hogy egyszerűsített honosítási kérelmével kapcsolatban személyes meghallgatásra hívjuk. Kérjük, hozza magával az útlevelét, a születési anyakönyvi kivonatát és a saját kezűleg, magyar nyelven írt önéletrajzát. Az idegen nyelvű iratokat hiteles magyar fordításban kell benyújtani. Tisztelettel: a Konzulátus",
    qs: [["Mire hívják az ügyfelet?", "Na šta je pozvan podnosilac zahteva?", ["Személyes meghallgatásra", "Nyelvvizsgára", "Orvosi vizsgálatra", "Állásinterjúra"]],
      ["Hogyan kell megírni az önéletrajzot?", "Kako mora biti napisana biografija?", ["Saját kézzel, magyarul", "Számítógépen, németül", "Angolul", "Nem kell önéletrajz"]],
      ["Hogyan kell benyújtani az idegen nyelvű iratokat?", "Kako se predaju dokumenta na stranom jeziku?", ["Hiteles magyar fordításban", "Saját fordításban", "Angol fordításban", "Fordítás nélkül"]]] },
  { lvl: "B1", title: "Nemzeti ünnepek", de: "Mađarska ima tri državna praznika: 15. mart (revolucija 1848/49), 20. avgust (osnivanje države, kralj Sveti Stefan, uveče vatromet u Budimpešti), 23. oktobar (revolucija 1956). Tih dana se ističe crveno-belo-zelena zastava.",
    text: "Magyarországon három nemzeti ünnep van. Március 15-én az 1848–49-es forradalomra és szabadságharcra emlékezünk. Augusztus 20-án Szent István királyt és az államalapítást ünnepeljük; este Budapesten nagy tűzijáték van. Október 23-án az 1956-os forradalomra emlékezünk. Ezeken a napokon sok helyen kitűzik a piros-fehér-zöld zászlót.",
    qs: [["Mit ünneplünk augusztus 20-án?", "Šta slavimo 20. avgusta?", ["Az államalapítást és Szent Istvánt", "Az 1956-os forradalmat", "Az 1848-as forradalmat", "Az újévet"]],
      ["Mikor emlékezünk az 1956-os forradalomra?", "Kada se sećamo revolucije 1956?", ["Október 23-án", "Március 15-én", "Augusztus 20-án", "December 24-én"]],
      ["Mi van augusztus 20-án este Budapesten?", "Šta ima 20. avgusta uveče u Budimpešti?", ["Tűzijáték", "Futóverseny", "Karácsonyi vásár", "Választás"]]] },
  { lvl: "B1", title: "A magyar nyelv", de: "Mađarski nije srodan jezicima susednih zemalja. Pripada ugrofinskoj porodici jezika; najbliži rođaci su hantijski i mansijski. Nema gramatičkog roda: „ő“ znači on i ona. Na reči se dodaju mnogi nastavci. Oko 13 miliona ljudi govori mađarski.",
    text: "A magyar nyelv nem rokona a szomszédos országok nyelveinek. A finnugor nyelvcsaládhoz tartozik, legközelebbi rokonai a hanti és a manysi nyelv. A magyarban nincs nyelvtani nem: az „ő” szó jelenthet férfit és nőt is. A szavak végéhez sok toldalékot illesztünk, például: ház, házban, házból, házunkban. Világszerte körülbelül 13 millió ember beszél magyarul.",
    qs: [["Melyik nyelvcsaládhoz tartozik a magyar?", "Kojoj porodici jezika pripada mađarski?", ["A finnugorhoz", "A szlávhoz", "A germánhoz", "Az újlatinhoz"]],
      ["Mit jelenthet az „ő” szó?", "Šta može da znači reč „ő“?", ["Férfit és nőt is", "Csak férfit", "Csak nőt", "Csak gyereket"]],
      ["Hány ember beszél magyarul a világon?", "Koliko ljudi u svetu govori mađarski?", ["Körülbelül 13 millió", "Körülbelül 3 millió", "Körülbelül 130 millió", "Körülbelül 1 millió"]]] },
  { lvl: "B2", title: "A Himnusz", de: "Tekst mađarske himne napisao je Ferenc Kelčei 1823, muziku je komponovao Ferenc Erkel 1844. Prvi stih glasi „Isten, áldd meg a magyart“ (Bože, blagoslovi Mađara). Peva se na zvaničnim svečanostima, i posle zakletve za državljanstvo.",
    text: "A magyar Himnusz szövegét Kölcsey Ferenc írta 1823-ban, zenéjét Erkel Ferenc szerezte 1844-ben. A vers teljes címe: „Hymnus, a magyar nép zivataros századaiból”. A Himnusz első sora így hangzik: „Isten, áldd meg a magyart”. Hivatalos ünnepségeken, például az állampolgársági eskü után is, elénekelik.",
    qs: [["Ki írta a Himnusz szövegét?", "Ko je napisao tekst himne?", ["Kölcsey Ferenc", "Erkel Ferenc", "Petőfi Sándor", "Szent István"]],
      ["Ki szerezte a Himnusz zenéjét?", "Ko je komponovao muziku?", ["Erkel Ferenc", "Kölcsey Ferenc", "Liszt Ferenc", "Bartók Béla"]],
      ["Hogyan kezdődik a Himnusz?", "Kako počinje himna?", ["„Isten, áldd meg a magyart”", "„Talpra magyar, hí a haza”", "„Hazádnak rendületlenül”", "„Szép vagy, gyönyörű vagy, Magyarország”"]]] },
  { lvl: "B2", title: "Az eskü", de: "Poslednji korak pojednostavljenog prijema u državljanstvo je zakletva ili svečano obećanje. Na svečanosti novi državljanin naglas izgovara tekst i potpisuje ispravu. Zatim dobija uverenje o prijemu u državljanstvo, postaje mađarski državljanin i može da zatraži mađarski pasoš.",
    text: "Az egyszerűsített honosítás utolsó lépése az állampolgársági eskü vagy fogadalom. Az ünnepségen az új állampolgár hangosan elmondja az eskü szövegét, majd aláírja az okiratot. Ezután megkapja a honosítási okiratot. Ezzel magyar állampolgár lesz, és kérheti a magyar útlevelet.",
    qs: [["Mi az egyszerűsített honosítás utolsó lépése?", "Koji je poslednji korak?", ["Az eskü vagy fogadalom", "A nyelvvizsga", "Az orvosi vizsgálat", "A költözés Magyarországra"]],
      ["Mit kap az új állampolgár az eskü után?", "Šta dobija novi državljanin posle zakletve?", ["A honosítási okiratot", "Egy lakást", "Egy autót", "Egy diplomát"]],
      ["Mit kérhet ezután?", "Šta posle toga može da zatraži?", ["Magyar útlevelet", "Nyugdíjat", "Ösztöndíjat", "Munkanélküli segélyt"]]] },
];

// ---------- Grammatik (Auswahlaufgaben, erste Option = richtig) ----------
const GRAMMAR = [
  { id: "hol", title: "Gde? -ban / -ben", rule: "„U“ na pitanje <b>Gde? (Hol?)</b>: <b>-ban</b> posle tamnih samoglasnika (a, o, u), <b>-ben</b> posle svetlih (e, i, ö, ü). Ako se reč završava na -a/-e, samoglasnik se produžava: iskola → isko<b>lá</b>ban. Izuzetak: Mađarska i većina mađarskih gradova dobijaju <b>-on / -en / -ön</b>: Magyarország<b>on</b>, Budapest<b>en</b>, Szabadká<b>n</b>.",
    items: [["u kući (ház)", "házban", "házben", "házba"], ["u bašti (kert)", "kertben", "kertban", "kertbe"], ["u školi (iskola)", "iskolában", "iskolaban", "iskolába"],
      ["u sobi (szoba)", "szobában", "szobaben", "szobába"], ["u autu (autó)", "autóban", "autóben", "autón"], ["u restoranu (étterem)", "étteremben", "étteremban", "étterembe"],
      ["u gradu (város)", "városban", "városben", "városba"], ["u Srbiji (Szerbia)", "Szerbiában", "Szerbiaban", "Szerbián"],
      ["u Mađarskoj (Magyarország)", "Magyarországon", "Magyarországban", "Magyarországben", "Mađarska je izuzetak: Magyarországon."], ["u Budimpešti", "Budapesten", "Budapestben", "Budapestban", "Mađarski gradovi uglavnom sa -on/-en/-ön."],
      ["u Beogradu (Belgrád)", "Belgrádban", "Belgrádben", "Belgrádon"], ["u Beču (Bécs)", "Bécsben", "Bécsban", "Bécsen"], ["u kancelariji (hivatal)", "hivatalban", "hivatalben", "hivatalon"]] },
  { id: "hova", title: "Kuda? Odakle? -ba/-be, -ból/-ből", rule: "<b>Kuda? (Hová?)</b> → <b>-ba / -be</b> (iskolába). <b>Odakle? (Honnan?)</b> → <b>-ból / -ből</b> (Szerbiából). Kod Mađarske i mađarskih gradova: kuda <b>-ra/-re</b> (Budapestre), odakle <b>-ról/-ről</b>.",
    items: [["Idem u školu: Megyek az ___.", "iskolába", "iskolában", "iskolából"], ["Dolazim s posla: Jövök a ___.", "munkából", "munkába", "munkában"],
      ["Došao sam iz Srbije: ___ jöttem.", "Szerbiából", "Szerbiába", "Szerbiában"], ["Sutra putujem u Budimpeštu: Holnap ___ utazom.", "Budapestre", "Budapestbe", "Budapestben", "Mađarski gradovi: kuda = -ra/-re."],
      ["Stavljam to u torbu: Beteszem a ___.", "táskába", "táskában", "táskából"], ["Izlazim iz kuće: Kijövök a ___.", "házból", "házba", "házban"],
      ["Putujem u Beč: ___ utazom.", "Bécsbe", "Bécsben", "Bécsre"], ["Selim se u Mađarsku: ___ költözöm.", "Magyarországra", "Magyarországba", "Magyarországon"],
      ["Idemo u restoran: Az ___ megyünk.", "étterembe", "étteremben", "étteremből"], ["Došao sam iz Novog Sada (Újvidék): ___ jöttem.", "Újvidékről", "Újvidékből", "Újvidékre"]] },
  { id: "jelen", title: "Sadašnje vreme: ja, ti, on …", rule: "Neodređena konjugacija: én beszél<b>ek</b>, te beszél<b>sz</b>, ő beszél, mi beszél<b>ünk</b>, ti beszél<b>tek</b>, ők beszél<b>nek</b>. Tamni samoglasnici: tanul<b>ok</b>, tanul<b>sz</b>, tanul, tanul<b>unk</b>, tanul<b>tok</b>, tanul<b>nak</b>. Glagoli na -ik: én dolgoz<b>om</b>, ő dolgoz<b>ik</b>.",
    items: [["(én) beszél – ___ magyarul.", "Beszélek", "Beszélsz", "Beszél"], ["(te) tanul – Te is ___ magyarul?", "tanulsz", "tanulok", "tanultok"], ["(ő) lakik – Ő Belgrádban ___.", "lakik", "laksz", "laknak"],
      ["(mi) dolgozik – Mi egy cégnél ___.", "dolgozunk", "dolgozom", "dolgoznak"], ["(ti) ír – Ti levelet ___.", "írtok", "írunk", "írsz"], ["(ők) él – A szüleim Szerbiában ___.", "élnek", "élünk", "éltek"],
      ["(én) olvas – Esténként ___.", "olvasok", "olvasol", "olvasunk"], ["(én) dolgozik – Belgrádban ___.", "dolgozom", "dolgozik", "dolgozol", "Glagol na -ik: én → -om/-em/-öm."],
      ["(ők) tanul – A gyerekek ___.", "tanulnak", "tanulunk", "tanultok"], ["(mi) ért – Mi ezt nem ___.", "értjük", "értek", "értetek", "Određen objekat „ezt“ → értjük."],
      ["(én) megy – Holnap Budapestre ___.", "megyek", "megy", "mész"], ["(te) van – Hogy ___?", "vagy", "van", "vagyok"]] },
  { id: "def", n: 2, title: "Određena ili neodređena?", rule: "Neodređen objekat (neka kuća, nešto, bez objekta) → <b>neodređena</b> konjugacija: lát<b>ok</b> egy házat. Određen objekat (ta kuća, imena, „Vaš pasoš“, ezt/azt) → <b>određena</b> konjugacija: lát<b>om</b> a házat. U srpskom ova razlika ne postoji – zato je treba posebno vežbati.",
    items: [["Vidim (neku) kuću: ___ egy házat.", "Látok", "Látom"], ["Vidim tu kuću: ___ a házat.", "Látom", "Látok"], ["Čitam (neku) knjigu: ___ egy könyvet.", "Olvasok", "Olvasom"],
      ["Čitam tu knjigu: ___ a könyvet.", "Olvasom", "Olvasok"], ["Poznajem Petera: ___ Pétert.", "Ismerem", "Ismerek", "Imena su uvek određena."], ["Volim mađarsku muziku: ___ a magyar zenét.", "Szeretem", "Szeretek"],
      ["Molim jednu kafu: ___ egy kávét.", "Kérek", "Kérem"], ["Molim Vaš pasoš: ___ az útlevelét.", "Kérem", "Kérek", "Pripadnost (Vaš pasoš) → određeno."], ["Ne razumem pitanje: Nem ___ a kérdést.", "értem", "értek"],
      ["Pišem (neko) pismo: ___ egy levelet.", "Írok", "Írom"], ["Učim mađarski jezik: ___ a magyar nyelvet.", "Tanulom", "Tanulok"], ["Govorim mađarski: ___ magyarul.", "Beszélek", "Beszélem", "„magyarul“ nije objekat → neodređeno."]] },
  { id: "mult", title: "Prošlo vreme", rule: "Prošlo vreme sa <b>-t / -tt</b>: születtem (rodio sam se), éltem (živeo sam), tanultam (učio sam), dolgoztam (radio sam). On/ona: született, élt, tanult, dolgozott. Za biografiju ti najviše treba oblik za „ja“.",
    items: [["(én) születik – 1975-ben ___.", "születtem", "születek", "született"], ["(én) él – Tíz évig Újvidéken ___.", "éltem", "élek", "élt"], ["(én) tanul – Egy évig ___ magyarul.", "tanultam", "tanulok", "tanult"],
      ["(ő) születik – Nagyapám 1930-ban ___.", "született", "születtem", "születik"], ["(én) dolgozik – Öt évig egy német cégnél ___.", "dolgoztam", "dolgozom", "dolgozott"],
      ["(mi) lakik – Régen Szabadkán ___.", "laktunk", "lakunk", "lakott"], ["(ők) költözik – A szüleim 1990-ben Belgrádba ___.", "költöztek", "költöznek", "költözött"],
      ["(én) jár – Újvidéken ___ iskolába.", "jártam", "járok", "járt"], ["(ő) meghal – Dédapám 1960-ban halt ___.", "meg", "el", "ki", "meghal → s naglaskom: 1960-ban halt meg."],
      ["(én) elvégez – Az egyetemet 2000-ben ___ el.", "végeztem", "végzek", "végzett"]] },
  { id: "targy", title: "Akuzativ -t", rule: "Objekat dobija <b>-t</b>: könyv<b>et</b>, ház<b>at</b>, autó<b>t</b>. Ako se reč završava na -a/-e, samoglasnik se produžava: alma → almá<b>t</b>, kávé → kávét. Posle l, n, r, s, sz, z, j, ly, ny često direktno -t: asztal<b>t</b>, lány<b>t</b>. Neke reči skraćuju samoglasnik: levél → level<b>et</b>, víz → viz<b>et</b>.",
    items: [["Čitam knjigu (könyv): Olvasok egy ___.", "könyvet", "könyvot", "könyvt"], ["Jedem jabuku (alma): Eszem egy ___.", "almát", "almat", "almaet"],
      ["Kupujem kuću (ház): Veszek egy ___.", "házat", "házt", "házet"], ["Pijem kafu (kávé): Iszom egy ___.", "kávét", "kávet", "kávéat"],
      ["Pišem pismo (levél): Írok egy ___.", "levelet", "levélt", "levélet"], ["Kupujem hleb (kenyér): Veszek ___.", "kenyeret", "kenyért", "kenyérat"],
      ["Pokazujem pasoš (útlevél): Megmutatom az ___.", "útlevelet", "útlevélt", "útlevélet"], ["Pijem vodu (víz): Iszom ___.", "vizet", "vízt", "vízet"],
      ["Imam auto (autó): Van egy autóm. Vezetem az ___.", "autót", "autóot", "autóat"], ["Brišem sto (asztal): Letörlöm az ___.", "asztalt", "asztalat", "asztalet"],
      ["Vidim devojku (lány): Látok egy ___.", "lányt", "lányat", "lányet"]] },
  { id: "birt", title: "Pripadnost: moj, Vaš", rule: "„Moj“ = nastavak <b>-m / -om / -em / -öm</b>: név → nev<b>em</b>, ház → ház<b>am</b>, család → család<b>om</b>. Na -a/-e samoglasnik se produžava: anya → any<b>ám</b>. „Vaš“ (persiranje) = <b>-a / -e / -ja / -je</b>: neve, útlevele.",
    items: [["moje ime (név): a ___", "nevem", "névem", "nevam"], ["moja majka (anya): az ___", "anyám", "anyam", "anyaem"], ["moj otac (apa): az ___", "apám", "apam", "apém"],
      ["moja kuća (ház): a ___", "házam", "házem", "házom"], ["moja porodica (család): a ___", "családom", "családam", "családem"], ["moja supruga (feleség): a ___", "feleségem", "feleségam", "feleségom"],
      ["moj deda (nagyapa): a ___", "nagyapám", "nagyapam", "nagyapém"], ["moje dete (gyerek): a ___", "gyerekem", "gyerekam", "gyerekom"],
      ["moj maternji jezik (anyanyelv): az ___", "anyanyelvem", "anyanyelvam", "anyanyelvom"], ["Vaše ime (név, persiranje): a ___", "neve", "néve", "nevem"],
      ["Vaš pasoš (útlevél, persiranje): az ___", "útlevele", "útlevéle", "útlevelem"]] },
];

// ---------- Unterlagen ----------
const DOCS = [
  { k: "ggfDeath", t: "Izvod iz matične knjige umrlih – pradeda", who: "ggf", tr: true, hint: "Ako original nije vraćen posle ranijeg zahteva, zatraži novi izvod u nadležnoj matičnoj službi." },
  { k: "gfDeath", t: "Izvod iz matične knjige umrlih – deda", who: "gf", tr: true },
  { k: "motherBirth", t: "Izvod iz matične knjige rođenih – majka", who: "mother", tr: true },
  { k: "ownBirth", t: "Izvod iz matične knjige rođenih – moj", tr: true },
  { k: "marriage", t: "Izvodi venčanih kod promene prezimena (npr. majke)", tr: true, hint: "Da bi se imena u lancu tačno poklapala – pitaj u konzulatu šta je tačno potrebno." },
  { k: "passport", t: "Pasoš ili lična karta" },
  { k: "cvHand", t: "Biografija, rukom pisana na mađarskom", link: "#/prep/cv" },
  { k: "form", t: "Obrazac zahteva (egyszerűsített honosítás) iz konzulata" },
  { k: "termin", t: "Termin u mađarskom konzulatu u zemlji u kojoj živiš" },
];

// ---------- Hilfen ----------
const strictOn = () => !!S.strict;
const passMark = () => strictOn() ? 0.85 : PASS;
function prepState() { return S.prep || (S.prep = {}); }
function prepTop(title, back = "#/prep") {
  return h("header", { class: "top" }, h("button", { class: "back", "aria-label": "Nazad", onclick: () => go(back) }, ico("back", 24)), h("h1", null, title));
}
const wclean = w => w.toLowerCase().replace(/[.,!?;:„“”"()–—-]/g, "");
// Wort-Vergleich (LCS): markiert falsche/fehlende Wörter; accents=true → é≠e
function wordCheck(target, input, accents) {
  const T = target.split(/\s+/).filter(Boolean), I = input.split(/\s+/).filter(Boolean);
  const eq = (a, b) => accents ? wclean(a) === wclean(b) : strip(wclean(a)) === strip(wclean(b));
  const n = T.length, m = I.length, D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = eq(T[i], I[j]) ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const tOk = new Array(n).fill(false), iOk = new Array(m).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) { if (eq(T[i], I[j])) { tOk[i] = iOk[j] = true; i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  const accentOnly = !accents ? false : T.every((w, k) => tOk[k] || I.some(x => strip(wclean(x)) === strip(wclean(w))));
  return { T, I, tOk, iOk, ok: tOk.every(Boolean) && iOk.every(Boolean), score: n ? tOk.filter(Boolean).length / n : 0, accentOnly };
}
function wordCheckView(r) {
  return h("div", { class: "wcheck" },
    h("div", { class: "small" }, "Napisao/la si:"),
    h("div", { class: "wc-line" }, r.I.length ? r.I.map((w, k) => h("span", { class: r.iOk[k] ? "dw-ok" : "dw-bad" }, w + " ")) : "–"),
    h("div", { class: "small" }, "Tačno:"),
    h("div", { class: "wc-line" }, r.T.map((w, k) => h("span", { class: r.tOk[k] ? "dw-ok" : "dw-miss" }, w + " "))));
}
function huKeys(inp, onType) {
  return h("div", { class: "keys" }, ["á", "é", "í", "ó", "ö", "ő", "ú", "ü", "ű"].map(c => h("button", { class: "key", type: "button", onclick: () => {
    const s = inp.selectionStart ?? inp.value.length, e = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, s) + c + inp.value.slice(e); inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (er) {}
    onType && onType();
  } }, c)));
}
function prepFinish(L, title, pct, key, lines) {
  const st = prepState(); if (key) st[key] = Math.max(st[key] || 0, pct); addXP(Math.round(pct / 10)); save();
  L.prog(1); L.combo(0); L.body.innerHTML = "";
  L.body.append(h("div", { class: "finish" }, h("div", { class: "kilim-band finish-band", "aria-hidden": "true" }), svg(mascot(130, pct >= 70 ? "cheer" : "happy")), h("h2", null, title),
    pct != null ? h("div", { class: "fin-tiles" }, h("div", { class: "fin-tile y" }, h("small", null, "Rezultat"), h("b", null, pct + " %")), h("div", { class: "fin-tile b" }, h("small", null, "Zvezdice"), h("b", null, stars(pct)))) : null,
    (lines || []).map(l => h("p", null, l))));
  L.button("Ponovo", () => route());
  L.foot.append(h("button", { class: "link foot-link", onclick: () => go("#/prep") }, "Na pripremu za konzulat"));
}

// ---------- Übersicht ----------
function viewPrep(sub, arg) {
  if (sub === "cv") return viewCv();
  if (sub === "cvspeak") return viewCvSpeak();
  if (sub === "interview") return viewInterview();
  if (sub === "talk") return viewTalk();
  if (sub === "dict") return viewDictation("dict");
  if (sub === "write") return viewDictation("cv");
  if (sub === "read") return arg != null && READINGS[+arg] ? viewReading(+arg) : viewReadList();
  if (sub === "gram") return arg && GRAMMAR.find(g => g.id === arg) ? viewGrammar(GRAMMAR.find(g => g.id === arg)) : viewGramList();
  if (sub === "hand") return viewHand();
  if (sub === "docs") return viewDocs();
  const st = prepState(), hasCv = cvSentences().length >= 3;
  const docsDone = DOCS.reduce((n, d) => n + (((S.docs || {})[d.k] || {}).done ? 1 : 0), 0);
  const row = (hash, icon, title, desc, stat) => h("button", { class: "step-row", onclick: () => go(hash) },
    h("span", { class: "sr-ico" }, ico(icon, 20)), h("span", { class: "sr-txt" }, h("b", null, title), h("small", null, desc)), stat ? h("span", { class: "sr-stat" }, stat) : null);
  const wrap = h("div", null, topbar(PT.hub));
  wrap.append(h("div", { class: "page" },
    h("div", { class: "tip-row" }, svg(mascot(56, "happy")), h("div", { class: "tip" }, PT.hubIntro)),
    h("div", { class: "card" }, h("label", { class: "radio" }, h("input", { type: "checkbox", checked: S.strict ? "" : null, onchange: e => { S.strict = e.target.checked; save(); } }), h("b", null, PT.strict)), h("p", { class: "small" }, PT.strictInfo)),
    h("h2", { class: "sec" }, "Govor"),
    h("div", { class: "step-list" },
      row("#/prep/cv", "doc", PT.cv, PT.cvSub, hasCv ? "popunjeno" : ""),
      row("#/prep/cvspeak", "mic", "Izgovori biografiju", "Svaku rečenicu biografije izgovori naglas"),
      row("#/prep/interview", "chat", PT.interview, PT.interviewSub, st.interview ? st.interview + " %" : ""),
      row("#/prep/talk", "star", PA.talk, PA.talkSub, st.talk ? st.talk + " %" : "")),
    h("h2", { class: "sec" }, "Pisanje i čitanje"),
    h("div", { class: "step-list" },
      row("#/prep/dict", "ear", PT.dict, PT.dictSub, st.dict ? st.dict + " %" : ""),
      row("#/prep/write", "doc", PT.write, PT.writeSub, st.write ? st.write + " %" : ""),
      row("#/prep/hand", "check", PT.hand, PT.handSub),
      row("#/prep/read", "book", PT.read, PT.readSub)),
    h("h2", { class: "sec" }, "Gramatika"),
    h("div", { class: "step-list" }, row("#/prep/gram", "bulb", PT.gram, PT.gramSub)),
    h("h2", { class: "sec" }, "Zahtev"),
    h("div", { class: "step-list" }, row("#/prep/docs", "shield", PT.docs, PT.docsSub, docsDone + "/" + DOCS.length)),
    h("p", { class: "small" }, PT.hubTutor)));
  return wrap;
}

// ---------- Lebenslauf eintragen ----------
function viewCv() {
  const c = cv();
  const wrap = h("div", null, prepTop(PT.cv));
  const preview = h("div", { class: "cv-text" });
  const refresh = () => {
    save(); preview.innerHTML = "";
    const s = cvSentences();
    if (!s.length) { preview.append(h("p", { class: "small" }, "Čim popuniš polja, ovde se pojavljuje tvoja biografija na mađarskom.")); return; }
    preview.append(h("div", { class: "cv-title" }, "Önéletrajz"), h("p", { class: "cv-hu" }, s.map(x => x.hu).join(" ")),
      h("details", null, h("summary", null, "Prevod na srpski"), h("p", { class: "small" }, s.map(x => x.de).join(" "))));
  };
  const field = (k, label, opts = {}) => {
    const inp = h("input", { class: "inp sm", type: opts.type || "text", value: c[k] || "", placeholder: opts.ph || "", inputmode: opts.num ? "numeric" : null, autocomplete: "off" });
    let inEl = null;
    if (opts.place) {
      inEl = h("input", { class: "inp sm in", value: c[k + "In"] || huIn(c[k]), placeholder: "na mađarskom „u …“" });
      inEl.addEventListener("input", () => { c[k + "In"] = inEl.value.trim(); refresh(); });
    }
    inp.addEventListener("input", () => { c[k] = inp.value.trim(); if (inEl && !c[k + "InManual"]) { inEl.value = huIn(c[k]); c[k + "In"] = ""; } refresh(); });
    if (inEl) inEl.addEventListener("input", () => { c[k + "InManual"] = !!inEl.value.trim(); });
    return h("label", { class: "fld" }, h("span", null, label), inp, inEl ? h("span", { class: "fld-in" }, h("small", null, "na mađarskom „u …“ (kod mađarskih mesta često -on/-en, npr. Budapesten, Szabadkán, Újvidéken):"), inEl) : null);
  };
  const select = (k, label, list, onCh) => {
    const sel = h("select", { class: "inp sm", onchange: e => { c[k] = e.target.value; onCh && onCh(); refresh(); } }, list.map(o => h("option", { value: o[0], selected: (c[k] || "") === o[0] ? "" : null }, o[1] + (o[0] && o[0] !== "*" && o[0] !== o[1] ? " – " + o[0] : ""))));
    return h("label", { class: "fld" }, h("span", null, label), sel);
  };
  const multi = (k, label, list) => h("div", { class: "fld" }, h("span", null, label), h("div", { class: "chips" }, list.map(o => {
    const on = (c[k] || []).includes(o[0]);
    const b = h("button", { class: "chip" + (on ? " on" : ""), type: "button", onclick: () => { const a = c[k] || (c[k] = []); const i = a.indexOf(o[0]); if (i >= 0) a.splice(i, 1); else a.push(o[0]); b.classList.toggle("on"); refresh(); } }, o[1]);
    return b;
  })));
  const jobOwn = field("jobOwn", "Zanimanje na mađarskom", { ph: "npr. gépész" });
  jobOwn.hidden = c.job !== "*";
  const status = select("status", "Bračno stanje", CV_STATUS[S.gender === "f" ? "f" : "m"]);
  wrap.append(h("div", { class: "page" },
    h("div", { class: "tip-row" }, svg(mascot(52, "happy")), h("div", { class: "tip" }, "Unesi svoje prave podatke. Ostaju samo na ovom telefonu. Od njih nastaje tvoja biografija na mađarskom – učiš je, izgovaraš i prepisuješ rukom.")),
    h("div", { class: "card" }, h("b", null, "Ja"),
      field("fam", "Prezime", { ph: "npr. Petrović" }), field("given", "Ime (mađarski oblik ako postoji, npr. Iván)", { ph: "npr. Iván" }),
      field("bday", "Datum rođenja", { type: "date" }), field("bplace", "Mesto rođenja (mađarski naziv ako postoji)", { place: true, ph: "npr. Újvidék" }),
      select("country", "Država rođenja", CV_COUNTRIES.map(x => [x[0], x[2]])),
      field("live", "Mesto stanovanja danas", { place: true, ph: "npr. Belgrád" }), field("liveSince", "od godine (nije obavezno)", { num: true, ph: "npr. 2010" })),
    h("div", { class: "card" }, h("b", null, "Posao i škola"),
      select("job", "Zanimanje", CV_JOBS, () => { jobOwn.hidden = c.job !== "*"; }), jobOwn,
      field("company", "Firma – vrsta na mađarskom (nije obavezno)", { ph: "npr. szerb (= srpskoj)" }),
      select("degree", "Obrazovanje", CV_DEGREES)),
    h("div", { class: "card" }, h("b", null, "Porodica"),
      status, field("partner", "Ime supružnika (nije obavezno)"), field("kids", "Broj dece (0 = nema)", { num: true }),
      field("mother", "Ime majke"), field("motherYear", "Godina rođenja majke", { num: true }), field("motherPlace", "Mesto rođenja majke", { place: true }),
      field("father", "Ime oca (nije obavezno)")),
    h("div", { class: "card" }, h("b", null, "Mađarski preci"),
      field("gf", "Deda – ime"), field("gfYear", "Deda – godina rođenja", { num: true }), field("gfPlace", "Deda – mesto rođenja", { place: true }),
      field("ggf", "Pradeda – ime"), field("ggfYear", "Pradeda – godina rođenja", { num: true }), field("ggfPlace", "Pradeda – mesto rođenja", { place: true }),
      h("label", { class: "radio" }, h("input", { type: "checkbox", checked: c.citizen ? "" : null, onchange: e => { c.citizen = e.target.checked; refresh(); } }), "Predak je bio mađarski državljanin (inače: „mađarskog porekla“)")),
    h("div", { class: "card" }, h("b", null, "Jezici i slobodno vreme"),
      select("native", "Maternji jezik", CV_NATIVE), multi("langs", "Govorim i", CV_LANGS), multi("hobbies", "U slobodno vreme", CV_HOBBIES)),
    h("h2", { class: "sec" }, "Tvoja biografija na mađarskom"),
    h("div", { class: "card" }, preview,
      h("div", { class: "row" },
        h("button", { class: "pill", onclick: () => { const s = cvSentences(); if (s.length) say(s.map(x => x.hu).join(" "), "sr", true); } }, ico("volume", 18), "Pročitaj naglas"),
        h("button", { class: "pill", onclick: async () => { try { await navigator.clipboard.writeText(cvText()); toast("Kopirano"); } catch (e) { toast("Kopiranje nije moguće"); } } }, ico("doc", 18), "Kopiraj"),
        h("button", { class: "pill", onclick: () => go("#/prep/cvspeak") }, ico("mic", 18), "Govori"),
        h("button", { class: "pill", onclick: () => go("#/prep/write") }, ico("doc", 18), "Piši napamet"),
        h("button", { class: "pill", onclick: () => go("#/prep/hand") }, ico("check", 18), "Proveri rukopis")),
      h("p", { class: "small" }, "Rečenice su sastavljene po čvrstim pravilima (nastavci, datum, godina). Ipak neka gotov tekst jednom pregleda tvoj tutor ili izvorni govornik pre nego što ga predaš."))));
  refresh();
  return wrap;
}

// ---------- Lebenslauf sprechen ----------
function viewCvSpeak() {
  const items = cvSentences();
  if (items.length < 3) { toast(PT.needCv); setTimeout(() => go("#/prep/cv"), 0); return h("div"); }
  const L = shell("#/prep"); CUR_VOICE = myVoice();
  let i = 0, right = 0;
  function show() {
    if (i >= items.length) return prepFinish(L, "Biografija izgovorena!", Math.round(right / items.length * 100), "cvspeak", [right + " od " + items.length + " rečenica tačno"]);
    L.prog(i / items.length); L.body.innerHTML = "";
    const it = items[i], hide = strictOn();
    const txt = h("div", { class: "sr-mid" + (hide ? " hidden-txt" : "") }, it.hu);
    let tries = 0, done = false;
    const next = ok => { if (done) return; done = true; if (ok) right++; L.sheet(ok, ok ? pick(PRAISE) : "Vežbaj još", ok ? null : it.hu, () => { i++; show(); }); };
    L.body.append(h("div", { class: "qarea" }, h("div", { class: "l-title" }, hide ? "Reci na mađarskom" : "Ponovi"),
      h("div", { class: "de-mid" }, it.de), txt,
      h("div", { class: "row center" }, hide ? h("button", { class: "pill", onclick: e => { txt.classList.remove("hidden-txt"); e.currentTarget.remove(); } }, ico("bulb", 18), "Rešenje") : null, speakBtn(it.hu, "", myVoice())),
      micWidget([it.hu], (s, heard, err) => {
        if (s == null) { if (isTechErr(err)) nb.hidden = false; return; }
        tries++; if (s >= passMark()) next(true); else if (tries >= 3) next(false);
      })));
    const nb = L.button("Dalje bez govora", () => { if (!done) { done = true; i++; show(); } }); nb.classList.add("ghost"); nb.hidden = canListen;
  }
  show();
  return L.root;
}

// ---------- Konsul-Gespräch ----------
function viewInterview() {
  const qs = interviewPool(), L = shell("#/prep");
  CUR_VOICE = voiceOf("konzul");
  let i = 0, right = 0;
  if (cvSentences().length < 3) toast(PT.needCv);
  function show() {
    if (i >= qs.length) return prepFinish(L, "Razgovor završen", Math.round(right / qs.length * 100), "interview",
      [right + " od " + qs.length + " odgovora dobro razumljivo", strictOn() ? "Režim ispita: strogo ocenjeno." : "Savet: uključi režim ispita kad ide dobro."]);
    L.prog(i / qs.length); L.body.innerHTML = "";
    const q = qs[i], hide = strictOn();
    const ans = h("div", { class: "sr-mid" + (hide ? " hidden-txt" : "") }, q.a);
    let tries = 0, done = false;
    const next = ok => { if (done) return; done = true; if (ok) right++; L.sheet(ok, ok ? pick(PRAISE) : "To još vežbamo", ok ? null : "Primer odgovora: " + q.a, () => { i++; show(); }); };
    L.body.append(h("div", { class: "qarea" },
      h("div", { class: "l-title" }, "Konzul pita"),
      speaker("konzul", [h("b", { class: "bub-sr" }, q.q), " ", speakBtn(q.q, "sm")]),
      hide ? null : h("div", { class: "small center" }, q.qde),
      h("div", { class: "q-label" }, "Tvoj odgovor na mađarskom:"), ans,
      h("div", { class: "row center" }, hide ? h("button", { class: "pill", onclick: e => { ans.classList.remove("hidden-txt"); e.currentTarget.remove(); } }, ico("bulb", 18), "Primer odgovora") : null, speakBtn(q.a, "", myVoice())),
      micWidget([q.a], (s, heard, err) => {
        if (s == null) { if (isTechErr(err)) nb.hidden = false; return; }
        tries++; if (s >= passMark()) next(true); else if (tries >= 3) next(false);
      })));
    setTimeout(() => say(q.q), 150);
    const nb = L.button("Dalje bez govora", () => { if (!done) { done = true; i++; show(); } }); nb.classList.add("ghost"); nb.hidden = canListen;
  }
  show();
  return L.root;
}

// ---------- Diktat / Lebenslauf schreiben ----------
function dictPool() {
  const open = MODULES.filter(m => unlocked(m));
  const phr = open.flatMap(modItems).filter(it => sr(it).split(" ").length >= 3 && sr(it).length <= 70).map(it => ({ hu: sr(it), de: it.de }));
  const cvs = cvSentences().map(x => ({ hu: x.hu, de: x.de }));
  const gen = GENERAL_QA.map(g => ({ hu: g[2], de: "" }));
  return shuffle(shuffle(phr).slice(0, 5).concat(shuffle(cvs).slice(0, 2), shuffle(gen).slice(0, 1))).slice(0, 8);
}
function viewDictation(mode) {
  const items = mode === "cv" ? cvSentences() : dictPool();
  if (mode === "cv" && items.length < 3) { toast(PT.needCv); setTimeout(() => go("#/prep/cv"), 0); return h("div"); }
  const L = shell("#/prep"); CUR_VOICE = "f";
  let i = 0, right = 0;
  function show() {
    if (i >= items.length) return prepFinish(L, mode === "cv" ? "Biografija napisana!" : "Diktat završen!", Math.round(right / items.length * 100), mode === "cv" ? "write" : "dict",
      [right + " od " + items.length + " rečenica bez greške", "Akcenti se računaju – baš kao kod konzula."]);
    L.prog(i / items.length); L.body.innerHTML = "";
    const it = items[i];
    const inp = h("textarea", { class: "inp area", rows: "3", placeholder: "Piši na mađarskom …", autocapitalize: "sentences", autocomplete: "off", spellcheck: "false" });
    const area = h("div", { class: "qarea" });
    if (mode === "cv") area.append(h("div", { class: "l-title" }, "Napiši rečenicu iz svoje biografije"), h("div", { class: "de-mid" }, it.de));
    else area.append(h("div", { class: "l-title" }, "Slušaj i piši"), h("div", { class: "row center" }, speakBtn(it.hu, "lg")), h("p", { class: "small center" }, "Dodirni ponovo = sporije."));
    area.append(inp, huKeys(inp, () => check.disabled = !inp.value.trim()));
    L.body.append(area);
    if (mode !== "cv") setTimeout(() => say(it.hu), 150);
    const check = L.button("Proveri", () => {
      const r = wordCheck(it.hu, inp.value.trim(), true), loose = wordCheck(it.hu, inp.value.trim(), false);
      const ok = r.ok;
      inp.disabled = true; area.querySelector(".keys").remove(); area.append(wordCheckView(r));
      if (ok) right++;
      const extra = !r.ok && loose.ok ? "Samo akcenti pogrešni – kod konzula se to računa kao greška." : !r.ok ? Math.round(r.score * 100) + " % reči tačno." : null;
      say(it.hu);
      L.sheet(ok, ok ? pick(PRAISE) : "Još nije bez greške", extra, () => { i++; show(); });
    }, true);
    inp.addEventListener("input", () => check.disabled = !inp.value.trim());
  }
  show();
  return L.root;
}

// ---------- Lesen ----------
function viewReadList() {
  const st = prepState().read || {};
  const wrap = h("div", null, prepTop(PT.read));
  wrap.append(h("div", { class: "page" },
    h("div", { class: "tip-row" }, svg(mascot(52, "happy")), h("div", { class: "tip" }, "Prvo pročitaj tekst u sebi, pa naglas. Zatim odgovaraš na pitanja na mađarskom.")),
    h("div", { class: "step-list" }, READINGS.map((r, k) => h("button", { class: "step-row", onclick: () => go("#/prep/read/" + k) },
      h("span", { class: "sr-ico" }, ico("book", 20)), h("span", { class: "sr-txt" }, h("b", null, r.title), h("small", null, "Nivo " + r.lvl)), st[k] != null ? h("span", { class: "sr-stat" }, st[k] + " %") : null)))));
  return wrap;
}
function viewReading(k) {
  const r = READINGS[k], L = shell("#/prep/read"); CUR_VOICE = "f";
  let i = -1, right = 0;
  const textCard = open => h("details", { class: "read-card", open: open ? "" : null }, h("summary", null, r.title + " · " + r.lvl),
    h("p", { class: "read-hu" }, r.text), h("div", { class: "row" }, speakBtn(r.text, "", "f")),
    strictOn() ? null : h("details", null, h("summary", { class: "small" }, "Kratak sadržaj na srpskom"), h("p", { class: "small" }, r.de)));
  function show() {
    L.body.innerHTML = "";
    if (i < 0) { L.prog(0); L.body.append(h("div", { class: "qarea" }, h("div", { class: "l-title" }, "Pročitaj tekst"), textCard(true))); L.button("Na pitanja", () => { i = 0; show(); }); return; }
    if (i >= r.qs.length) {
      const pct = Math.round(right / r.qs.length * 100), st = prepState(); st.read = st.read || {}; st.read[k] = Math.max(st.read[k] || 0, pct);
      return prepFinish(L, "Da li si razumeo tekst?", pct, null, [right + " od " + r.qs.length + " tačno"]);
    }
    L.prog((i + 1) / (r.qs.length + 1));
    const q = r.qs[i], ans = q[2][0];
    const btns = shuffle(q[2]).map(o => h("button", { class: "opt" }, o));
    L.body.append(h("div", { class: "qarea" }, textCard(false), h("div", { class: "l-title" }, q[0]), strictOn() ? null : h("div", { class: "small" }, q[1]), h("div", { class: "opts" }, btns)));
    let sel = null;
    btns.forEach(b => b.addEventListener("click", () => { btns.forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = b; chk.disabled = false; }));
    const chk = L.button("Proveri", () => {
      btns.forEach(x => x.disabled = true); const ok = sel.textContent === ans;
      sel.classList.add(ok ? "right" : "wrong"); btns.forEach(x => { if (x.textContent === ans) x.classList.add("right"); });
      if (ok) right++;
      L.sheet(ok, ok ? pick(PRAISE) : "Nažalost netačno", ok ? null : "Rešenje: " + ans, () => { i++; show(); });
    }, true);
  }
  show();
  return L.root;
}

// ---------- Grammatik ----------
function viewGramList() {
  const st = prepState().gram || {};
  const wrap = h("div", null, prepTop(PT.gram));
  wrap.append(h("div", { class: "page" },
    h("div", { class: "tip-row" }, svg(mascot(52, "happy")), h("div", { class: "tip" }, "Kod konzula se računa ispravan mađarski. Svaka vežba prvo ukratko objasni pravilo, pa 10 zadataka.")),
    h("div", { class: "step-list" }, GRAMMAR.map(g => h("button", { class: "step-row", onclick: () => go("#/prep/gram/" + g.id) },
      h("span", { class: "sr-ico" }, ico("bulb", 20)), h("span", { class: "sr-txt" }, h("b", null, g.title), h("small", null, g.items.length + " zadataka")), st[g.id] != null ? h("span", { class: "sr-stat" }, st[g.id] + " %") : null)))));
  return wrap;
}
function viewGrammar(g) {
  const L = shell("#/prep/gram"), qs = shuffle(g.items).slice(0, 10);
  let i = -1, right = 0;
  function show() {
    L.body.innerHTML = "";
    if (i < 0) { L.prog(0); L.body.append(h("div", { class: "qarea" }, h("div", { class: "l-title" }, g.title), h("div", { class: "tip-row" }, svg(mascot(52, "happy")), h("div", { class: "tip", html: g.rule })))); L.button("Kreni", () => { i = 0; show(); }); return; }
    if (i >= qs.length) {
      const pct = Math.round(right / qs.length * 100), st = prepState(); st.gram = st.gram || {}; st.gram[g.id] = Math.max(st.gram[g.id] || 0, pct);
      return prepFinish(L, g.title, pct, null, [right + " od " + qs.length + " tačno"]);
    }
    L.prog(i / qs.length);
    const n = g.n || 3, q = qs[i], opts = q.slice(1, 1 + n), why = q[1 + n] || null, ans = q[1];
    const btns = shuffle(opts).map(o => h("button", { class: "opt" }, o));
    L.body.append(h("div", { class: "qarea" }, h("div", { class: "l-title" }, "Koji oblik odgovara?"), h("div", { class: "de-mid" }, q[0]), h("div", { class: "opts" }, btns)));
    let sel = null;
    btns.forEach(b => b.addEventListener("click", () => { btns.forEach(x => x.classList.remove("sel")); b.classList.add("sel"); sel = b; chk.disabled = false; }));
    const chk = L.button("Proveri", () => {
      btns.forEach(x => x.disabled = true); const ok = sel.textContent === ans;
      sel.classList.add(ok ? "right" : "wrong"); btns.forEach(x => { if (x.textContent === ans) x.classList.add("right"); });
      if (ok) right++;
      L.sheet(ok, ok ? pick(PRAISE) : "Nažalost netačno", [ok ? null : "Tačno: " + ans, why].filter(Boolean).join(" · ") || null, () => { i++; show(); });
    }, true);
  }
  show();
  return L.root;
}

// ---------- Handschrift ----------
function viewHand() {
  const wrap = h("div", null, prepTop(PT.hand));
  const cvs = cvSentences();
  let target = "";
  const tgtBox = h("div", { class: "cv-text" });
  const setTarget = (t, hide) => {
    target = t; tgtBox.innerHTML = "";
    if (!t) return;
    const p = h("p", { class: "cv-hu" + (hide ? " hidden-txt" : "") }, t);
    tgtBox.append(p, h("div", { class: "row" }, speakBtn(t, "", "f"), hide ? h("button", { class: "pill", onclick: e => { p.classList.remove("hidden-txt"); e.currentTarget.remove(); } }, ico("bulb", 18), "Prikaži tekst") : null));
  };
  const photo = h("div", { class: "hand-photo" });
  let file = null;
  const fileInp = h("input", { type: "file", accept: "image/*", hidden: "", onchange: e => {
    file = e.target.files && e.target.files[0]; photo.innerHTML = "";
    if (file) { aiBtn.hidden = false; photo.append(h("img", { src: URL.createObjectURL(file), alt: "Tvoja fotografija" })); lensBtn.hidden = !(navigator.canShare && navigator.canShare({ files: [file] })); }
  } });
  const lensBtn = h("button", { class: "pill", hidden: "", onclick: async () => {
    try { await navigator.share({ files: [file], title: "Rukopis" }); } catch (e) {}
  } }, ico("next", 18), "Pošalji sliku u Google Lens");
  const aiOut = h("div");
  const aiBtn = h("button", { class: "cta", hidden: "", onclick: () => { if (!target) return toast(PA.err.bad); const box = h("div"); aiOut.innerHTML = ""; aiOut.append(box); aiGate(box, () => handAiCheck(file, target, aiOut)); } }, PA.handAi);
  const txt = h("textarea", { class: "inp area", rows: "4", placeholder: "Ovde nalepi tekst koji je prepoznao Google Lens …", spellcheck: "false" });
  const res = h("div");
  const pasteBtn = h("button", { class: "pill", onclick: async () => { try { txt.value = await navigator.clipboard.readText(); } catch (e) { toast("Dugo pritisni polje → Nalepi"); } } }, ico("doc", 18), "Nalepi");
  const checkBtn = h("button", { class: "cta", onclick: () => {
    res.innerHTML = "";
    if (!target) return toast("Prvo gore izaberi tekst.");
    if (!txt.value.trim()) return toast("Prvo nalepi prepoznati tekst.");
    const r = wordCheck(target, txt.value.replace(/\s+/g, " ").trim(), true), loose = wordCheck(target, txt.value.replace(/\s+/g, " ").trim(), false);
    res.append(h("div", { class: "card" }, h("b", null, r.ok ? "Bez greške – kitűnő!" : Math.round(r.score * 100) + " % reči tačno"),
      !r.ok && loose.ok ? h("p", { class: "small" }, "Nedostaju samo akcenti ili su pogrešni. Proveri na slici da li si ih napisao – Google Lens ponekad ne vidi male crtice.") : null,
      wordCheckView(r)));
  } }, "Proveri");
  const choose = h("div", { class: "row" },
    cvs.length >= 3 ? h("button", { class: "pill", onclick: () => setTarget(cvSentences().map(x => x.hu).join(" ")) }, ico("doc", 18), "Moja biografija") : null,
    h("button", { class: "pill", onclick: () => { const p = dictPool()[0]; setTarget(p ? p.hu : "", true); if (p) say(p.hu); } }, ico("ear", 18), "Rečenica za diktat"),
    h("button", { class: "pill", onclick: () => setTarget(pick(GENERAL_QA)[2]) }, ico("chat", 18), "Odgovor konzulu"));
  wrap.append(h("div", { class: "page" },
    h("div", { class: "tip-row" }, svg(mascot(52, "happy")), h("div", { class: "tip" }, "Kod konzula pišeš rukom. Vežbaš ovako: izaberi tekst, napiši ga na papiru, slikaj. Sama aplikacija ne može da čita rukopis – to radi Google Lens (besplatno na Androidu). Prepoznati tekst nalepiš ovde, a aplikacija pokaže svaku grešku.")),
    h("div", { class: "card" }, h("b", null, "1. Šta pišeš?"), choose, tgtBox),
    h("div", { class: "card" }, h("b", null, "2. Napiši na papiru i slikaj"), h("p", { class: "small" }, "Čitko, tamna olovka, papir drži ravno."),
      h("div", { class: "row" }, h("button", { class: "pill", onclick: () => fileInp.click() }, ico("addhome", 18), "Slikaj"), lensBtn), fileInp, photo),
    h("div", { class: "card" }, h("b", null, PA.handAi), h("p", { class: "small" }, PA.handAiTxt), aiBtn, aiOut),
    h("div", { class: "card" }, h("b", null, "3. Prepoznavanje teksta"),
      h("p", { class: "small" }, "Dodirni „Pošalji sliku u Google Lens“ (ili otvori Google Lens i izaberi sliku) → „Tekst“ → „Izaberi sve“ → „Kopiraj“. Vrati se u aplikaciju i nalepi."),
      h("div", { class: "row" }, pasteBtn), txt, checkBtn),
    res,
    h("details", { class: "card" }, h("summary", null, h("b", null, "Bez Google Lens-a: uporedi sam")),
      h("p", { class: "small" }, "Stavi sliku i tekst jedno pored drugog i proveri: akcente (á é í ó ö ő ú ü ű) – duge ő/ű umesto ö/ü – duplirana slova (tt, ll, nn) – veliko slovo na početku rečenice i kod imena – tačku na kraju rečenice."))));
  return wrap;
}

// ---------- Unterlagen ----------
function viewDocs() {
  const D = S.docs || (S.docs = {}), c = cv();
  const wrap = h("div", null, prepTop(PT.docs));
  const count = h("b");
  const upd = () => { save(); count.textContent = DOCS.filter(d => (D[d.k] || {}).done).length + " od " + DOCS.length + " završeno"; };
  const list = DOCS.map(d => {
    const st = D[d.k] || (D[d.k] = {});
    const name = d.who ? c[d.who] : "";
    const box = (key, label) => h("label", { class: "radio" }, h("input", { type: "checkbox", checked: st[key] ? "" : null, onchange: e => {
      st[key] = e.target.checked; st.done = d.tr ? !!(st.got && st.tr) : !!st.got; upd(); } }), label);
    return h("div", { class: "card doc" + (st.done ? " done" : "") },
      h("b", null, d.t + (name ? " (" + name + ")" : "")),
      d.hint ? h("p", { class: "small" }, d.hint) : null,
      box("got", d.tr ? "Original pribavljen" : "Završeno"),
      d.tr ? box("tr", "Preveo ovlašćeni prevodilac za mađarski") : null,
      d.link ? h("div", { class: "row" }, h("button", { class: "pill", onclick: () => go(d.link) }, ico("doc", 18), "Na biografiju")) : null);
  });
  wrap.append(h("div", { class: "page" },
    h("div", { class: "tip-row" }, svg(mascot(52, "happy")), h("div", { class: "tip" }, "Dokumenta moraju činiti ceo niz: od mađarskog pretka do tebe. Svim dokumentima na stranom jeziku treba overen prevod na mađarski kod ovlašćenog prevodioca. Fasciklu nosiš na razgovor.")),
    h("div", { class: "card" }, count,
      h("p", { class: "small" }, "Važno: zahtev predaj u mađarskom konzulatu u zemlji u kojoj živiš. Ko npr. živi u Nemačkoj, a dolazi na razgovor u Beograd, deluje sumnjivo i mogu ga dodatno poslati na proveru jezika u Mađarsku."),
      h("p", { class: "small" }, "Koja dokumenta su tačno potrebna određuje konzulat – pitaj tamo pre termina. Ova lista je pomoć za učenje, a ne pravni savet.")),
    list));
  upd();
  return wrap;
}

// ---------- KI-Hilfe (über den eigenen Server → Google Gemini) ----------
// Deutsche App: Server magyar-beta, KI-Zugang mit eigenem Code (S.aiCode). Apps mit Einladungscode (BETA_URL) nutzen S.code.
const AI_FALLBACK = "https://magyar-beta.pricaj-srpski.workers.dev";
const PA = {
  lang: "sr",
  talk: "Slobodan razgovor sa KI konzulom", talkSub: "Konzul spontano postavlja pitanja – KI ispravlja svaki odgovor",
  gateTitle: "KI pristup", gateText: "Za KI vežbe ti treba pozivni kod. Unesi ga ovde (npr. ABCD-1234).",
  gateBtn: "Otključaj", gateBad: "Ovaj kod ne odgovara. Proveri ga.",
  consentTitle: "Napomena o KI", consentText: "Za ovu vežbu tvoji odgovori (a kod rukopisa i fotografija) zajedno s tvojom biografijom na mađarskom šalju se preko našeg servera Google Gemini-ju na proveru. Google besplatne unose može koristiti za poboljšanje. Kod nas se ne čuva ništa osim broja upita.",
  consentOk: "Slažem se", consentNo: "Radije ne",
  thinking: "Konzul razmišlja …", checking: "KI proverava …",
  you: "Ti", consul: "Konzul",
  answer: "Tvoj odgovor na mađarskom", send: "Pošalji", typeHere: "… ili kucaj ovde",
  correct: "Tačno!", better: "Bolje ovako:", score: "Ocena",
  showTr: "Prevod", endBtn: "Završi razgovor", talkDone: "Razgovor završen",
  talkLines: (n, avg) => ["Ocenjeno odgovora: " + n + " · prosek " + avg + " od 10", "Pročitaj ispravke gore na miru – baš te greške vežbaš sledeće."],
  err: { code: "KI pristup nije (više) otključan.", nokey: "KI još nije podešen (nedostaje ključ na serveru).", limit: "Za danas su KI upiti potrošeni – sutra nastavljamo.", ai: "KI trenutno nije odgovorio. Pokušaj ponovo.", net: "Nema veze sa serverom. Proveri internet i pokušaj ponovo.", big: "Fotografija je prevelika.", bad: "Zahtev nije ispravan." },
  retry: "Pokušaj ponovo",
  handAi: "Proveri pomoću KI", handAiTxt: "KI čita tvoj rukopis direktno sa fotografije – bez Google Lens-a.",
  handRead: "Ovako je KI pročitao tvoj rukopis:", handFix: "Ispravljeno:", handLeg: "Čitljivost:",
};
const aiUrl = () => BETA_URL || AI_FALLBACK;
const aiCode = () => BETA_URL ? S.code : S.aiCode;
async function aiCall(task, data) {
  const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 45000);
  try {
    const r = await fetch(aiUrl() + "/ai", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
      body: JSON.stringify(Object.assign({ code: aiCode(), device: DEVICE, lang: PA.lang, task }, data)) });
    const j = await r.json().catch(() => ({ ok: false, reason: "ai" }));
    return j;
  } catch (e) { return { ok: false, reason: "net" }; } finally { clearTimeout(t); }
}
const aiErr = r => PA.err[(r && r.reason) || "ai"] || PA.err.ai;
// Zugang + Einwilligung prüfen; ruft onReady() auf, sobald alles passt
function aiGate(box, onReady) {
  box.innerHTML = "";
  if (!aiCode()) {
    const inp = h("input", { class: "inp", placeholder: "ABCD-1234", autocapitalize: "characters", autocomplete: "off", spellcheck: "false" });
    const msg = h("p", { class: "small" });
    const btn = h("button", { class: "cta", onclick: async () => {
      const code = inp.value.trim().toUpperCase(); if (!code) return;
      btn.disabled = true; msg.textContent = "…";
      try {
        const r = await fetch(aiUrl() + "/activate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, device: DEVICE, platform: PLATFORM, build: APP_BUILD }) }).then(x => x.json());
        if (r.ok) { S.aiCode = code; save(); return aiGate(box, onReady); }
        msg.textContent = PA.gateBad;
      } catch (e) { msg.textContent = PA.err.net; }
      btn.disabled = false;
    } }, PA.gateBtn);
    box.append(h("div", { class: "card" }, h("b", null, PA.gateTitle), h("p", { class: "small" }, PA.gateText), inp, btn, msg));
    return;
  }
  if (!S.aiOk) {
    box.append(h("div", { class: "card" }, h("b", null, PA.consentTitle), h("p", { class: "small" }, PA.consentText),
      h("button", { class: "cta", onclick: () => { S.aiOk = true; save(); aiGate(box, onReady); } }, PA.consentOk),
      h("button", { class: "link", onclick: () => go("#/prep") }, PA.consentNo)));
    return;
  }
  onReady();
}
function aiErrors(res) {
  const list = (res && Array.isArray(res.errors) ? res.errors : []).filter(e => e && (e.wrong || e.right));
  return list.length ? h("ul", { class: "ai-errs" }, list.slice(0, 6).map(e => h("li", null, h("s", null, e.wrong || ""), " → ", h("b", null, e.right || ""), e.why ? h("small", null, " · " + e.why) : null))) : null;
}

// ---------- Freies Gespräch mit dem KI-Konsul ----------
function viewTalk() {
  const L = shell("#/prep"); CUR_VOICE = voiceOf("konzul");
  const gate = h("div", { class: "qarea" }); L.body.append(gate); L.foot.innerHTML = "";
  aiGate(gate, () => { gate.remove(); start(); });
  const cvTxt = cvSentences().map(x => x.hu).join(" ");
  const hist = [], scores = [];
  const chat = h("div", { class: "chat" });
  const scrollDown = () => setTimeout(() => { const el = chat.lastChild; if (el) { el.style.scrollMarginBottom = ((L.foot.offsetHeight || 0) + 16) + "px"; el.scrollIntoView({ behavior: "smooth", block: "end" }); } }, 80);
  function bubble(mine, text, extra) {
    chat.append(h("div", { class: "msg " + (mine ? "me" : "them") }, svg(avatar(mine ? me() : "konzul", 44, "talk")),
      h("div", { class: "msg-bub" }, h("small", null, mine ? PA.you : PA.consul), h("div", { class: "bub-sr" }, text, " ", mine ? null : speakBtn(text, "sm")), extra || null)));
    scrollDown();
  }
  function waiting(txt) { L.foot.className = "lfoot"; L.foot.innerHTML = ""; L.foot.append(h("div", { class: "mic-status center" }, txt)); }
  function failed(r, again) {
    L.foot.className = "lfoot"; L.foot.innerHTML = "";
    L.foot.append(h("div", { class: "small center" }, aiErr(r)), h("button", { class: "cta", onclick: again }, PA.retry));
  }
  async function turn(answer) {
    waiting(answer ? PA.checking : PA.thinking);
    const r = await aiCall("talk", { cv: cvTxt, history: hist, answer: answer || "" });
    if (!r.ok || !r.res || !r.res.reply) return failed(r, () => turn(answer));
    const res = r.res;
    if (answer) {
      hist.push({ r: "a", t: answer });
      const sc = Math.max(0, Math.min(10, parseInt(res.score) || 0)); scores.push(sc);
      const fb = res.ok ? h("div", { class: "ai-fb good" }, PA.correct, " · " + PA.score + " " + sc + "/10")
        : h("div", { class: "ai-fb bad" }, h("div", null, PA.better), h("b", null, res.corrected || ""), aiErrors(res), h("small", null, PA.score + " " + sc + "/10"));
      bubble(true, answer, fb);
    }
    hist.push({ r: "k", t: res.reply });
    const tr = res.reply_tr && !strictOn() ? h("details", { class: "small" }, h("summary", null, PA.showTr), res.reply_tr) : null;
    bubble(false, res.reply, tr); say(res.reply);
    L.prog(Math.min(0.95, hist.length / 22));
    if (res.end || scores.length >= 12) return done();
    ask();
  }
  function ask() {
    L.foot.className = "lfoot tall"; L.foot.innerHTML = "";
    const inp = h("input", { class: "inp sm", placeholder: PA.typeHere, autocomplete: "off", spellcheck: "false" });
    const send = () => { const v = inp.value.trim(); if (v) turn(v); };
    inp.addEventListener("keydown", e => { if (e.key === "Enter") send(); });
    L.foot.append(h("div", { class: "reply" }, h("div", { class: "q-label" }, PA.answer),
      micWidget([""], (s, heard) => { if (heard && heard.trim()) turn(heard.trim()); }, { noDiff: true }),
      h("div", { class: "row" }, inp, h("button", { class: "pill", onclick: send }, PA.send)),
      h("button", { class: "link", onclick: done }, PA.endBtn)));
    scrollDown();
  }
  function done() {
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) / 10 : 0;
    const body = L.body, keep = chat;
    prepFinish(L, PA.talkDone, Math.round(avg * 10), "talk", PA.talkLines(scores.length, avg));
    body.append(h("div", { class: "page" }, keep));
  }
  function start() { L.body.append(h("div", { class: "scene-wrap small" }, svg(scene(20, S.gender))), chat); turn(""); }
  return L.root;
}

// Foto verkleinern (max. 1400 px, JPEG) → Base64 ohne Präfix
function photoB64(file) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", 0.8).split(",")[1]);
    };
    img.onerror = rej; img.src = url;
  });
}
async function handAiCheck(file, target, out) {
  out.innerHTML = ""; out.append(h("div", { class: "card" }, h("p", { class: "small" }, PA.checking)));
  let img; try { img = await photoB64(file); } catch (e) { out.innerHTML = ""; return out.append(h("div", { class: "card" }, PA.err.bad)); }
  const r = await aiCall("hand", { image: img, target: target || "" });
  out.innerHTML = "";
  if (!r.ok || !r.res) return out.append(h("div", { class: "card" }, h("p", null, aiErr(r))));
  const res = r.res, card = h("div", { class: "card" });
  card.append(h("b", null, PA.handRead), h("p", { class: "cv-hu" }, res.text || "–"));
  if (target && res.text) card.append(wordCheckView(wordCheck(target, String(res.text).replace(/\s+/g, " ").trim(), true)));
  if (!res.ok && res.corrected) card.append(h("b", null, PA.handFix), h("p", { class: "cv-hu" }, res.corrected));
  const errs = aiErrors(res); if (errs) card.append(errs);
  if (res.legible) card.append(h("p", { class: "small" }, PA.handLeg + " " + res.legible));
  out.append(card);
}

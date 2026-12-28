// Teorie práva 1 – právní propedeutika (KTP/MTP1) – výtah podle sylabu ve STAGu (témata přednášek a seminářů).
// Připravil Claude jako pomůcku k opakování; rozhodující jsou skripta Osina: Teorie práva (2026) a přednášky.
// Typy položek: b = čtení + kvíz, r = opakování
window.SUBJ_TP = {
id: "tp", name: "Teorie práva 1 – právní propedeutika", short: "Teorie práva", kind: "zkouška", ai: true,
exam: "2027-01-04T11:00", room: "LB–AUL",
material: "Osina, P.: Teorie práva (2026) – základní literatura",
pass: "Písemná zkouška, známka A–F. Před zkouškou musíš mít zápočet: účast na seminářích a vypracovaný seminární úkol.",
links: [],
planOrder: [],
lastDay: ["rano"],
checks: ["Mám zápočet (seminář + seminární úkol)", "Umím rozdíl mezi právem, morálkou a zvykem", "Umím vyjmenovat formální prameny práva v ČR", "Umím strukturu právní normy (hypotéza, dispozice, sankce)", "Umím rozlišit pravidla a principy", "Umím fáze aplikace práva", "Umím metody výkladu a výsledky výkladu", "Umím porovnat kontinentální a angloamerickou kulturu", "Umím prameny islámského práva"],
chapters: [], // doplní data-tp-skripta.js
extra: {
 rano: {k:"r", t:"Ráno před zkouškou: 20 minut", p:"kartičky", min:20, from:["kC","kD","kE"], task:"Projdi kartičky, které ještě neumíš. Nic nového už se neuč. Vezmi si průkaz a propisku."}
},
examMin: 25,
examNote: "Deset krátkých otázek. Piš stručně, ale přesně: definice, rozdíl, čtyři příklady. Pak si to oprav podle řešení.",
exams: []
};

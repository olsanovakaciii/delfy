// Pomůcky na zapamatování („crazy“ mnemotechnika) – vlastní nápady. s = předmět, t = co si pamatovat, p = pomůcka, v = co to znamená.
// Každý údaj musí sedět s materiály a se zákonem; radši nic než pomůcka s chybou.
window.POMUCKY = [
 { s: 'tp', t: 'Tři části právní normy', p: 'HYPnotizér DISkutuje, až přijede SANitka.', v: 'HYPotéza (kdy pravidlo platí), DISpozice (co máš dělat), SANkce (co přijde, když to neuděláš).' },
 { s: 'tp', t: 'Platnost × účinnost', p: 'Rohlík na pultu je platný. Účinný je, až když ho sníš.', v: 'Platný je předpis vyhlášením. Účinný je, až když se podle něj musíme řídit.' },
 { s: 'tp', t: 'Tři pravidla lex', p: 'Šéf přebije brigádníka, polední menu přebije stálý lístek a nejnovější zpráva v chatu platí.', v: 'Lex superior (vyšší síla), lex specialis (zvláštní pravidlo), lex posterior (pozdější zákon).' },
 { s: 'tp', t: 'Normativní × individuální akt', p: 'Plakát na zdi, nebo dopis do schránky?', v: 'Normativní akt čte kdokoliv (plakát), individuální je pro konkrétního člověka v konkrétní věci (dopis).' },
 { s: 'tp', t: 'Obsoletní norma', p: 'Fax v kanceláři: nikdo ho nevyhodil, nikdo ho nepoužívá.', v: 'Obsoletní norma formálně pořád platí, ale v praxi se nepoužívá.' },
 { s: 'tp', t: 'Blanketová norma', p: 'Blanket od úřadu: prázdné kolonky vyplní někdo jiný.', v: 'Blanketová norma zmocní jiný orgán, aby obsah stanovil nižším předpisem („ministerstvo stanoví vyhláškou“).' },
 { s: 'tp', t: 'Pravá × nepravá retroaktivita', p: 'Pravá sedne do stroje času a přepíše včerejšek. Nepravá mění pravidla až od teď, uprostřed rozehrané hry.', v: 'Pravá hodnotí podle nového zákona i to, co se stalo dřív. Nepravá nechá minulost být, ale starý vztah dál řídí nové pravidlo.' },
 { s: 'tp', t: 'Kontinentální × angloamerické právo', p: 'Kontinent listuje v zákoníku, Angličan vypráví: „To je jako tenkrát, když…“', v: 'U nás stojí právo hlavně na zákonech, v angloamerickém systému mají velkou váhu precedenty.' },

 { s: 'uvp', t: 'Tři znaky státu', p: 'Úplně Obyčejný Mrož.', v: 'Území, Obyvatelstvo, (státní) Moc.' },
 { s: 'uvp', t: 'Tři moci ve státě', p: 'Zebra Vaří Svíčkovou. Každá něco, a nikdo nesmí všechno.', v: 'Zákonodárná, Výkonná, Soudní.' },
 { s: 'uvp', t: 'Legalita × legitimita', p: 'LEGalita je LEGO přesně podle návodu. LEGITIMita je, že tě lidi nechají stavět.', v: 'Legalita = moc jedná podle zákona. Legitimita = lidé ji uznávají a souhlasí s ní.' },
 { s: 'uvp', t: 'Ius sanguinis × ius soli', p: 'SANGuinis jako sangria, rudá jako krev. SOLI jako solidní půda pod nohama.', v: 'Ius sanguinis = občanství po rodičích (krev). Ius soli = podle místa narození (půda).' },
 { s: 'uvp', t: 'Konfederace', p: 'KONfederace: můžeš KONČit, kdy chceš.', v: 'Je to spolek států podle smlouvy, státy si nechávají suverenitu a mohou vystoupit. Z federace se takhle odejít nedá.' },
 { s: 'uvp', t: 'Nezměnitelné jádro Ústavy: čl. 9 odst. 2', p: 'Devítku nesmíš postavit na hlavu. Byla by z ní šestka a po demokracii.', v: 'Změna podstatných náležitostí demokratického právního státu je nepřípustná.' },
 { s: 'uvp', t: 'Senát: 81 senátorů', p: '9 × 9: Senát je velké sudoku. A luští ho lidi nad čtyřicet.', v: 'Senátorů je 81, volí se na 6 let a senátorovi musí být aspoň 40.' },
 { s: 'uvp', t: 'Ústavní soud: 15 soudců na 10 let', p: 'Patnáct minut slávy, ale na deset let.', v: 'Ústavní soud má 15 soudců jmenovaných na 10 let (čl. 84 Ústavy).' },

 { s: 'osp', t: '§ 494: živé zvíře není věc', p: '4–9–4: kočka má čtyři tlapky, devět životů a zase čtyři tlapky.', v: 'Živé zvíře má zvláštní význam a hodnotu jako živý tvor nadaný smysly a není věcí.' },
 { s: 'osp', t: '§ 25: počaté dítě', p: '25. prosince se slaví dítě, na které se čekalo.', v: 'Na počaté dítě se hledí jako na narozené, pokud to vyhovuje jeho zájmům.' },
 { s: 'osp', t: '§ 498: nemovité věci', p: 'Byt za 4,98 milionu. Víc nemovité už to nebude.', v: '§ 498 vymezuje nemovité věci, hlavně pozemky. Všechno ostatní je movité.' },
 { s: 'osp', t: '§ 506: stavba patří k pozemku', p: 'Panelák číslo popisné 506 se ti do kufru nevejde. Kdo má pozemek, má i jeho.', v: 'Součástí pozemku jsou i stavby na něm zřízené: superficies solo cedit.' },
 { s: 'osp', t: 'Součást × příslušenství', p: 'Ucho hrnku, nebo podšálek?', v: 'Součást (ucho) nejde oddělit, aniž se věc znehodnotí (§ 505). Příslušenství (podšálek) je samostatná věc, která hlavní věci slouží (§ 510).' },
 { s: 'osp', t: 'Právní osobnost × svéprávnost', p: 'Osobnost máš od první plenky, svéprávnost až s prvním legálním pivem.', v: 'Osobnost = způsobilost mít práva a povinnosti, od narození. Plná svéprávnost = jednat za sebe, zpravidla od 18 let.' },
 { s: 'osp', t: 'Čtyři podpůrná opatření', p: 'Pan Novák Zase Onemocněl.', v: 'Předběžné prohlášení, Nápomoc při rozhodování, Zastoupení členem domácnosti, Omezení svéprávnosti.' },
 { s: 'osp', t: 'Občanský zákoník: 89/2012 Sb.', p: '89 jako revoluce. A v soukromém právu to revoluce byla.', v: 'Zákon č. 89/2012 Sb., účinný od 1. 1. 2014.' },

 { s: 'rp', t: 'Pět právníků citačního zákona (426)', p: 'PAPež PAvel ULovil MODrého GAviála.', v: 'PAPinianus, PAulus, ULpianus, MODestinus, GAius.' },
 { s: 'rp', t: 'Čtyři části Justiniánovy kodifikace', p: 'INdiáni DIGitálně COpírují NOviny.', v: 'INstitutiones, DIGesta, COdex, NOvellae.' },
 { s: 'rp', t: 'Kdo vedl práci na Digestech', p: 'TRIBONián dostal TŘI BONboniéry: za každý rok práce jednu.', v: 'Komisi vedl Tribonianus a Digesta vznikla za tři roky (530–533).' },
 { s: 'rp', t: 'Detentio × possessio', p: 'DETEntor je jako DETEktiv: věc má v ruce, ale ví, že není jeho.', v: 'Detentor má jen corpus. Držitel má corpus i animus, chce věc mít jako svou.' },
 { s: 'rp', t: 'Lhůty vydržení', p: 'Kůň uteče za rok. Pole nikam nespěchá, to chce dva.', v: 'Podle Zákona dvanácti desek: pozemky 2 roky, ostatní věci 1 rok.' },
 { s: 'rp', t: 'Superficies solo cedit', p: 'Čí je gauč, toho je i kočka, co na něm usnula.', v: 'Povrch ustupuje půdě: stavba patří vlastníkovi pozemku.' },
 { s: 'rp', t: 'Caracalla, rok 212', p: '2–1–2 čteš stejně zepředu i zezadu. A občanem je člověk z kteréhokoliv konce říše.', v: 'Constitutio Antoniniana dala roku 212 občanství skoro všem svobodným obyvatelům říše.' },

 { s: 'mudn', t: 'Prezidenti od roku 1918', p: 'Má Babička Hraje Golf, Zatímco Naše Sousedka Honí Holuby.', v: 'Masaryk, Beneš, Hácha, Gottwald, Zápotocký, Novotný, Svoboda, Husák, Havel. (Beneš byl prezidentem znovu i po válce.)' },
 { s: 'mudn', t: 'Zánik federace: 542/1992 Sb.', p: '5–4–2: odpočet do konce. Trojka chybí, protože se nedohodli.', v: 'Ústavní zákon č. 542/1992 Sb. o zániku ČSFR.' },
 { s: 'mudn', t: 'Federace: 143/1968 Sb.', p: '143 = I love you (1 písmeno, 4 písmena, 3 písmena). Dvě republiky si řekly ano.', v: 'Ústavní zákon č. 143/1968 Sb. o československé federaci, účinný od 1. 1. 1969.' },
 { s: 'mudn', t: 'Ústava 1960: 100/1960 Sb.', p: 'Stovka! Straně to vyšlo na 100 % socialismu.', v: 'Ústava č. 100/1960 Sb. vyhlásila vítězství socialismu a stát přejmenovala na ČSSR.' },
 { s: 'mudn', t: 'Ústavní listina 1920: 121/1920 Sb.', p: '1–2–1 se čte z obou stran stejně. A narozeniny má jen jednou za čtyři roky.', v: 'Ústavní listina č. 121/1920 Sb. byla schválená 29. února 1920.' },
 { s: 'mudn', t: 'Recepční norma: 11/1918', p: 'Jedenáctka: nový mančaft nastoupil, ale hraje podle starých pravidel.', v: 'Zákon č. 11/1918 Sb. založil samostatný stát a převzal rakouské a uherské právo.' },
 { s: 'mudn', t: 'Mírové smlouvy: kdo co', p: 'V jako Velké Německo, Trianon jako tři papriky z Maďarska a svatý Germain pije vídeňskou kávu.', v: 'Versailles = Německo, Trianon = Maďarsko, Saint-Germain = Rakousko.' }
];

// Moje knihovna: vlastní krátké anotace (bez prozrazení děje). Když majitelka přidá knihu se stejným názvem, autor, série a anotace se doplní samy.
// Do repozitáře nepatří, které knihy vlastní – to je jen v jejích datech (S.books).
window.KNIHY = (() => {
  const R = 'Rick Riordan', P = 'Percy Jackson a Olympané', H = 'Bohové Olympu', J = 'J. K. Rowlingová', HP = 'Harry Potter', K = 'Kiera Cassová', SE = 'Selekce';
  return [
    ['Zloděj blesku', 'The Lightning Thief', R, P, 1, 'Percyho vyhodí snad z každé školy a pak ho napadne učitelka matematiky, která není tak docela člověk. Zjistí, že řečtí bohové pořád existují, jeden z nich je jeho táta a on sám je podezřelý z krádeže Diova blesku.'],
    ['Moře nestvůr', 'The Sea of Monsters', R, P, 2, 'Strom, který chrání tábor polokrevných, někdo otrávil. Percy s Annabeth se vydají do Bermudského trojúhelníku pro jedinou věc, která ho může zachránit.'],
    ['Prokletí Titánů', "The Titan's Curse", R, P, 3, 'Bohyně Artemis zmizí a s ní někdo, na kom Percymu záleží. Na cestu se vypraví podivná skupina, které věštba nedává moc nadějí.'],
    ['Bitva o labyrint', 'The Battle of the Labyrinth', R, P, 4, 'Pod Amerikou se táhne Daidalův labyrint, který se pořád mění. Kdo v něm najde cestu první, získá obrovskou výhodu. Vedení výpravy připadne Annabeth.'],
    ['Poslední z bohů', 'The Last Olympian', R, P, 5, 'Percymu bude šestnáct a věštba, před kterou ho všichni varovali, se má vyplnit. O osudu Olympu se rozhoduje v ulicích New Yorku.'],
    ['Pohár bohů', 'The Chalice of the Gods', R, P, 6, 'Percy chce jen dokončit střední a jít s Annabeth na vysokou. Potřebuje k tomu ale tři doporučení od bohů, a ta nejsou zadarmo.'],
    ['Hněv trojité bohyně', 'Wrath of the Triple Goddess', R, P, 7, 'Pohlídat na Halloween bohyni Hekaté její mazlíčky nezní těžce. Jenže Percymu, Annabeth a Groverovi se to samozřejmě vymkne z rukou.'],
    ['Ztracený hrdina', 'The Lost Hero', R, H, 1, 'Jason se probudí ve školním autobuse a vůbec nic si nepamatuje. S Piper a Leem se dostane do tábora polokrevných, kde zrovna všichni hledají Percyho.'],
    ['Neptunův syn', 'The Son of Neptune', R, H, 2, 'Percy přišel o vzpomínky, zůstalo mu jen jedno jméno: Annabeth. Dorazí do tábora, o kterém Řekové neměli mít ani tušení.'],
    ['Znamení Athény', 'The Mark of Athena', R, H, 3, 'Řekové a Římané mají spolupracovat, ale stačí jiskra a je válka. Annabeth navíc čeká úkol, který musí splnit úplně sama.'],
    ['Hádův chrám', 'The House of Hades', R, H, 4, 'Parta je rozdělená: jedni hledají cestu podsvětím, druzí musí na opačném konci světa najít Brány smrti dřív, než bude pozdě. Nejtemnější díl série.'],
    ['Krev Olympu', 'The Blood of Olympus', R, H, 5, 'Gaia se probouzí a posádka Argo II má jen pár dní, aby se dostala do Atén. Závěr celé druhé série.'],
    ['Harry Potter a Kámen mudrců', "Harry Potter and the Philosopher's Stone", J, HP, 1, 'Harry bydlí v přístěnku pod schody, dokud mu v den jedenáctých narozenin obr nepřinese dopis z Bradavic. Najde tam první opravdové přátele a taky někoho, kdo jde po kameni ukrytém pod školou.'],
    ['Harry Potter a Tajemná komnata', 'Harry Potter and the Chamber of Secrets', J, HP, 2, 'Někdo ve škole otevřel Tajemnou komnatu a studenti jeden po druhém zkamení. Harry navíc slyší ve zdech hlas, který nikdo jiný neslyší.'],
    ['Harry Potter a vězeň z Azkabanu', 'Harry Potter and the Prisoner of Azkaban', J, HP, 3, 'Z Azkabanu utekl Sirius Black a všichni jsou přesvědčení, že hledá Harryho. Pravda o minulosti jeho rodičů je ale jiná, než se zdá.'],
    ['Harry Potter a Ohnivý pohár', 'Harry Potter and the Goblet of Fire', J, HP, 4, 'Bradavice hostí Turnaj tří kouzelnických škol. Harry se do něj nepřihlásil, a přesto z poháru vyletí jeho jméno. Díl, ve kterém se série definitivně zlomí do temna.'],
    ['Harry Potter a Fénixův řád', 'Harry Potter and the Order of the Phoenix', J, HP, 5, 'Ministerstvo tvrdí, že se nic neděje, a do školy posílá Umbridgeovou. Harry s přáteli se proto začne potají učit bránit.'],
    ['Harry Potter a princ dvojí krve', 'Harry Potter and the Half-Blood Prince', J, HP, 6, 'Harry najde starou učebnici plnou poznámek podepsaných Princem dvojí krve. S Brumbálem mezitím skládá dohromady Voldemortovu minulost.'],
    ['Harry Potter a relikvie smrti', 'Harry Potter and the Deathly Hallows', J, HP, 7, 'Harry, Ron a Hermiona se do školy nevrátí. Mají úkol od Brumbála, skoro žádné stopy a celý kouzelnický svět proti sobě.'],
    ['Selekce', 'The Selection', K, SE, 1, 'Pětatřicet dívek soutěží v paláci o srdce prince Maxona. America tam být nechce, má totiž doma lásku, o které nikdo neví.'],
    ['Elita', 'The Elite', K, SE, 2, 'V paláci zůstalo jen šest dívek. America váhá mezi princem a svou první láskou a začíná tušit, co všechno království skrývá.'],
    ['První', 'The One', K, SE, 3, 'Selekce končí a vybrat se musí nejen princ, ale i America. Do toho sílí útoky rebelů na palác.'],
    ['Dcera', 'The Heir', K, SE, 4, 'O dvacet let později je na řadě princezna Eadlyn. O vlastní Selekci nestojí, ale pětatřicet nápadníků už je na cestě.'],
    ['Koruna', 'The Crown', K, SE, 5, 'Eadlyn musí dokončit svou Selekci a zároveň se postavit do čela země. Závěr hlavního příběhu.'],
    ['Šťastně až navěky', 'Happily Ever After', K, SE, 6, 'Povídky ze světa Selekce, ve kterých dostanou slovo i ti ostatní: královna, Maxon, Aspen nebo Marlee. K tomu bonusové scény.']
  ].map(([t, e, a, sr, n, d]) => ({ t, e, a, sr, n, d }));
})();

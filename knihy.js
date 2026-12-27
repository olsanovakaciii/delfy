// Moje knihovna: vlastní krátké anotace (bez prozrazení děje). Když majitelka přidá knihu se stejným názvem, autor, série a anotace se doplní samy.
// Do repozitáře nepatří, které knihy vlastní – to je jen v jejích datech (S.books).
window.KNIHY = (() => {
  const R = 'Rick Riordan', P = 'Percy Jackson a Olympané', H = 'Bohové Olympu';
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
    ['Krev Olympu', 'The Blood of Olympus', R, H, 5, 'Gaia se probouzí a posádka Argo II má jen pár dní, aby se dostala do Atén. Závěr celé druhé série.']
  ].map(([t, e, a, sr, n, d]) => ({ t, e, a, sr, n, d }));
})();

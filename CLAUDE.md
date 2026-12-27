# Můj rok – studentský plánovač 2027

Osobní plánovač (PWA) majitelky repozitáře. Běží na GitHub Pages:
https://olsanovakaciii.github.io/muj-rok-planovac/

## Pravidla práce
- **Jediné místo pro změny je tento repozitář.** Žádné kopie jinde, žádné artefakty navíc.
- Změny commitovat a pushovat rovnou na `main` (bez pull requestů) – Pages se nasadí samo.
- Celé UI i komunikace s majitelkou **česky**, stručně a srozumitelně (není programátorka).
- Šetřit tokeny: číst jen potřebné části souborů, screenshoty jen když jde o vzhled.
- Po změně v `index.html` zvýšit verzi cache v `sw.js` (`planovac-vN`), jinak se nová verze v nainstalované aplikaci neukáže.

- **Majitelka chce jednu stránku, ne dvě:** studium se otevírá jen uvnitř plánovače. Nezakládat další weby ani artefakty.
- **Žádné vymyšlené předměty** (statistika, mikroekonomie, marketing…). `clean()` v `index.html` maže ukázkové předměty z první verze, které zůstaly v uložených datech.

## Akademický rok 2026/27 (`YR` v index.html)
Výuka ZS skončila 18. 12. 2026, do 3. 1. vánoční prázdniny, od 4. 1. 2027 zkouškové, od 15. 2. 2027 letní semestr. Hodiny z `S.classes` se v kalendáři ukazují až od `YR.ls`.

- **Repozitář je veřejný:** nepsat sem nic osobního o majitelce (zdraví, diagnózy, kontakty), ani do commitů.

## Stavba
- `index.html` – celá aplikace (HTML + CSS + JS v jednom souboru, bez buildu).
  - Sekce přes hash: `#prehled` (kalendář den/týden/měsíc, nejbližší termíny, dnes ze studia), Osobní: `#dnes`, `#kalendar` (vlastní události `S.events`, opakování týden/měsíc/rok, propisují se do Přehledu), `#poznamky`, `#nakup` (`S.shop` po odděleních, samo zařadí, „Kupuju často“ = `S.shopHist`), `#jidlo` (jídelníček na 7 dní od dneška, `S.meals[datum]` sn/s1/ob/s2/ve, kopie z minulého týdne, suroviny do nákupu – **žádné kalorie ani dietní věci**), `#denik` (`S.diary[datum]`), `#knihy` (`S.books`, stav w/r/d), `#cile`; Škola: `#studium[/cesta]` (studijní portál v rámu `#stF`, viz níže), `#skola` (zkoušky z `ST.sum.exams` + vlastní termíny), `#semestr` (platný rozvrh `S.classes` + sestavení rozvrhu na další semestr `S.sem2`: předměty, akce ze STAGu, výběr, kolize, „Použít jako můj rozvrh“ → `S.classes`; akce mají `p` = ''/L/S (lichý/sudý týden, kolize to respektují); `STAG27` = akce LS 2026/27 z fotek ze STAGu (bez hybridních skupin pro mobility), nahrají se samy; `s2Gen()` projde všechny kombinace bez kolize a vybere varianty `S.sem2.vars` (nejméně oken, nejméně dní, bez 8:00, bez večerů, volný den, rodilý mluvčí, podle přání `S.sem2.pref`)); `#nastaveni` = `Prefs.panel()` (profil + přístupnost, ukládá do stavu studia a přes `Cloud.putTo('studium')`).
  - Stav je jeden objekt `S` (návyky, doplňky, rozvrh `classes`, termíny `dls`, poznámky, cíle, `days` = denní záznamy podle data, max 60 dní).
  - Ukládá se do `localStorage` (klíč `planovac`) + volitelně do Supabase.
  - **Výchozí je „Klidný“ vzhled** (`data-look=klid`, `Prefs` → `set.look`): bílá, modrá #1f4e79, oranžová jen na hlavní tlačítko, Archivo + Inter, bez vzorů, bez bočního menu – podle „Moje studium PF“, které majitelce fungovalo nejlíp. Nepřidávat do něj barvy ani ozdoby. Druhý vzhled „Růžový“ (`look: ozdobny`) se zapíná mašličkou `#masle` v hlavičce nebo v Nastavení.
  - Vzhled Ozdobný (podle jejích videí): **světlý** (tmavý nechce) – jemně růžové pozadí, bílé karty, růžová `--hot #a8326a`, růžové menu, nadpisy Playfair Display, pozdrav Great Vibes, text Outfit. Domů: složky se zvířecími vzory (`vzory.js`), kroužky dne, Top 3 (`S.top`), odpočet zkoušky, rok v okýnkách (`S.yr`). **Domů musí zůstat klidné:** jedna věc teď (`renderNow()`), čtyři složky, zbytek ve dvou sbalených `details.viac`; menu má čtyři položky a „Všechno ostatní“. Nic dalšího natvrdo nepřidávat. Na mobilu spodní lišta `.dock` + vysouvací menu.
- `#asistent` – AI asistent (chat, historie `S.chat` max 40). Kontext z plánovače skládá `aiCtx()`, volá `Cloud.ask('asistent', …)` → Supabase Edge Function `supabase/functions/asistent/index.ts` (Claude `claude-opus-5-5`, effort low; smí jen ID účtu majitelky v `ALLOWED`; klíč = secret `ANTHROPIC_API_KEY` v Supabase). Po změně funkci znovu nasadit.
- `cloud.js` – společné přihlášení (e-mail + heslo, registrace, zapomenuté heslo) a synchronizace pro obě části. `Cloud.init({table,get,set,status})`.
- `studium/` – studijní portál. Běží v rámu uvnitř plánovače (`html.emb` = barvy a písmo plánovače, schovaná vlastní hlavička), přímá adresa přesměruje na `#studium/…`. Rám se načte na pozadí při startu, aby byl `P.sum` čerstvý. `app.js` logika, `data/` obsah předmětů převzatý z artefaktu „Moje studium PF“ (data-rp.js, data-mudn.js, data-extra.js, data-pribehy.js, data-cisla.js) a `img/` (portréty, mapy ze slidů). `hry.js` = procvičování (#h/<předmět>/<hra>): kvíz, spojovačky, časová osa, lidé, mapy v čase, příběhy s předčítáním, čísla předpisů, citace, poslech, cvičné zkoušky s časomírou.
  - Předměty zimního semestru 2026/27 (PF UP Olomouc): `data-tp.js` Teorie práva 1 (zk. 4. 1. 2027 11:00 LB–AUL), `data-uvp.js` Úvod do veřejného práva (zk. 15. 1. 13:00 LB–MS2, 36 okruhů), `data-osp.js` Obecná část soukromého práva 1 (zápočet 19. 1. 9:00 LB–B.31) + `SUBJ_UDS` Úvod do studia (zk. 8. 1. 10:00 LB–K.11p, jen termín). Obsah = výtah od Clauda podle sylabů ze STAGu (`ai: true` → v UI upozornění „platí skripta“). Římské právo a MÚDN mají termíny v prosinci (proběhly).
  - `P.passed[id]` = předmět splněn (zmizí z plánu a kalendáře), odkaz „Klikla jsem omylem – vrátit“. U předmětu je volba **„Předmět splněn“ / „Příprava na další termín“** (přání majitelky z 27. 12. 2026, ruší dřívější zákaz): `askRound` → `startRound` vynuluje úkoly předmětu, uloží nový termín a plán se počítá od dneška (`P.round[id]` {n, from, prev}; `undoRound` vrátí). Pro kolo se plán dělá i u `ai` předmětů. Apollo o dalších termínech sám nezačíná. Pak následuje rozbor `#rozbor/<předmět>` (`viewAna`, 3 přeskočitelné otázky → `P.ana[id]` {why, ch, next}); `anaOrder` podle něj řadí plán: neumím první a znovu zpaměti (`zp-<kapitola>`), umím jen otázkami, nanečisto `nan-1/2`, rezerva 2 dny. Datum jde změnit jen polem Termín.
  - Bez linkovaného pozadí (majitelku rozptyluje).
  - Stav `P` v localStorage `studium` + tabulka `studium`. Do `P.sum` ukládá souhrn (zkoušky, dnešní plán, plán na 3 týdny), který čte plánovač (Přehled + kalendář).
  - Plán: zbylé úkoly (`planOrder` / `fixedPlan`) se rovnoměrně rozpočítají do dnů před zkouškou; termín jde přepsat (`P.exam`).
- Učení krok za krokem: `#uc/<předmět>/<úkol>` (`lesSteps`: tip → čtení → kousky + doplňovačka `cloze` → otázky zpaměti → vlastními slovy; rozpracované v `P.les`, věty v `P.words`). `#opak[/předmět]` = opakování: `P.rev['předmět|úkol|otázka'] = [stupeň, datum]`, rozestupy `GAP` 1/3/7/16/35 dní, plní ho lekce i kvíz (`rate`). Vždy jen jeden krok na obrazovce.
- Vzory složek (`vzory.js`) jen v růžovo-vínové paletě, žádná zelená, oranžová ani hnědá.
- `prefs.js` (kořen, načítá plánovač i portál) – osobní nastavení: profil `P.me` {name, call (oslovení), g: f/m/n → `Prefs.g()` pro rod}, `P.set` (písmo pro dyslexii = preset Lexend + mezery, pokročilé: font/velikost/řádkování/mezery/šířka řádku/pozadí, vysoký kontrast, jiné barvy pro správně/špatně, klidný režim, pohyb, zvuky, vibrace, hlášky, rychlost a hlas předčítání). Tlačítko `.say` přečte nejbližší `[data-read]`. Písma lokálně ve `fonts/`.
- Portál (2. verze): `#vitej` (založení profilu, 3 kroky), `#domu` (energie 1–5, „Dnes mám málo sil“ = 2 úkoly, vyber si ze dvou, jen 2 minuty, „Příště začni tady“, co tě dnes čeká, razítka), `#rocnik` → `#zimni` (letní zamčený do zkouškového), `#hry` (hlášky postav CHARS, sbírka se odemyká), `#odmeny` (razítka, odznaky BADGES, menu odměn), `#nastaveni`, `#fokus[/předmět/úkol]` (velký kruhový časovač, šum hnědý/déšť/kavárna přes Web Audio, parťák, 💭 parkoviště myšlenek → plánovač je importuje do Poznámek/Nápady). Pauzy: připomínka po `brk` min, pojistka proti hyperfokusu po `hyper` min. Hry navíc: rychlovka, pexeso, kapitola jako video (snímky z `ex`, čtené nahlas). Odškrtnutí překresluje na místě (`rerender`), nahoru skáče jen při navigaci.
- Materiály jsou v jejím počítači na ploše, složka `PF UPOL/prvák - zimák` (veřejko, teorka, soukromko, legal english, úvod, říman, dějiny). TP, ÚVP a Soukromé právo jsou podle nich doplněné v `studium/data/data-doplnky.js` (načítá se poslední, vypíná `ai`, takže plán běží). **Do veřejného repozitáře nekopírovat přednášky, zadání zkoušek ani seminární příklady – vždy vlastní formulace.** Předmětu „soukromko“ neříkat OSP, majitelka mu říká soukromko nebo MOSP; v UI je „Soukromé právo 1 (MOSP1)“, krátce „Soukromko“ (id zůstává `osp`).
- **Skripta k veřejku** (`skripta.js` + `data/skripta-uvp.json` {C kapitoly, T tahák} + `img/uvp/*.webp`, načítá se až při otevření): čtečka `#skripta/uvp[/<okruh>|/tahak]`, hledání. Lekce `#uc/uvp/u1–u36` se skládá z nich (`Skr.steps`): část textu → ověření (`check`) → roztřiď / seřaď (`U`) → nakresli schéma → otázky zpaměti → písemná odpověď se vzorem (`P.pis`, rozepsané v `P.draft`) → v kostce. 17 vlastních cvičných zkoušek v `data-uvp-zk.js`. Zdroj je majitelčino PDF; jména vyučujících a zadání skutečných zkoušek jsou záměrně vynechaná (veřejný web) – nevracet. Další předmět = nový JSON ve stejném tvaru + id do `HAS`.
- **`pomoc.js`** (`Pom`): slabá místa `#slabiny[/předmět]` + `#trenink[/předmět[/úkol]]` (`P.slab`, plní `Pom.log` z lekcí, kvízů, třídění, zkoušek; po úspěchu ubývá), popisování `#popis/uvp/<schéma>` (84 schémat, `P` ve `skripta-uvp.json` = zakryté obdélníky v %) a vlastní obrázky `#popis/moje` (jen IndexedDB v zařízení), plovoucí Apollo `#apoB` (vysvětli jednoduše, zkus mě, co znamená, 10 minut spolu; jde přetáhnout, vypnout `set.bud`). Bez AI.
- `PRIPADY` (data-doplnky.js) = příklady ze života, hra `#h/<předmět>/pripady`; `#h/<předmět>/ustni` = ústní zkoušení (losování, příprava, mluvení, osnova, doplňující otázka; `P.uz`). `#slovnik` = slovníček (kartičky + RP_LAT + LE_LAT + Legal English, filtr předmět/jazyk). Parťák ve fokusu je Apollo.
- **Domů: checklist `#ckl`** (Škola z `P.sum.sk` = `dayList()`, s „Nejdřív/Pak“ a „Máš chuť pokračovat?“; Osobní = `S.todo`, Top 3, tři věci na týden, návyky). Školu odškrtává přes `StudyApi.toggle` v rámu. Vždy jen 3 položky, zbytek pod „Ukázat všechno“.
- `#skola`: kredity `S.kred` = **obyčejné počítadlo, přidává si je sama**; „Přidat zkoušky do kalendáře“ = `.ics` (upozornění 7, 3 a 1 den předem). `#nedele` (`S.week[pondělí]`), `#baleni` (`S.pack.ol/dom`, `k` = pokaždé), `#knihy` = Moje knihovna (`S.books` + own, r, rv, d; anotace z `knihy.js` podle názvu – nové psát tam, ale neuvádět, co vlastní). Záloha v Nastavení. Načítání údajů o knihách z cizích webů nechtěla.
- **Nic placeného** – AI klíč pro Apolla nechce, nenabízet.
- **Žádné „Bez cukru“ ani jiné dietní/váhové počítadlo – majitelka nechce toxicitu.**
- `config.js` – `supabaseUrl` a `supabaseKey` (anon/publishable – veřejné). Prázdné = jen lokální ukládání.
- `supabase.sql` – tabulka `planner` (user_id, data jsonb, updated_at) s RLS „každý jen svůj řádek“.
- Synchronizace: přihlášení e-mailem a heslem (cloud.js), novější verze vyhrává podle `ts`.
- Logo `icons/logo.svg` (z něj PNG ikony): sova Athény (univerzita, moudrost) před sluncem Apolla (asistent) na otevřené knize. Vlastní kresba, ne znak univerzity (ten je chráněný).
- `manifest.webmanifest`, `sw.js`, `icons/` – instalace na plochu, offline.

## Stav / co zbývá
- [x] Supabase: projekt `muj-rok-planovac` (ref `agublaqheqnttosqcuvc`, Frankfurt), tabulka z `supabase.sql`, `config.js` vyplněn.
- [x] Supabase: Site URL + Redirect URL nastaveny (majitelka).
- [x] Portál krok 1: předměty, odpočet, plán dne, úkol s kvízem, časovač, kartičky, Jsem ztracená, vlastní předměty.
- [x] Portál krok 2: kvízy napříč kapitolami, spojovačky (`match`), časové osy, mapy (obrázky z artefaktu, `CZ_MAPY`), příběhy (`MUDN_PRIBEHY`), čísla předpisů (`MUDN_CIS`), cvičné zkoušky s časomírou.
- [x] Předměty a termíny zkoušek doplněny (ukázkový rozvrh a termíny v plánovači odstraněny).
- **Apollo** = majitelčin vymyšlený AI asistent (`#asistent`, na Domů i v menu). `apLocal()` umí bez AI zapsat událost/úkol/nákup, zkoušky, plán na 3 věci, „nevím kde začít“. Zbytek jde do Edge Function; bez klíče slušně řekne, co umí. Klíč do Supabase si vkládá majitelka sama.
- Rozvrh LS: majitelka chce **vždy volný pátek**. Bartoň (MZP1) učí seminář jen v pátek → zatím vyřazen; kdyby přidal jiný termín, doplnit do `STAG27`. Výběr se ukládá tlačítkem Uložit (`S.sem2.saved`), nové varianty nikdy nepřepíšou výběr samy.
- [x] Legal English: slovíčka podle 4 témat (termín není).
- [ ] TP kapitoly 3–10 (nemá k nim zápisky) a přednášky ÚVP 2, 6, 7 ověřit, až přibudou.
- [x] Akce LS 2026/27 ze STAGu + varianty rozvrhu (MPDSP, MÚZOS, MZP1 zatím jen zkratky – doplnit plné názvy a kredity).
- [ ] Rozvrh výuky na letní semestr (až si vybere), skutečné cíle a návyky (až je pošle). Sylabus k Úvodu do studia.

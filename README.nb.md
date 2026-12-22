# DuoRack

Et printet bordrack til tre Lenovo Tiny, en switch med 8 porter, en Raspberry Pi og strømklossene. To rammer stables på fire tapper og låses med åtte like skruer.

**[Se det bygge seg selv](https://zappyemil.github.io/duorack/)** · [Bildemanual (PDF)](docs/manual/duorack-manual.pdf) · [Last ned printfilene](https://github.com/ZappyEmil/duorack/releases/latest) · [English](README.md)

![DuoRack ferdig montert](docs/img/front.jpg)

> **Nytt design, ikke printet ennå.** Alt under kommer fra 3D-modellen, sliceren og beregning. Print prøvebiten først.

## Print

**[duorack-all-plates.3mf](print/duorack-all-plates.3mf)** har alt i ett prosjekt, med én plate per utskrift. Åpne den i OrcaSlicer og skriv ut platene i rekkefølge. Prøvebiten og switch-innsatsen kommer først, så dårlig passform viser seg før de lange utskriftene. Bytt fra svart til hvit før plate 7.

Delene er nesten like store som printplaten, så de kan ikke dele plate. De samme delene som enkeltfiler, med samme nummer:

<!--TABLE-->
| Plate | Del | Farge | Vekt | Tid |
|---:|---|---|---:|---:|
| 1 | [Prøvebit](print/1-test-coupon.3mf) | valgfri | 14,4 g | 1 t 5 min |
| 2 | [Switch-innsats](print/2-switch-insert-black.3mf) | svart | 50,8 g | 2 t 59 min |
| 3 | [Pi-innsats](print/3-pi-insert-black.3mf) | svart | 55,2 g | 3 t 17 min |
| 4 | [Nedre ramme](print/4-lower-frame-black.3mf) | svart | 150,7 g | 11 t 6 min |
| 5 | [Lokk](print/5-lid-black.3mf) | svart | 56,0 g | 3 t 27 min |
| 6 | [Luke](print/6-door-black.3mf) | svart | 22,8 g | 1 t 33 min |
| 7 | [Øvre ramme](print/7-upper-frame-white.3mf) | hvit | 107,3 g | 8 t 47 min |
| | **Racket, uten prøvebiten** | svart 335 g, hvit 107 g | **442,7 g** | **31 t 8 min** |
<!--/TABLE-->

Slicet i OrcaSlicer for Anycubic Kobra 2 Neo: PLA, 0,4 mm dyse, 0,2 mm lag, 3 vegger, 15 % fyll, 4 mm brim, ingen støtte. Vekten er med brim. Tiden er slicerens anslag, så regn med litt avvik på printeren. Innstillingene ligger i 3MF-filene. Med en annen printer velger du din egen printer og egne innstillinger, eller bruker STL-filene i [`print/`](print). Behold retningen delene har i filen.

De største delene trenger 211 × 197 mm av platen med brim, og 170 mm høyde.

## Kjøp

- 8 stk. M4×10 med sylinder- eller panhode. Ikke 12 mm, de er for lange.
- 4 stk. M2,5×6 til Raspberry Pi
- 5 keystone-kontakter med RJ45 på begge sider
- 4 selvklebende gummiføtter, ca. 12 mm brede

## Prøvebiten

1. Sett lommen på tappen. Den skal gli på med fingerkraft.
2. Skru inn en M4×10 for hånd. Stopp hvis tappen sprekker.
3. Klikk inn en keystone, og skru en M2,5 i den lille sokkelen.

Er noe for trangt eller for løst, endrer du `gap`, `m4tap` eller `key` i [`cad/dims.mjs`](cad/dims.mjs) og bygger på nytt.

## Montering

![De ti monteringsstegene, tegnet etter hverandre](docs/img/assembly.gif)

[Bildemanualen](docs/manual/duorack-manual.pdf) viser de samme stegene uten ord.

1. Fest de fire gummiføttene under den nedre rammen, så langt ut i hjørnene som mulig. Da velter racket mindre lett.
2. Senk switchen ned i panelet sitt, med portene frem.
3. Klikk de fem keystone-kontaktene inn i Pi-panelet bakfra.
4. Sett Pi-en ned rett bak panelet, skyv den frem og fest den med fire M2,5-skruer.
5. Legg strømklossene i den nedre rammen. Før kablene ut gjennom de tre åpningene bak. En strømplugg på 28 × 20 mm går gjennom.
6. Sett den øvre rammen på de fire tappene. Skru inn fire M4-skruer fra sidene.
7. Sett lokket på tappene. Fire skruer til.
8. Løft fronten på hver PC over den lille leppa, skyv inn og senk.
9. Sett inn switch-panelet og Pi-panelet på samme måte.
10. Hekt luka over de to fremre hyllene.

Kabler: Hver PC går fra baksiden og inn bak i en keystone. En kort kabel på fronten går videre til switchen. Den fjerde keystonen tar kabelen fra ruteren, og den femte er ledig. Pi-en går rett til switchen.

## Egne paneler

Hver enhet får én høydeenhet (1U, 44,45 mm). Bredden, 204 mm, er rackets egen, så paneler laget for 10-tommers rack passer ikke. Start med det [blanke panelet](print/extra-blank-insert.stl) og målene i [MODULES.md](MODULES.md).

## Mål dette først

- PC-en kan være opptil 180 mm bred og 37 mm høy med føtter. Sitter gummiføttene nærmere sidekanten enn ca. 6 mm, må de av.
- Switchen er regnet som TP-Link TL-SG108E, 158 × 101 × 25 mm. Åpningene er plassert etter tegninger og bilder. Print switch-panelet før rammene, og hold switchen opp mot det.
- Raspberry Pi 5 er regnet med Active Cooler, og de tre strømklossene med ca. 105 × 44 × 29 mm hver.

Hele racket er 204 mm bredt, 193 mm dypt og 306 mm høyt.

Trekk ut én PC om gangen. Med alle tre ute kan racket velte av seg selv. Hold igjen med en hånd når du setter inn en plugg, og legg ikke mer enn en halv kilo på lokket. PLA mykner rundt 55–60 °C, så hold racket unna lukkede skap og direkte sol.

Kontroller og byggesteg står i den [engelske versjonen](README.md#checks).

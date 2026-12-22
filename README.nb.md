# DuoRack

Et printet bordrack til tre Lenovo Tiny, en switch med 8 porter, en Raspberry Pi og strømklossene. To rammer stables på fire tapper og låses med åtte like skruer.

**[Se det bygge seg selv](https://zappyemil.github.io/duorack/)** · [Bildemanual (PDF)](docs/manual/duorack-manual.pdf) · [Last ned printfilene](https://github.com/ZappyEmil/duorack/releases/latest) · [English](README.md)

![DuoRack ferdig montert](docs/img/front.jpg)

> **Nytt design, ikke printet ennå.** Alt under kommer fra 3D-modellen, sliceren og håndberegning. Print prøvebiten først.

## Print

**[duorack-all-plates.3mf](print/duorack-all-plates.3mf)** har alt i ett prosjekt, med én plate per utskrift. Åpne den i OrcaSlicer og skriv ut platene i rekkefølge: prøvebit, switch-innsats, Pi-innsats, nedre ramme, lokk, luke, øvre ramme. Bytt fra svart til hvit før plate 7.

Delene er nesten like store som printplaten, så de kan ikke dele plate. Du kan også ta dem én og én:

<!--TABLE-->
| Fil | Farge | Vekt | Tid |
|---|---|---:|---:|
| [Prøvebit](print/0-test-coupon.3mf) | valgfri | 13,0 g | 1 t 2 min |
| [Nedre ramme](print/1-lower-frame-black.3mf) | svart | 139,9 g | 10 t 36 min |
| [Øvre ramme](print/2-upper-frame-white.3mf) | hvit | 98,9 g | 7 t 58 min |
| [Lokk](print/3-lid-black.3mf) | svart | 51,8 g | 3 t 14 min |
| [Luke](print/4-door-black.3mf) | svart | 22,8 g | 1 t 33 min |
| [Switch-innsats](print/5-switch-insert-black.3mf) | svart | 45,8 g | 2 t 35 min |
| [Pi-innsats](print/6-pi-insert-black.3mf) | svart | 46,8 g | 2 t 45 min |
| **Racket, uten prøvebiten** | svart 307 g, hvit 99 g | **406,0 g** | **28 t 41 min** |
<!--/TABLE-->

Slicet i OrcaSlicer for Anycubic Kobra 2 Neo: PLA, 0,4 mm dyse, 0,2 mm lag, 3 vegger, 15 % fyll, 4 mm brim, ingen støtte. Vekten er med brim. Tiden er slicerens anslag, så regn med litt avvik på printeren. Innstillingene ligger i 3MF-filene. Behold retningen delene har i filen.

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

1. Fest de fire gummiføttene under den nedre rammen.
2. Senk switchen ned i panelet sitt, med portene frem.
3. Klikk de fem keystone-kontaktene inn i Pi-panelet bakfra.
4. Sett Pi-en ned rett bak panelet, skyv den frem og fest den med fire M2,5-skruer.
5. Legg strømklossene i den nedre rammen. Før kablene ut bak.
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

Trekk ut én PC om gangen. Med alle tre ute er racket nær å velte av seg selv. PLA mykner rundt 55–60 °C, så hold racket unna lukkede skap og direkte sol.

Kontroller og byggesteg står i den [engelske versjonen](README.md#checks).

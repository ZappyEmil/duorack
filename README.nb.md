# DuoRack

Et printet bordrack til tre Lenovo Tiny, en switch med 8 porter, en Raspberry Pi og strømklossene. To rammer stables på fire tapper og låses med åtte like skruer.

**[Åpne 3D-visningen](https://zappyemil.github.io/duorack/)** · [Last ned printfilene](https://github.com/ZappyEmil/duorack/releases/latest) · [English](README.md)

![DuoRack ferdig montert](docs/img/front.jpg)

> **Nytt design, ikke printet ennå.** Alt under kommer fra 3D-modellen, sliceren og håndberegning. Print prøvebiten først.

## Print

<!--TABLE-->
| Fil | Farge | Vekt | Tid |
|---|---|---:|---:|
| [Prøvebit](print/0-test-coupon.3mf) | valgfri | 12,9 g | 1 t 1 min |
| [Nedre ramme](print/1-lower-frame-black.3mf) | svart | 139,9 g | 10 t 36 min |
| [Øvre ramme](print/2-upper-frame-white.3mf) | hvit | 98,9 g | 7 t 58 min |
| [Lokk](print/3-lid-black.3mf) | svart | 51,8 g | 3 t 14 min |
| [Luke](print/4-door-white.3mf) | hvit | 22,7 g | 1 t 33 min |
| [Switch-innsats](print/5-switch-insert-black.3mf) | svart | 42,1 g | 2 t 25 min |
| [Pi-innsats](print/6-pi-insert-black.3mf) | svart | 47,4 g | 2 t 42 min |
| **Racket, uten prøvebiten** | svart 281 g, hvit 122 g | **402,8 g** | **28 t 28 min** |
<!--/TABLE-->

Slicet i OrcaSlicer for Anycubic Kobra 2 Neo: PLA, 0,4 mm dyse, 0,2 mm lag, 3 vegger, 15 % fyll, 4 mm brim, ingen støtte. Vekten er med brim. Tiden er slicerens anslag, så regn med litt avvik på printeren. Innstillingene ligger i 3MF-filene. Behold retningen delene har i filen.

## Kjøp

- 8 stk. M4×10 med sylinder- eller panhode. Ikke 12 mm, de er for lange.
- 4 stk. M2,5×6 til Raspberry Pi
- 4 keystone-kontakter
- 4 små selvklebende gummiføtter

## Prøvebiten

1. Sett lommen på tappen. Den skal gli på med fingerkraft.
2. Skru inn en M4×10 for hånd. Stopp hvis tappen sprekker.
3. Klikk inn en keystone, og skru en M2,5 i den lille sokkelen.

Er noe for trangt eller for løst, endrer du `gap`, `m4tap` eller `key` i [`cad/dims.mjs`](cad/dims.mjs) og bygger på nytt.

## Montering

![DuoRack tatt fra hverandre](docs/img/open.jpg)

1. Legg strømklossene i den nedre rammen. Før kablene ut bak.
2. Sett den øvre rammen på de fire tappene. Skru inn fire skruer fra sidene.
3. Sett lokket på tappene. Fire skruer til.
4. Løft fronten på hver PC over den lille leppa, skyv inn og senk.
5. Bryt de tynne finnene ut av de to innsatsene. Skru fast Pi-en, klikk inn keystone-kontaktene, og sett inn begge på samme måte som PC-ene.
6. Hekt luka over de to fremre hyllene.

## Mål dette først

- PC-en kan være opptil 180 mm bred og 37 mm høy med føtter. Sitter gummiføttene nærmere sidekanten enn ca. 6 mm, må de av.
- Switchen er regnet som TP-Link TL-SG108E, 158 × 101 × 25 mm.

Trekk ut én PC om gangen. Med alle tre ute er racket nær å velte av seg selv. PLA mykner rundt 55–60 °C, så hold racket unna lukkede skap og direkte sol.

Kontroller og byggesteg står i den [engelske versjonen](README.md#checks).

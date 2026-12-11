# Astral Virtual Mathematics Laboratory — V0.2

**Five complete interactive mathematical experiments** · 11 December 2026

Online index (Experiment 001): https://astralrandd.github.io/Standards-Converter-Lab/labs/mathematics/

| Experiment | Interactive simulator | Illustrated Student's Manual |
|---|---|---|
| 001 — Common Denominators | [index.html](index.html) | [student-manual.html](student-manual.html) |
| 002 — Lowest Common Multiples | [experiment-002.html](experiment-002.html) | [manual-002.html](manual-002.html) |
| 003 — Highest Common Factors | [experiment-003.html](experiment-003.html) | [manual-003.html](manual-003.html) |
| 004 — Prime Factorisation | [experiment-004.html](experiment-004.html) | [manual-004.html](manual-004.html) |
| 005 — Negative Numbers | [experiment-005.html](experiment-005.html) | [manual-005.html](manual-005.html) |

The lab forms the mathematics section of Astral Engineering's public [Virtual Laboratories](../index.html). A consistent navigation bar on every experiment lets students move through all five subjects.

## Educational approach

**Don't just calculate it: understand it.** Aimed at thoughtful adults returning to elementary mathematics.

- **001:** Customisable fraction bars, a three-stage demonstration, visual subdivisions, LCM/HCF calculations, equivalent fractions and improper sums.
- **002:** Two sequences of multiples travel along a shared number line, with stages for revealing each and identifying the first common multiple.
- **003:** Reveal and highlight shared factors, then step through each quotient and remainder of Euclid's algorithm.
- **004:** Split composite circles into a factor tree and reconstruct the original integer from its prime factors and powers.
- **005:** Number-line arrows illustrate signed addition and multiplication; distributive-law reasoning explains why two negative factors multiply to a positive.

Each printable manual contains objectives, worked examples, procedures, misconceptions, exercises and answers.

## How to run offline

Each simulator is **a single self-contained HTML file** with embedded CSS, JavaScript and SVG. Save the corresponding file and open it in a current browser. An internet connection is not required for the calculation or illustrations. Save other experiments and manuals in the same folder if you also want navigation between them while offline.

The source includes no external code libraries, fonts, analytics or network APIs. Each HTML page declares a Content Security Policy that blocks scripted connections and external resources, while allowing its embedded CSS and JavaScript.

## Checking and limitations

The [limited software security inspection](security-review.html) records the checks done on V0.2. Four new JavaScript simulators passed syntax parsing and selected mock-DOM interaction tests. Experiment 001 previously passed 121 independently checked denominator-pair arithmetic cases and its original simulated interaction tests. New experiments were also reviewed for external dependencies, browser storage, network APIs and HTML injection sinks.

**This is not an independently certified security assessment, a real-browser accessibility audit or a full OWASP test.** Further manual browser checks are recommended.

All experiments have bounded integer inputs: 001 uses numerator 0..denominator and denominators 2..12; 002 uses 2..12; 003 uses 2..84; 004 uses 2..144; 005 uses integers −8..8. In 001, LCM is taken over the entered denominators (which may not have been reduced).

## Project layout and future ideas

For simplicity V0.2 lives inside `AstralRandD/Standards-Converter-Lab/labs/mathematics` rather than requiring another GitHub Pages repository. Future work could include arbitrary user-chosen branches in factor trees, a graphical proof of negative multiplication using a distributive rectangle, and follow-up work on algebra.

Project: Astral Engineering · Education and research.

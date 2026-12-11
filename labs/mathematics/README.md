# Astral Virtual Mathematics Laboratory — Experiment 001

**Why do fractions need a common denominator?**  
Edition V0.1 · 11 December 2026

Live laboratory: https://astralrandd.github.io/Standards-Converter-Lab/labs/mathematics/

## Contents

- [index.html](index.html) — responsive, interactive fraction-bar laboratory.
- [student-manual.html](student-manual.html) — printable Student's Manual, with experiments, worked examples and answers.
- [security-review.html](security-review.html) — limited, transparent source-inspection record (not an accredited security certificate).

## How to experiment

Set numerator and denominator for two fractions. Press **Step 1** to subdivide the two bars into equal-sized parts, and **Step 2** to combine them. Compare the displayed multiples and Euclidean algorithm, and open *Show the mathematical reasoning* for an algebraic explanation.

Presets cover 1/3 + 1/4, 1/2 + 1/4, 2/3 + 3/4, and 3/5 + 2/7.

Both input fractions range from 0 to 1. The denominator range is 2–12. The sum can exceed one whole.

The simulator uses LCM of **entered denominators**. For example, 2/4 + 1/6 is first treated in twelfths; simplifying 2/4 to 1/2 first makes sixths sufficient. The manual explores the distinction.

## Running offline

Download `index.html` and open it directly in a browser. The program's HTML, CSS and JavaScript are in one file. No build step, packages or network are needed for the simulator. Save `student-manual.html` and `security-review.html` separately if you also want those documents offline.

The manual has **Print / save as PDF**, and a **Save manual** option.

## Checks carried out for V0.1

- JavaScript syntax parsed successfully.
- Mock-DOM interaction checks for original bars, both conversion steps, examples, improper sums and input bounds passed.
- Independent GCD/LCM checks passed for all 121 ordered denominator pairs from 2 through 12.
- Static inspection found no external libraries, scripted network requests, local-file reading code, cookies, tracking code, or HTML-string injection.
- A restrictive Content Security Policy meta tag is supplied to limit external resources and network connections.

**Important:** These are focused, AI-assisted source and simulated-DOM checks, not physical-browser penetration testing, independent security assurance or full OWASP compliance. Review [the inspection record](security-review.html) for limitations. Browser/host security remains relevant.

## Roadmap

Experiment 002 — Lowest Common Multiples; 003 — Highest Common Factors; 004 — Prime Factorisation; 005 — Negative Numbers. **Not built yet.**

Published as a folder in `AstralRandD/Standards-Converter-Lab` so it appears immediately in the shared Astral Virtual Laboratories front page. It can be moved to a dedicated `mathematics-laboratory` repository later if preferred.

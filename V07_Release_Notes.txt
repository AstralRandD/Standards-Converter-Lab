ASTRAL ENGINEERING — VIRTUAL TELEVISION LABORATORY V07
Technical Bulletin No. 24 | 29 November 2026

INSTALLATION
Extract the entire ZIP into a new Development\V07 folder. Open index.html
in a modern desktop browser. Keep all subfolders together. No internet,
server, installation or external library is required. Preserve V06 separately.
F11 toggles full-screen mode in most desktop browsers.

EXPERIMENTS
001 Periodic line discard and adjacent-pair averaging (retained)
002 Nearest-neighbour scaling (retained)
003 Two-line linear interpolation (retained)
004 Area averaging (new)
005 Three-line weighted filtering (new)
006–009 Planned: aliasing/filtering, horizontal scaling, interlace, memory.

COMPARISON
Select the right monitor's algorithm with the experiment list. Use the
left monitor's heading dropdown to select the original or any of the five
conversion methods. Both use the same source picture and target height
(for 002–005). The three-line coefficients are shared, as are the last
settings for experiment 001. Set discard ratio/phase by visiting 001.
The periodic discard method does not necessarily reach the chosen height.
The magnifiers display corresponding source regions, including overlapping
contributing rows; the brightness graph uses green dots for original
samples, amber squares for right output and blue diamonds for left output.
Click a monitor to select a source region. Results, mapping, sampling,
theory and FPGA estimates describe the right-hand algorithm. The pixel
inspector gives the source and right-hand calculation and, when available,
the left-hand output code. If several output rows use the selected input
row, the first match is shown unless an output row is selected directly.
The source row mapping is not a geometrically exact correspondence for
all methods; the source contribution is the reference.

NEW TEST PICTURES
Victorian Street: purpose-built monochrome perspective illustration with
brickwork, slate lines, window frames and railings. Not a photograph.
Astral Gazette: fictional period newspaper with several text sizes, fine
rules and columns. Neither a historical facsimile nor a real publication.
Vertical Frequency Sweep: exact sampled cosine chirp, increasing from
zero to 0.5 cycles per source row, constant across each row. The local
frequency exceeds the 378/576 output Nyquist limit near the lower end.
Zone Plate: exact sampled radial cosine chirp; radial frequency increases
from centre to 0.5 cycles/pixel at the outermost corner. Horizontal
resampling is not modelled; browser fitting may itself produce moire.
All five V06 pictures retained. All are 768 x 576, 8-bit monochrome.

004 — AREA AVERAGING
For input height H and output height N, output row j covers the interval
[jH/N,(j+1)H/N) in source row-edge coordinates. Multiply each overlapping
source pixel by its fractional overlap, sum and round once. Implementation
uses scaled integer row edges (source rows N units wide, output rows H
units wide) and integer numerator / H; no intermediate rounding. Every
source row contributes to at least one output. Area averaging is a box
filter and does not remove all aliasing. At 576 -> 576 it is identity.

005 — THREE-LINE WEIGHTED FILTERING
The chosen method is a symmetric FIR around the nearest input row to the
ideal output centre, with weights [1,k,1]/(k+2). Choices: k=1 uniform,
k=2 balanced, k=6 centre-heavy. Clamp at picture edges and round once.
This is phase-quantised three-tap filtering, not true fractional-position
three-line interpolation. It still filters at unchanged height. Comparing
coefficients is a useful first experiment; a true phase-dependent filter
can be a future enhancement. The default 1:2:1 has simple shift/add RTL.

SUGGESTED PROCEDURE
1. Select 004, 378 rows and Normal television (4:3).
2. Select 002 in the left monitor heading; select Vertical Frequency Sweep.
   Compare false bands and loss of contrast near the bottom. Repeat with
   Zone Plate, then with the street or newspaper.
3. Select 005 on the right; compare 1:1:1, 1:2:1 and 1:6:1. Watch the
   trade-off between retained detail and suppression of aliasing.
4. Use Magnifier and Pixel Inspector to examine actual pixel codes and
   contributions. Browser scaling can change the displayed appearance.
5. Choose FPGA Requirements and compare 002, 003, 004 and 005 at 25 fps.
   The uncached read estimate counts each contributing source pixel for
   each output pixel, with duplicate clamped taps combined. The read-once
   estimate assumes ideal reuse of each distinct source row. These are
   logical payload estimates, not hardware benchmarks. Tap buffer size is
   an illustrative working set; actual memory depends on architecture.

LIMITATIONS
Active-picture vertical frame model, not actual 405/625 timing or CRT
simulation. Width is unchanged at 768; 378 is an illustrative active
row count. No horizontal conversion, interlace, synchronisation, analogue
bandwidth, live video or image import yet. FPGA estimates omit writes,
blanking, memory-controller overhead, frame-store capacity and synthesis.
The browser test harness inlines local assets to run in the restricted
container; operation of the extracted local files on Windows awaits the
user's acceptance test. The previous release remains untouched.

SOURCE AND TESTS
index.html, css/, js/, experiments/, testcards/, graphics/ are runtime.
The tests/ folder includes numerical Node.js checks and a Chromium browser
regression test (Python Playwright, BeautifulSoup, Chromium required).
The earlier V05/V06 release notes and V06 test record are retained as history.

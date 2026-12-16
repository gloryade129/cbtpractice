export const ift211Course = {
  "id": "ift211",
  "code": "UIL-IFT 211",
  "title": "Digital Logic Design",
  "lecturers": "Information Technology 2025/2026 Set (Chapters 1–5)",
  "driveUrl": "https://drive.google.com/file/d/1mGraU2Xy_Gb0YKQdot7aD6Wa5AIIhAaa/view?usp=sharing",
  "driveLabel": "IFT 211 Source PDF (Drive)",
  "mockCount": 45,
  "mockMinutes": 25,
  "masteryThreshold": 85,
  "modules": [
    {
      "id": "c1",
      "number": 1,
      "shortTitle": "Ch. 1: Info Rep & Numbers",
      "title": "Chapter 1: Information Representation & Number Systems",
      "subtitle": "4 core purposes, 6 common types, 5 key considerations, and binary/decimal/hex basics.",
      "summaryHtml": "\n        <div class=\"note-callout\">\n          <strong>Definition:</strong> Information Representation refers to the methods used to encode, structure, and organize information so that it can be understood and processed by humans or machines.\n        </div>\n\n        <h3>1. Four Core Purposes of Information Representation</h3>\n        <ol>\n          <li><strong>Facilitate Understanding:</strong> Present data clearly (e.g., tables or charts instead of raw text).</li>\n          <li><strong>Enable Processing:</strong> Binary code converts real-world signals into machine-readable form.</li>\n          <li><strong>Support Storage &amp; Retrieval:</strong> Store data compactly in memory chips and databases for quick lookup.</li>\n          <li><strong>Enable Communication:</strong> Shared standards like <code>UTF-8</code> let phones and laptops worldwide read the same messages.</li>\n        </ol>\n\n        <h3>2. Six Common Types &amp; Key Examples</h3>\n        <table class=\"study-table\">\n          <thead><tr><th>Type</th><th>How It Represents Information</th><th>Key Example</th></tr></thead>\n          <tbody>\n            <tr><td><strong>Binary</strong></td><td>Sequences of <code>0</code> and <code>1</code> (bits); foundation of digital data.</td><td><code>01000001</code> = integer <code>65</code> or ASCII <code>'A'</code>.</td></tr>\n            <tr><td><strong>Text</strong></td><td>Characters, letters, digits, punctuation.</td><td>ASCII (7/8-bit) and Unicode / UTF-8.</td></tr>\n            <tr><td><strong>Images</strong></td><td>Pixel grids (bitmaps) or math shapes (vectors).</td><td>PNG/JPEG (bitmaps); SVG (scalable vector graphics).</td></tr>\n            <tr><td><strong>Audio</strong></td><td>Sound waves sampled as numbers over time.</td><td>CD audio samples at <strong>44.1 kHz</strong> (44,100 samples/sec) into WAV/MP3.</td></tr>\n            <tr><td><strong>Numbers</strong></td><td>Decimal (Base 10), Binary (Base 2), Hexadecimal (Base 16).</td><td>Decimal <code>255</code> = Binary <code>11111111</code> = Hex <code>FF</code>.</td></tr>\n            <tr><td><strong>Data Structures</strong></td><td>Organized layouts for fast access.</td><td>Arrays (instant index lookup); Trees (fast hierarchical search).</td></tr>\n          </tbody>\n        </table>\n\n        <h3>3. Five Key Considerations</h3>\n        <ul>\n          <li><strong>Accuracy:</strong> Enough bits to prevent rounding or overflow.</li>\n          <li><strong>Efficiency:</strong> Economical in memory space and CPU cycles.</li>\n          <li><strong>Clarity:</strong> Unambiguous and easy to interpret.</li>\n          <li><strong>Context:</strong> Same byte <code>01000001</code> means integer <code>65</code> or character <code>'A'</code> depending on context.</li>\n          <li><strong>Interoperability:</strong> Compatible across different systems and applications.</li>\n        </ul>\n        <h3>4. Worked Number Conversions &amp; Study Tip</h3>\n        <div class=\"note-callout\"><strong>Decimal &rarr; Binary (Repeated ÷ 2):</strong> Convert <code>25</code>: <code>25÷2=12 r1</code>, <code>12÷2=6 r0</code>, <code>6÷2=3 r0</code>, <code>3÷2=1 r1</code>, <code>1÷2=0 r1</code> &rarr; read upward: <code>11001₂</code>.<br/><strong>Binary &rarr; Hex (Group 4 bits):</strong> <code>1111 1111₂</code> = <code>FF₁₆</code> (= <code>255₁₀</code>).<br/><strong>Vector vs. Raster:</strong> Zooming into a PNG shows pixel blocks; SVG recalculates crisp math curves cleanly.</div>\n      "
    },
    {
      "id": "c2",
      "number": 2,
      "shortTitle": "Ch. 2: Boolean & Switching",
      "title": "Chapter 2: Boolean Algebra & Switching Theory",
      "subtitle": "Switching theory, combinational vs. sequential circuits, 3 pillars, and the 4 postulates.",
      "summaryHtml": "\n        <div class=\"note-callout\">\n          <strong>Switching Theory:</strong> The mathematical study and design of digital logic circuits using Boolean algebra to represent ideal switches in an <code>ON (1)</code> or <code>OFF (0)</code> state.\n        </div>\n\n        <h3>1. Combinational vs. Sequential Circuits</h3>\n        <div class=\"svg-diagram-box\">\n          <svg viewBox=\"0 0 640 165\" width=\"100%\" style=\"max-width:620px;display:block;margin:0 auto;\">\n            <rect x=\"18\" y=\"14\" width=\"286\" height=\"138\" rx=\"4\" fill=\"#f8fafc\" stroke=\"#1d4ed8\" stroke-width=\"2\"/>\n            <text x=\"161\" y=\"36\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#1d4ed8\">Combinational (No Memory)</text>\n            <line x1=\"34\" y1=\"82\" x2=\"88\" y2=\"82\" stroke=\"#171717\" stroke-width=\"2\"/>\n            <rect x=\"88\" y=\"58\" width=\"130\" height=\"48\" rx=\"4\" fill=\"#eff6ff\" stroke=\"#1d4ed8\" stroke-width=\"1.8\"/>\n            <text x=\"153\" y=\"86\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#1d4ed8\">Logic Gates</text>\n            <line x1=\"218\" y1=\"82\" x2=\"282\" y2=\"82\" stroke=\"#171717\" stroke-width=\"2\"/>\n            <text x=\"161\" y=\"134\" text-anchor=\"middle\" font-size=\"11\" fill=\"#475569\">Output depends ONLY on current inputs</text>\n\n            <rect x=\"336\" y=\"14\" width=\"286\" height=\"138\" rx=\"4\" fill=\"#f0fdf4\" stroke=\"#15803d\" stroke-width=\"2\"/>\n            <text x=\"479\" y=\"36\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#15803d\">Sequential (Has Memory)</text>\n            <line x1=\"352\" y1=\"72\" x2=\"408\" y2=\"72\" stroke=\"#171717\" stroke-width=\"2\"/>\n            <rect x=\"408\" y=\"50\" width=\"130\" height=\"42\" rx=\"4\" fill=\"#dcfce7\" stroke=\"#15803d\" stroke-width=\"1.8\"/>\n            <text x=\"473\" y=\"75\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#15803d\">Logic Circuit</text>\n            <line x1=\"538\" y1=\"72\" x2=\"602\" y2=\"72\" stroke=\"#171717\" stroke-width=\"2\"/>\n            <rect x=\"432\" y=\"108\" width=\"84\" height=\"30\" rx=\"4\" fill=\"#fffbeb\" stroke=\"#b45309\" stroke-width=\"1.8\"/>\n            <text x=\"474\" y=\"127\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#b45309\">Memory</text>\n            <polyline points=\"560,72 560,123 516,123\" fill=\"none\" stroke=\"#db5a06\" stroke-width=\"1.8\"/>\n            <polyline points=\"432,123 384,123 384,82 408,82\" fill=\"none\" stroke=\"#db5a06\" stroke-width=\"1.8\"/>\n          </svg>\n          <div class=\"svg-caption\">Combinational: Adders, multiplexers, decoders, gates. Sequential: Flip-flops, registers, counters, RAM.</div>\n        </div>\n\n        <h3>2. Three Pillars &amp; Applications</h3>\n        <ol>\n          <li><strong>Binary Logic:</strong> Two-valued signals (0/1, OFF/ON).</li>\n          <li><strong>Boolean Algebra:</strong> Rules to express and simplify logical relationships.</li>\n          <li><strong>Logic Gates:</strong> Physical AND, OR, NOT switches built from transistors.</li>\n        </ol>\n        <p><strong>Applications:</strong> Telephony, telegraphy, data processing, and communication networks. Boolean algebra is also central to probability theory, set geometry, information theory, and digital computers.</p>\n\n        <h3>3. Four Boolean Postulates vs. Ordinary Algebra</h3>\n        <ul>\n          <li><strong>Closure:</strong> Combining two elements stays inside the set.</li>\n          <li><strong>Identity Elements:</strong> <code>0</code> for OR (<code>a + 0 = a</code>); <code>1</code> for AND (<code>a · 1 = a</code>).</li>\n          <li><strong>Distributivity:</strong> Both <code>A·(B+C) = AB + AC</code> AND <code>A + (B·C) = (A+B)(A+C)</code> hold.</li>\n          <li><strong>Complements:</strong> <code>a + ā = 1</code> and <code>a · ā = 0</code>.</li>\n        </ul>\n        <div class=\"handwritten-alert\">\n          <strong>Why Ordinary Algebra Is NOT Boolean:</strong> With ordinary numbers, addition does NOT distribute over multiplication: <code>a + (b × c) ≠ (a + b) × (a + c)</code> (for example, <code>1 + (2×3) = 7</code> while <code>(1+2)(1+3) = 12</code>).\n        </div>\n        <h3>4. Essential Boolean Laws Cheat Sheet</h3>\n        <table class=\"study-table\"><thead><tr><th>Law</th><th>OR Form</th><th>AND Form</th></tr></thead><tbody><tr><td><strong>Identity</strong></td><td><code>A + 0 = A</code></td><td><code>A · 1 = A</code></td></tr><tr><td><strong>Null</strong></td><td><code>A + 1 = 1</code></td><td><code>A · 0 = 0</code></td></tr><tr><td><strong>Absorption</strong></td><td><code>A + AB = A</code></td><td><code>A(A + B) = A</code></td></tr><tr><td><strong>De Morgan</strong></td><td><code>(A + B)&apos; = A&apos;B&apos;</code></td><td><code>(AB)&apos; = A&apos; + B&apos;</code></td></tr></tbody></table>\n      "
    },
    {
      "id": "c3",
      "number": 3,
      "shortTitle": "Ch. 3: Truth Tables",
      "title": "Chapter 3: Truth Tables & Propositional Logic",
      "subtitle": "4-step method, lexicographical order, 5 operators, and worked compound tables.",
      "summaryHtml": "\n        <h3>1. Four-Step Method &amp; Row Ordering</h3>\n        <ol>\n          <li>Identify atomic statements (<code>P, Q, R</code>).</li>\n          <li>List all <strong>2<sup>n</sup></strong> rows (e.g., 2³ = 8 rows; 2⁴ = 16 rows).</li>\n          <li>Apply logical operators step by step.</li>\n          <li>Read the final outcome column.</li>\n        </ol>\n        <p><strong>Lexicographical Order (True before False):</strong> For 4 variables (A, B, C, D), A has 8 T then 8 F; B alternates in 4s; C in 2s; D alternates T, F, T, F every row.</p>\n\n        <h3>2. Five Fundamental Operators</h3>\n        <table class=\"study-table\">\n          <thead><tr><th>Operator</th><th>Symbol</th><th>Rule</th></tr></thead>\n          <tbody>\n            <tr><td><strong>Negation (NOT)</strong></td><td><code>¬P</code> or <code>P̄</code></td><td>Flips True ↔ False.</td></tr>\n            <tr><td><strong>Conjunction (AND)</strong></td><td><code>P ∧ Q</code></td><td>True only when both P and Q are True.</td></tr>\n            <tr><td><strong>Disjunction (OR)</strong></td><td><code>P ∨ Q</code></td><td>False only when both P and Q are False.</td></tr>\n            <tr><td><strong>Implication</strong></td><td><code>P → Q</code></td><td>False only when <code>P = T</code> and <code>Q = F</code> (&quot;If you get an A, I give you a dollar&quot;).</td></tr>\n            <tr><td><strong>Biconditional</strong></td><td><code>P ↔ Q</code></td><td>True whenever P and Q share the same truth value.</td></tr>\n          </tbody>\n        </table>\n\n        <h3>3. Worked Compound Tables</h3>\n        <div style=\"display:flex;flex-wrap:wrap;gap:1.25rem;\">\n          <table class=\"study-table truth-table\">\n            <thead><tr><th>P</th><th>Q</th><th>¬P</th><th>P → Q</th><th>¬P ∧ (P → Q)</th></tr></thead>\n            <tbody>\n              <tr><td>T</td><td>T</td><td>F</td><td>T</td><td><strong>F</strong></td></tr>\n              <tr><td>T</td><td>F</td><td>F</td><td>F</td><td><strong>F</strong></td></tr>\n              <tr><td>F</td><td>T</td><td>T</td><td>T</td><td><strong>T</strong></td></tr>\n              <tr><td>F</td><td>F</td><td>T</td><td>T</td><td><strong>T</strong></td></tr>\n            </tbody>\n          </table>\n          <table class=\"study-table truth-table\">\n            <thead><tr><th>a</th><th>b</th><th>b+a</th><th>a+b</th><th>a×(b+a)(a+b)</th></tr></thead>\n            <tbody>\n              <tr><td>1</td><td>1</td><td>1</td><td>1</td><td><strong>1</strong></td></tr>\n              <tr><td>1</td><td>0</td><td>1</td><td>1</td><td><strong>1</strong></td></tr>\n              <tr><td>0</td><td>1</td><td>1</td><td>1</td><td><strong>0</strong></td></tr>\n              <tr><td>0</td><td>0</td><td>0</td><td>0</td><td><strong>0</strong></td></tr>\n            </tbody>\n          </table>\n        </div>\n        <p><strong>Simplification:</strong> By absorption <code>a·(a+b)=a</code> and idempotence <code>a·a=a</code>, <code>a×(b+a)(a+b)</code> equals <code>a</code>.</p>\n        <div class=\"note-callout\"><strong>Implication Trap (P &rarr; Q):</strong> Think of a promise: <em>&ldquo;If you score an A (P), I give you ₦1,000 (Q).&rdquo;</em> The ONLY case where the promise is broken (<strong>False</strong>) is <code>P = T</code> and <code>Q = F</code>.</div>\n      "
    },
    {
      "id": "c4",
      "number": 4,
      "shortTitle": "Ch. 4: Minimization",
      "title": "Chapter 4: Manipulation & Minimization of Boolean Functions",
      "subtitle": "Completely vs. incompletely specified functions, Don't-Cares (x/d), and simple K-map grouping.",
      "summaryHtml": "\n        <h3>1. Completely vs. Incompletely Specified Functions</h3>\n        <table class=\"study-table\">\n          <thead><tr><th>Concept</th><th>Meaning</th><th>Example</th></tr></thead>\n          <tbody>\n            <tr><td><strong>Completely Specified</strong></td><td>Output is explicitly <code>0</code> or <code>1</code> for every input row.</td><td>2-input AND: <code>00→0, 01→0, 10→0, 11→1</code>.</td></tr>\n            <tr><td><strong>Incompletely Specified</strong></td><td>Certain inputs are left undefined as <strong>don't-care (<code>x</code> or <code>d</code>)</strong> because inputs never occur or output has no consequence.</td><td>Unused 4-bit BCD codes <code>1010–1111</code> (valid digits are <code>0000–1001</code>).</td></tr>\n          </tbody>\n        </table>\n\n        <h3>2. Simple K-Map Minimization with Don't-Cares</h3>\n        <div class=\"svg-diagram-box\">\n          <svg viewBox=\"0 0 640 155\" width=\"100%\" style=\"max-width:620px;display:block;margin:0 auto;\">\n            <rect x=\"20\" y=\"16\" width=\"240\" height=\"124\" fill=\"#fff\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n            <line x1=\"84\" y1=\"16\" x2=\"84\" y2=\"140\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n            <line x1=\"172\" y1=\"16\" x2=\"172\" y2=\"140\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n            <line x1=\"20\" y1=\"52\" x2=\"260\" y2=\"52\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n            <line x1=\"20\" y1=\"96\" x2=\"260\" y2=\"96\" stroke=\"#94a3b8\" stroke-width=\"1.5\"/>\n            <text x=\"52\" y=\"39\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\">A \\ B</text>\n            <text x=\"128\" y=\"39\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\">B=0</text>\n            <text x=\"216\" y=\"39\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\">B=1</text>\n            <text x=\"52\" y=\"79\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\">A=0</text>\n            <text x=\"52\" y=\"123\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\">A=1</text>\n            <text x=\"128\" y=\"80\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\">0</text>\n            <text x=\"216\" y=\"80\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"700\">0</text>\n            <rect x=\"89\" y=\"100\" width=\"166\" height=\"35\" rx=\"4\" fill=\"rgba(219,90,6,0.12)\" stroke=\"#db5a06\" stroke-width=\"2\" stroke-dasharray=\"5,3\"/>\n            <text x=\"128\" y=\"124\" text-anchor=\"middle\" font-size=\"17\" font-weight=\"800\" fill=\"#c2410c\">1</text>\n            <text x=\"216\" y=\"124\" text-anchor=\"middle\" font-size=\"17\" font-weight=\"800\" fill=\"#b45309\">x</text>\n            <text x=\"296\" y=\"82\" font-size=\"22\" font-weight=\"700\" fill=\"#db5a06\">→</text>\n            <rect x=\"336\" y=\"34\" width=\"282\" height=\"86\" rx=\"4\" fill=\"#f8fafc\" stroke=\"#171717\" stroke-width=\"1.6\"/>\n            <text x=\"477\" y=\"62\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#171717\">Assign x as 0 or 1 freely</text>\n            <text x=\"477\" y=\"84\" text-anchor=\"middle\" font-size=\"12\" fill=\"#334155\">Larger K-map group → Fewer gates,</text>\n            <text x=\"477\" y=\"103\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#15803d\">Lower cost &amp; Faster operation (F = A)</text>\n          </svg>\n        </div>\n\n        <div class=\"note-callout\">\n          <strong>XOR &amp; Don't-Care Note:</strong> A standalone 2-input XOR outputs <code>0</code> for <code>00</code> (<code>0, 1, 1, 0</code>). Only if a larger circuit ensures <code>00</code> never occurs (or doesn't matter) can <code>00</code> be marked <code>x</code>.\n        </div>\n        <h3>3. K-Map Grouping Rules (Step-by-Step)</h3>\n        <ol><li>Group in powers of 2 only (<code>1, 2, 4, 8</code> cells — never 3 or 6).</li><li>Cover every <code>1</code> at least once; include <strong>don't-cares (x)</strong> ONLY when they enlarge a valid power-of-2 rectangle.</li><li>Drop any variable that flips between 0 and 1 inside the loop; keep variables that stay constant.</li></ol>\n      "
    },
    {
      "id": "c5",
      "number": 5,
      "shortTitle": "Ch. 5: Gates & Schematics",
      "title": "Chapter 5: Physical Properties of Logic Gates & Circuit Diagrams",
      "subtitle": "MOSFET switches, 8 hardware properties, AND/OR/NOT/Tristate symbols, and worked schematic.",
      "summaryHtml": "\n        <h3>1. MOSFET Switches &amp; 8 Hardware Properties</h3>\n        <p>Logic gates use <strong>MOSFETs</strong> (<em>Metal-Oxide-Semiconductor Field-Effect Transistors</em>) as voltage-controlled ON (<code>1</code>) / OFF (<code>0</code>) switches.</p>\n        <table class=\"study-table\">\n          <thead><tr><th>Property</th><th>Meaning</th></tr></thead>\n          <tbody>\n            <tr><td><strong>Voltage Levels</strong></td><td>Valid bands for 0 and 1; anything outside is <strong>undefined</strong>.</td></tr>\n            <tr><td><strong>Propagation Delay (t<sub>pd</sub>)</strong></td><td>Time for an input change to reach the output; sets <strong>maximum clock speed</strong>.</td></tr>\n            <tr><td><strong>Fan-In</strong></td><td>Maximum inputs a single logic gate can accept.</td></tr>\n            <tr><td><strong>Fan-Out</strong></td><td>Maximum downstream gate inputs one output can drive reliably.</td></tr>\n            <tr><td><strong>Power Dissipation</strong></td><td>Static leakage + dynamic switching power turned into heat.</td></tr>\n            <tr><td><strong>Noise Margin</strong></td><td>Tolerance for unwanted noise without misreading 0 as 1 (or 1 as 0).</td></tr>\n            <tr><td><strong>Timing Diagram</strong></td><td>Plot of 0/1 transitions over time showing delays.</td></tr>\n            <tr><td><strong>Tristate Driver</strong></td><td>Outputs <code>0</code>, <code>1</code>, or <strong>High-Impedance (Hi-Z)</strong> so multiple devices share one bus.</td></tr>\n          </tbody>\n        </table>\n\n        <h3>2. Standard Logic Gate Symbols</h3>\n        <div class=\"svg-diagram-box\">\n          <svg viewBox=\"0 0 720 115\" width=\"100%\" style=\"max-width:680px;display:block;margin:0 auto;\">\n            <line x1=\"18\" y1=\"34\" x2=\"52\" y2=\"34\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <line x1=\"18\" y1=\"58\" x2=\"52\" y2=\"58\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <path d=\"M52,22 L80,22 A24,24 0 0,1 80,70 L52,70 Z\" fill=\"#eff6ff\" stroke=\"#1d4ed8\" stroke-width=\"2.3\"/>\n            <line x1=\"104\" y1=\"46\" x2=\"138\" y2=\"46\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <text x=\"78\" y=\"96\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#1d4ed8\">AND</text>\n\n            <line x1=\"200\" y1=\"34\" x2=\"240\" y2=\"34\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <line x1=\"200\" y1=\"58\" x2=\"240\" y2=\"58\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <path d=\"M234,22 Q249,46 234,70 L262,70 Q286,70 298,46 Q286,22 262,22 Z\" fill=\"#f0fdf4\" stroke=\"#15803d\" stroke-width=\"2.3\"/>\n            <line x1=\"298\" y1=\"46\" x2=\"332\" y2=\"46\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <text x=\"266\" y=\"96\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#15803d\">OR</text>\n\n            <line x1=\"392\" y1=\"46\" x2=\"428\" y2=\"46\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <polygon points=\"428,24 428,68 470,46\" fill=\"#fffbeb\" stroke=\"#b45309\" stroke-width=\"2.3\"/>\n            <circle cx=\"476\" cy=\"46\" r=\"5.5\" fill=\"#fffbeb\" stroke=\"#b45309\" stroke-width=\"2.3\"/>\n            <line x1=\"482\" y1=\"46\" x2=\"516\" y2=\"46\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <text x=\"456\" y=\"96\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#b45309\">NOT (Inverter)</text>\n\n            <line x1=\"566\" y1=\"46\" x2=\"602\" y2=\"46\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <line x1=\"624\" y1=\"14\" x2=\"624\" y2=\"35\" stroke=\"#db5a06\" stroke-width=\"2\"/>\n            <polygon points=\"602,24 602,68 646,46\" fill=\"#f8fafc\" stroke=\"#171717\" stroke-width=\"2.3\"/>\n            <line x1=\"646\" y1=\"46\" x2=\"684\" y2=\"46\" stroke=\"#171717\" stroke-width=\"2.2\"/>\n            <text x=\"626\" y=\"96\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#171717\">Tristate (Hi-Z)</text>\n          </svg>\n        </div>\n\n        <h3>3. Worked Circuit Schematic: 6 Gates → 3 Gates</h3>\n        <div class=\"svg-diagram-box\">\n          <svg viewBox=\"0 0 740 245\" width=\"100%\" style=\"max-width:720px;display:block;margin:0 auto;\">\n            <text x=\"18\" y=\"34\" font-size=\"13\" font-weight=\"700\" fill=\"#0f172a\">A</text>\n            <text x=\"18\" y=\"62\" font-size=\"13\" font-weight=\"700\" fill=\"#0f172a\">B</text>\n            <text x=\"18\" y=\"156\" font-size=\"13\" font-weight=\"700\" fill=\"#0f172a\">C</text>\n            <text x=\"18\" y=\"186\" font-size=\"13\" font-weight=\"700\" fill=\"#0f172a\">D</text>\n            <line x1=\"36\" y1=\"30\" x2=\"120\" y2=\"30\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <line x1=\"36\" y1=\"58\" x2=\"120\" y2=\"58\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <circle cx=\"70\" cy=\"58\" r=\"3.5\" fill=\"#0f172a\"/>\n            <polyline points=\"70,58 70,118 220,118\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <line x1=\"36\" y1=\"152\" x2=\"120\" y2=\"152\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <circle cx=\"92\" cy=\"152\" r=\"3.5\" fill=\"#0f172a\"/>\n            <polyline points=\"92,152 92,98 220,98\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <line x1=\"36\" y1=\"182\" x2=\"120\" y2=\"182\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <path d=\"M120,20 L150,20 A22,22 0 0,1 150,68 L120,68 Z\" fill=\"#eff6ff\" stroke=\"#1d4ed8\" stroke-width=\"2.2\"/>\n            <text x=\"145\" y=\"49\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#1d4ed8\">AB</text>\n            <path d=\"M220,86 L250,86 A22,22 0 0,1 250,130 L220,130 Z\" fill=\"#eff6ff\" stroke=\"#1d4ed8\" stroke-width=\"2.2\"/>\n            <text x=\"245\" y=\"113\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#1d4ed8\">CB</text>\n            <path d=\"M120,142 L150,142 A22,22 0 0,1 150,190 L120,190 Z\" fill=\"#eff6ff\" stroke=\"#1d4ed8\" stroke-width=\"2.2\"/>\n            <text x=\"145\" y=\"171\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#1d4ed8\">CD</text>\n            <line x1=\"172\" y1=\"44\" x2=\"380\" y2=\"44\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <circle cx=\"335\" cy=\"44\" r=\"3.5\" fill=\"#0f172a\"/>\n            <polyline points=\"335,44 335,172 380,172\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <polyline points=\"172,166 355,166 355,70 380,70\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <polyline points=\"272,108 315,108 315,148 380,148\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <path d=\"M374,32 Q392,57 374,82 L410,82 Q436,82 452,57 Q436,32 410,32 Z\" fill=\"#f0fdf4\" stroke=\"#15803d\" stroke-width=\"2.2\"/>\n            <text x=\"412\" y=\"61\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#15803d\">AB+CD</text>\n            <path d=\"M374,136 Q392,160 374,184 L410,184 Q436,184 452,160 Q436,136 410,136 Z\" fill=\"#f0fdf4\" stroke=\"#15803d\" stroke-width=\"2.2\"/>\n            <text x=\"412\" y=\"164\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"700\" fill=\"#15803d\">CB+AB</text>\n            <polyline points=\"452,57 520,57 520,92 560,92\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <polyline points=\"452,160 520,160 520,122 560,122\" fill=\"none\" stroke=\"#334155\" stroke-width=\"2\"/>\n            <path d=\"M560,80 L595,80 A27,27 0 0,1 595,134 L560,134 Z\" fill=\"#eff6ff\" stroke=\"#1d4ed8\" stroke-width=\"2.4\"/>\n            <line x1=\"622\" y1=\"107\" x2=\"675\" y2=\"107\" stroke=\"#334155\" stroke-width=\"2.4\"/>\n            <text x=\"688\" y=\"112\" font-size=\"14\" font-weight=\"800\" fill=\"#0f172a\">F</text>\n            <text x=\"585\" y=\"222\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"700\" fill=\"#334155\">F = (AB + CD)(CB + AB) = B(A + CD)</text>\n          </svg>\n          <div class=\"svg-caption\">Original circuit uses 6 gates (3 ANDs, 2 ORs, 1 final AND); algebraic simplification reduces it to 3 gates: B(A + CD).</div>\n        </div>\n        <div class=\"note-callout\"><strong>Exam Tip (Propagation Delay &amp; Hi-Z):</strong> Fewer gates on the critical path = lower total <code>t_pd</code> = faster clock speed. <strong>Hi-Z (High Impedance)</strong> disconnects idle outputs from shared buses to prevent short circuits.</div>\n      "
    }
  ],
  "questions": [
    {
      "id": "ift-c1-01",
      "moduleId": "c1",
      "type": "visual",
      "question": "Look at the diagram below showing how the same 8 bits 01000001 mean 65 or 'A'. Which key consideration determines which meaning applies?",
      "diagram": {
        "kind": "bitContext"
      },
      "options": [
        "Context",
        "Overflow",
        "Sampling rate",
        "Compression"
      ],
      "answer": 0,
      "explanation": "Context determines how raw bits are read—65 as a number, or 'A' as an ASCII character.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-02",
      "moduleId": "c1",
      "type": "visual",
      "question": "Based on the visual comparison below, which image format uses mathematical shapes (such as SVG) so edges stay smooth when zoomed?",
      "diagram": {
        "kind": "rasterVsVector"
      },
      "options": [
        "Format A (bitmap PNG)",
        "Format A (bitmap JPEG)",
        "Format B (scalable vector graphics)",
        "44.1 kHz audio"
      ],
      "answer": 2,
      "explanation": "PNG and JPEG are pixel grids (bitmaps), while vector graphics like SVG store smooth mathematical shapes.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-03",
      "moduleId": "c1",
      "type": "visual",
      "question": "As shown in the audio wave diagram, standard CD digital audio samples sound waves at what rate?",
      "diagram": {
        "kind": "audioSample"
      },
      "options": [
        "8 kHz",
        "44.1 kHz (44,100 samples/sec)",
        "255 Hz",
        "100 kHz"
      ],
      "answer": 1,
      "explanation": "CD audio takes 44,100 samples per second (44.1 kHz) to save digital audio like WAV or MP3.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-04",
      "moduleId": "c1",
      "type": "visual",
      "question": "What are the Decimal and Hexadecimal equivalents for the 8-bit binary number 11111111 shown below?",
      "diagram": {
        "kind": "bitgrid",
        "weights": ["128", "64", "32", "16", "8", "4", "2", "1"],
        "bits": ["1", "1", "1", "1", "1", "1", "1", "1"],
        "groupSplit": 4
      },
      "options": [
        "Decimal 65 and Hex 41",
        "Decimal 128 and Hex 80",
        "Decimal 100 and Hex 64",
        "Decimal 255 and Hex FF"
      ],
      "answer": 3,
      "explanation": "Decimal 255 = Binary 11111111 = Hex FF.",
      "source": "Number Systems"
    },
    {
      "id": "ift-c1-05",
      "moduleId": "c1",
      "type": "visual",
      "question": "Using the 4-bit weights (8, 4, 2, 1) below, what Decimal number equals binary 1010?",
      "diagram": {
        "kind": "bitgrid",
        "weights": ["8", "4", "2", "1"],
        "bits": ["1", "0", "1", "0"]
      },
      "options": [
        "10",
        "8",
        "12",
        "5"
      ],
      "answer": 0,
      "explanation": "Only the 8s bit and 2s bit are 1: 8 + 2 = 10.",
      "source": "Number Systems"
    },
    {
      "id": "ift-c1-06",
      "moduleId": "c1",
      "type": "definition",
      "question": "What does \"Information Representation\" mean?",
      "options": [
        "Only drawing circuit wires on silicon",
        "Methods used to encode, structure, and organize information so humans or machines can understand and process it",
        "Only compressing music into MP3",
        "Converting flip-flops into adders"
      ],
      "answer": 1,
      "explanation": "Information Representation covers how data is encoded and structured for human understanding and machine processing.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-07",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which of the following is NOT one of the 4 core purposes of Information Representation?",
      "options": [
        "Facilitate Understanding",
        "Enable Processing",
        "Support Storage and Retrieval",
        "Eliminate binary code from computers"
      ],
      "answer": 3,
      "explanation": "The 4 core purposes are: Facilitate Understanding, Enable Processing, Support Storage & Retrieval, and Enable Communication.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-08",
      "moduleId": "c1",
      "type": "scenario",
      "question": "Turning raw text data into a clear table or chart illustrates which purpose of Information Representation?",
      "options": [
        "Enable Communication",
        "Support Storage",
        "Facilitate Understanding",
        "Prevent Rounding"
      ],
      "answer": 2,
      "explanation": "Tables and charts organize data so humans can understand it clearly.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-09",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which standardized text encoding lets a phone in one country display messages sent from a laptop in another (Enable Communication)?",
      "options": [
        "UTF-8",
        "WAV",
        "PNG",
        "Array"
      ],
      "answer": 0,
      "explanation": "UTF-8 provides standardized character encoding so different devices exchange text reliably.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-10",
      "moduleId": "c1",
      "type": "definition",
      "question": "How does Binary represent information inside digital computers?",
      "options": [
        "Using continuous sound waves",
        "Using sequences of 0s and 1s (bits)",
        "Using pixel grids only",
        "Using decimal 0–9 directly on one wire"
      ],
      "answer": 1,
      "explanation": "Binary uses sequences of bits (0 and 1) as the foundation of all digital representation.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-11",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which two standards are used to encode Text (alphabets, numbers, punctuation)?",
      "options": [
        "PNG and JPEG",
        "WAV and MP3",
        "ASCII and Unicode / UTF-8",
        "Arrays and Trees"
      ],
      "answer": 2,
      "explanation": "Text is encoded using standards like ASCII (7/8-bit) and Unicode / UTF-8.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-12",
      "moduleId": "c1",
      "type": "definition",
      "question": "What number bases correspond to Decimal, Binary, and Hexadecimal?",
      "options": [
        "Base 2, Base 8, Base 10",
        "Base 16, Base 10, Base 2",
        "Base 8, Base 10, Base 16",
        "Base 10, Base 2, Base 16"
      ],
      "answer": 3,
      "explanation": "Decimal is Base 10, Binary is Base 2, and Hexadecimal is Base 16.",
      "source": "Number Systems"
    },
    {
      "id": "ift-c1-13",
      "moduleId": "c1",
      "type": "contrast",
      "question": "Which Data Structure supports instant index lookup, and which enables fast hierarchical search?",
      "options": [
        "Arrays allow instant index lookup; Trees enable fast hierarchical search",
        "Trees allow instant index lookup; Arrays enable hierarchical search",
        "WAV allows instant lookup; SVG enables hierarchical search",
        "ASCII allows instant lookup; Decimal enables hierarchical search"
      ],
      "answer": 0,
      "explanation": "Arrays allow instant lookup by index; trees support fast hierarchical searching.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-14",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which consideration focuses on using enough bits so data stays correct without rounding or overflow?",
      "options": [
        "Efficiency",
        "Accuracy",
        "Clarity",
        "Context"
      ],
      "answer": 1,
      "explanation": "Accuracy ensures data is represented without distortion, rounding, or overflow.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-15",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which consideration evaluates how economical a representation is in storage space and CPU cycles?",
      "options": [
        "Accuracy",
        "Interoperability",
        "Efficiency",
        "Clarity"
      ],
      "answer": 2,
      "explanation": "Efficiency balances memory footprint (storage) and processing speed (CPU cycles).",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-16",
      "moduleId": "c1",
      "type": "definition",
      "question": "What does \"Clarity\" mean as a key consideration in information representation?",
      "options": [
        "Compressing audio files smaller",
        "Using the fewest bits possible at any cost",
        "Running circuits at high clock speeds",
        "Making information unambiguous and easy to interpret"
      ],
      "answer": 3,
      "explanation": "Clarity means data is unambiguous and straightforward to interpret.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-17",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which key consideration ensures different systems and applications can exchange data smoothly?",
      "options": [
        "Interoperability",
        "Accuracy",
        "Efficiency",
        "Overflow"
      ],
      "answer": 0,
      "explanation": "Interoperability ensures compatibility across different devices, systems, and applications.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-18",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which two digital audio formats store sampled sound waves?",
      "options": [
        "PNG and SVG",
        "WAV and MP3",
        "ASCII and UTF-8",
        "JPEG and Hex"
      ],
      "answer": 1,
      "explanation": "Sampled digital audio waves are stored in formats such as WAV or MP3.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c1-19",
      "moduleId": "c1",
      "type": "contrast",
      "question": "How many distinct binary values can be represented using 4 bits?",
      "options": [
        "8 values",
        "10 values",
        "16 values (0–15)",
        "256 values"
      ],
      "answer": 2,
      "explanation": "With 4 bits, 2⁴ = 16 distinct binary patterns exist (0000 to 1111).",
      "source": "Number Systems"
    },
    {
      "id": "ift-c1-20",
      "moduleId": "c1",
      "type": "definition",
      "question": "Which pair describes the two-valued states at the heart of digital logic?",
      "options": [
        "0 to 9 decimal digits",
        "Continuous analog waves",
        "PNG and SVG files",
        "0 or 1, OFF or ON, False or True"
      ],
      "answer": 3,
      "explanation": "Digital logic operates on binary states: 0 or 1, OFF or ON, False or True.",
      "source": "Information Representation"
    },
    {
      "id": "ift-c2-01",
      "moduleId": "c2",
      "type": "visual",
      "question": "Compare Architecture 1 and Architecture 2 below. Which one shows a Sequential circuit, and why?",
      "diagram": {
        "kind": "blockDiagram",
        "variant": "compare"
      },
      "options": [
        "Architecture 1, because it has no memory",
        "Architecture 2, because it stores past states in Memory and feeds them back",
        "Both are sequential circuits",
        "Neither uses logic gates"
      ],
      "answer": 1,
      "explanation": "Sequential circuits contain memory elements and depend on past states as well as current inputs.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-02",
      "moduleId": "c2",
      "type": "visual",
      "question": "In the Combinational circuit diagram shown below, what does the output depend on?",
      "diagram": {
        "kind": "blockDiagram",
        "variant": "combinational"
      },
      "options": [
        "Only current inputs (no memory)",
        "Only past saved values",
        "Both past and present inputs",
        "Tristate bus timing only"
      ],
      "answer": 0,
      "explanation": "Combinational circuits have no memory—their output depends solely on current inputs.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-03",
      "moduleId": "c2",
      "type": "visual",
      "question": "In the Sequential circuit diagram below, what determines the output?",
      "diagram": {
        "kind": "blockDiagram",
        "variant": "sequential"
      },
      "options": [
        "Only current inputs",
        "Only analog voltages",
        "Both past stored states (Memory) and current inputs",
        "Hexadecimal addresses only"
      ],
      "answer": 2,
      "explanation": "Sequential circuits use memory elements so outputs depend on both past and present inputs.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-04",
      "moduleId": "c2",
      "type": "definition",
      "question": "What is Switching Theory?",
      "options": [
        "The design of analog radio receivers",
        "The study of mechanical factory gears",
        "Only audio wave sampling",
        "The mathematical study and design of digital circuits using Boolean algebra with ON (1) and OFF (0) switches"
      ],
      "answer": 3,
      "explanation": "Switching Theory models digital logic circuits using Boolean algebra and ideal ON/OFF switches.",
      "source": "Switching Theory"
    },
    {
      "id": "ift-c2-05",
      "moduleId": "c2",
      "type": "definition",
      "question": "Which group consists ONLY of Combinational circuits?",
      "options": [
        "Adders, multiplexers, decoders, and basic logic gates",
        "Flip-flops, registers, counters, and RAM",
        "RAM, flip-flops, and adders",
        "Counters and registers"
      ],
      "answer": 0,
      "explanation": "Adders, multiplexers, decoders, and basic logic gates have no memory and are Combinational.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-06",
      "moduleId": "c2",
      "type": "definition",
      "question": "Which group consists ONLY of Sequential circuits?",
      "options": [
        "Adders, decoders, and multiplexers",
        "Flip-flops, registers, counters, and RAM",
        "Basic AND, OR, and NOT gates",
        "Decoders and basic logic gates"
      ],
      "answer": 1,
      "explanation": "Flip-flops, registers, counters, and RAM store memory states and are Sequential.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-07",
      "moduleId": "c2",
      "type": "definition",
      "question": "What are the Three Pillars of Digital Systems?",
      "options": [
        "ASCII, UTF-8, and Hex",
        "Pixels, Vectors, and Audio",
        "Binary Logic, Boolean Algebra, and Logic Gates",
        "Fan-In, Fan-Out, and Noise Margin"
      ],
      "answer": 2,
      "explanation": "The three pillars are Binary Logic, Boolean Algebra, and Logic Gates.",
      "source": "Boolean Algebra & Pillars"
    },
    {
      "id": "ift-c2-08",
      "moduleId": "c2",
      "type": "definition",
      "question": "Which real-world areas rely on Switching Theory?",
      "options": [
        "Oil refining and farming",
        "Handwriting analysis only",
        "Mechanical typewriting",
        "Telephony, telegraphy, data processing, and communication networks"
      ],
      "answer": 3,
      "explanation": "Switching theory drives telephony, telegraphy, data processing, and communication networks.",
      "source": "Switching Theory"
    },
    {
      "id": "ift-c2-09",
      "moduleId": "c2",
      "type": "definition",
      "question": "Besides electronic digital computers, Boolean algebra is central to:",
      "options": [
        "Probability theory, the geometry of sets, and information theory",
        "Thermodynamics and acoustics",
        "Civil bridge engineering",
        "Image compression only"
      ],
      "answer": 0,
      "explanation": "Boolean algebra applies directly to probability theory, set geometry, information theory, and digital computers.",
      "source": "Boolean Algebra"
    },
    {
      "id": "ift-c2-10",
      "moduleId": "c2",
      "type": "definition",
      "question": "Which four postulates formally define Boolean Algebra?",
      "options": [
        "Negation, Implication, OR, and AND",
        "Closure, Identity Elements, Distributivity, and Complements",
        "Fan-In, Fan-Out, Delay, and Power",
        "Accuracy, Clarity, Context, and Efficiency"
      ],
      "answer": 1,
      "explanation": "The four Boolean postulates are Closure, Identity Elements, Distributivity, and Complements.",
      "source": "Boolean Postulates"
    },
    {
      "id": "ift-c2-11",
      "moduleId": "c2",
      "type": "definition",
      "question": "What does the \"Closure\" postulate guarantee in Boolean algebra?",
      "options": [
        "Every switch must stay OFF",
        "Every circuit needs memory",
        "Combining two elements keeps the result inside the same set",
        "Addition does not work"
      ],
      "answer": 2,
      "explanation": "Closure means combining elements from the Boolean set stays within that set.",
      "source": "Boolean Postulates"
    },
    {
      "id": "ift-c2-12",
      "moduleId": "c2",
      "type": "definition",
      "question": "What are the Identity Elements for OR (+) and AND (·) in Boolean algebra?",
      "options": [
        "1 for OR and 0 for AND",
        "0 for both OR and AND",
        "1 for both OR and AND",
        "0 for OR (a + 0 = a) and 1 for AND (a · 1 = a)"
      ],
      "answer": 3,
      "explanation": "OR with 0 leaves a unchanged (a + 0 = a); AND with 1 leaves a unchanged (a · 1 = a).",
      "source": "Boolean Postulates"
    },
    {
      "id": "ift-c2-13",
      "moduleId": "c2",
      "type": "contrast",
      "question": "What do the Complements laws state for any element a and its complement ā?",
      "options": [
        "a + ā = 1 and a · ā = 0",
        "a + ā = 0 and a · ā = 1",
        "a + ā = a and a · ā = ā",
        "a + ā = 2a and a · ā = a"
      ],
      "answer": 0,
      "explanation": "An element OR its complement equals 1 (a + ā = 1); AND its complement equals 0 (a · ā = 0).",
      "source": "Boolean Postulates"
    },
    {
      "id": "ift-c2-14",
      "moduleId": "c2",
      "type": "contrast",
      "question": "Using Boolean distributivity (OR over AND), what does A + (B · C) equal?",
      "options": [
        "(A · B) + (A · C)",
        "(A + B) · (A + C)",
        "A · B · C",
        "A + B + C"
      ],
      "answer": 1,
      "explanation": "OR distributes over AND cleanly: A + (B · C) = (A + B) · (A + C).",
      "source": "Boolean Postulates"
    },
    {
      "id": "ift-c2-15",
      "moduleId": "c2",
      "type": "contrast",
      "question": "Why is ordinary real-number algebra NOT a Boolean algebra?",
      "options": [
        "Ordinary numbers lack 0 and 1",
        "Ordinary multiplication fails closure",
        "In ordinary algebra, addition does NOT distribute over multiplication",
        "Ordinary algebra cannot add two integers"
      ],
      "answer": 2,
      "explanation": "In ordinary algebra, a + (b × c) ≠ (a + b) × (a + c), so it fails OR-over-AND distributivity.",
      "source": "Boolean vs. Ordinary Algebra"
    },
    {
      "id": "ift-c2-16",
      "moduleId": "c2",
      "type": "contrast",
      "question": "Checking ordinary numbers a = 1, b = 2, c = 3 inside a + (b × c) versus (a + b) × (a + c) gives:",
      "options": [
        "7 on both sides",
        "12 on both sides",
        "5 versus 6",
        "7 versus 12 (showing they are NOT equal)"
      ],
      "answer": 3,
      "explanation": "1 + (2×3) = 7 while (1+2)×(1+3) = 12, proving ordinary addition does not distribute over multiplication.",
      "source": "Boolean vs. Ordinary Algebra"
    },
    {
      "id": "ift-c2-17",
      "moduleId": "c2",
      "type": "definition",
      "question": "In the Three Pillars of Digital Systems, what are Logic Gates?",
      "options": [
        "Physical building blocks (AND, OR, NOT) constructed from transistor switch networks",
        "Software character sets like ASCII",
        "Power dissipation formulas",
        "Audio sampling rates"
      ],
      "answer": 0,
      "explanation": "Logic gates are physical hardware blocks built from transistor switches that perform AND, OR, and NOT operations.",
      "source": "Boolean Algebra & Pillars"
    },
    {
      "id": "ift-c2-18",
      "moduleId": "c2",
      "type": "scenario",
      "question": "A digital counter remembers its previous count and adds 1 on each pulse. Which category does it belong to?",
      "options": [
        "Combinational circuit",
        "Sequential circuit",
        "Static bitmap",
        "Don't-care table"
      ],
      "answer": 1,
      "explanation": "Counters depend on stored past states, making them Sequential circuits.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-19",
      "moduleId": "c2",
      "type": "scenario",
      "question": "An adder circuit outputs the sum of its current inputs without storing any past results. Which category is it?",
      "options": [
        "Sequential circuit",
        "RAM register",
        "Combinational circuit",
        "Feedback memory"
      ],
      "answer": 2,
      "explanation": "Adders have no memory and depend only on current inputs, so they are Combinational.",
      "source": "Combinational vs. Sequential"
    },
    {
      "id": "ift-c2-20",
      "moduleId": "c2",
      "type": "contrast",
      "question": "By Boolean absorption, what does A · (A + B) simplify to?",
      "options": [
        "B",
        "A + B",
        "0",
        "A"
      ],
      "answer": 3,
      "explanation": "By absorption, A · (A + B) simplifies directly to A.",
      "source": "Boolean Laws"
    },
    {
      "id": "ift-c3-01",
      "moduleId": "c3",
      "type": "visual",
      "question": "Complete the missing cell (?) in this Conjunction (P ∧ Q) truth table:",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "P ∧ Q"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "?"],
          ["F", "T", "F"],
          ["F", "F", "F"]
        ]
      },
      "options": [
        "T",
        "F",
        "x",
        "Both T and F"
      ],
      "answer": 1,
      "explanation": "P ∧ Q (AND) is True only when both P and Q are True; for (T, F) it is False.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-02",
      "moduleId": "c3",
      "type": "visual",
      "question": "What truth value belongs in the highlighted cell (?) of this Disjunction (P ∨ Q) table?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "P ∨ Q"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "T"],
          ["F", "T", "T"],
          ["F", "F", "?"]
        ]
      },
      "options": [
        "F",
        "T",
        "Hi-Z",
        "x"
      ],
      "answer": 0,
      "explanation": "P ∨ Q (OR) is False only when both P and Q are False.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-03",
      "moduleId": "c3",
      "type": "visual",
      "question": "Fill in the missing output (?) for Implication (P → Q) when P = T and Q = F:",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "P → Q"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "?"],
          ["F", "T", "T"],
          ["F", "F", "T"]
        ]
      },
      "options": [
        "T",
        "x",
        "F",
        "Undefined"
      ],
      "answer": 2,
      "explanation": "Implication P → Q is False ONLY when P is True and Q is False.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-04",
      "moduleId": "c3",
      "type": "visual",
      "question": "In the bottom row of Implication (P → Q) where P = F and Q = F, what goes in (?)?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "P → Q"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "F"],
          ["F", "T", "T"],
          ["F", "F", "?"]
        ]
      },
      "options": [
        "F",
        "0",
        "Undefined",
        "T"
      ],
      "answer": 3,
      "explanation": "When P is False, the implication P → Q is True regardless of Q.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-05",
      "moduleId": "c3",
      "type": "visual",
      "question": "Complete the highlighted cell (?) in the Biconditional (P ↔ Q) table below:",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "P ↔ Q"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "F"],
          ["F", "T", "F"],
          ["F", "F", "?"]
        ]
      },
      "options": [
        "F",
        "T",
        "x",
        "Undefined"
      ],
      "answer": 1,
      "explanation": "P ↔ Q is True when both P and Q have the same value (including both False).",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-06",
      "moduleId": "c3",
      "type": "visual",
      "question": "Which logical operator produces this truth table?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "Output"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "F"],
          ["F", "T", "F"],
          ["F", "F", "F"]
        ]
      },
      "options": [
        "Conjunction (P ∧ Q / AND)",
        "Disjunction (P ∨ Q / OR)",
        "Implication (P → Q)",
        "Biconditional (P ↔ Q)"
      ],
      "answer": 0,
      "explanation": "Output is True only when both P and Q are True—Conjunction (AND).",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-07",
      "moduleId": "c3",
      "type": "visual",
      "question": "Which logical operator matches this truth table (True when P and Q match)?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "Output"],
        "rows": [
          ["T", "T", "T"],
          ["T", "F", "F"],
          ["F", "T", "F"],
          ["F", "F", "T"]
        ]
      },
      "options": [
        "Implication (P → Q)",
        "Disjunction (P ∨ Q)",
        "Biconditional (P ↔ Q)",
        "Negation (¬P)"
      ],
      "answer": 2,
      "explanation": "Biconditional (P ↔ Q) outputs True when P and Q share the same value (T,T and F,F).",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-08",
      "moduleId": "c3",
      "type": "visual",
      "question": "Complete the missing Negation output (?) when P = F:",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "¬P"],
        "rows": [
          ["T", "F"],
          ["F", "?"]
        ]
      },
      "options": [
        "F",
        "0",
        "Undefined",
        "T"
      ],
      "answer": 3,
      "explanation": "Negation (¬P) flips the truth value: False becomes True.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-09",
      "moduleId": "c3",
      "type": "visual",
      "question": "In this compound truth table for ¬P ∧ (P → Q), what goes into the highlighted cell (?) on row (F, T)?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["P", "Q", "¬P", "P → Q", "¬P ∧ (P → Q)"],
        "rows": [
          ["T", "T", "F", "T", "F"],
          ["T", "F", "F", "F", "F"],
          ["F", "T", "T", "T", "?"],
          ["F", "F", "T", "T", "T"]
        ]
      },
      "options": [
        "T",
        "F",
        "0",
        "Undefined"
      ],
      "answer": 0,
      "explanation": "Since ¬P = T and (P → Q) = T on that row, T ∧ T = T (making the final column F, F, T, T).",
      "source": "Worked Truth Tables"
    },
    {
      "id": "ift-c3-10",
      "moduleId": "c3",
      "type": "visual",
      "question": "In this switching table for a × (b + a)(a + b), what fills (?) when a = 1 and b = 0?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["a", "b", "b+a", "a+b", "a×(b+a)(a+b)"],
        "rows": [
          ["1", "1", "1", "1", "1"],
          ["1", "0", "1", "1", "?"],
          ["0", "1", "1", "1", "0"],
          ["0", "0", "0", "0", "0"]
        ]
      },
      "options": [
        "0",
        "1",
        "x",
        "2"
      ],
      "answer": 1,
      "explanation": "1 × 1 × 1 = 1; the whole expression simplifies directly to a (column 1, 1, 0, 0).",
      "source": "Worked Truth Tables"
    },
    {
      "id": "ift-c3-11",
      "moduleId": "c3",
      "type": "definition",
      "question": "What is the 4-step method for building a truth table?",
      "options": [
        "Draw gates → Measure voltage → Build K-map → Finish",
        "Convert to Hex → Flip bits → Add memory → Plot",
        "Identify atomic statements → List all 2ⁿ possibilities → Apply logical operators → Determine outcome",
        "Pick don't-cares → Test MOSFETs → Output"
      ],
      "answer": 2,
      "explanation": "The 4 steps are: identify atomic statements, list all 2ⁿ possibilities, apply operators, and determine the outcome.",
      "source": "Truth Table Construction"
    },
    {
      "id": "ift-c3-12",
      "moduleId": "c3",
      "type": "contrast",
      "question": "How many rows are in a truth table with 3 atomic statements (n = 3)?",
      "options": [
        "3 rows",
        "6 rows",
        "9 rows",
        "8 rows (2³)"
      ],
      "answer": 3,
      "explanation": "With n atomic statements, a truth table has 2ⁿ rows: 2³ = 8 rows.",
      "source": "Truth Table Construction"
    },
    {
      "id": "ift-c3-13",
      "moduleId": "c3",
      "type": "contrast",
      "question": "How many rows are in a truth table with 4 variables (A, B, C, D)?",
      "options": [
        "16 rows (2⁴)",
        "8 rows",
        "12 rows",
        "32 rows"
      ],
      "answer": 0,
      "explanation": "For 4 variables, 2⁴ = 16 rows cover every possible T/F combination.",
      "source": "Truth Table Construction"
    },
    {
      "id": "ift-c3-14",
      "moduleId": "c3",
      "type": "definition",
      "question": "In Lexicographical Order (True before False) for 4 variables A, B, C, D (16 rows), how do columns alternate?",
      "options": [
        "All four alternate every row",
        "A: blocks of 8; B: blocks of 4; C: blocks of 2; D: every row (T, F, T, F...)",
        "A: every row; B: blocks of 2; C: blocks of 4; D: blocks of 8",
        "Random order"
      ],
      "answer": 1,
      "explanation": "A has 8 Ts then 8 Fs, B alternates in 4s, C in 2s, and D every single row.",
      "source": "Truth Table Construction"
    },
    {
      "id": "ift-c3-15",
      "moduleId": "c3",
      "type": "definition",
      "question": "Which two symbols both represent Negation (NOT)?",
      "options": [
        "P ∧ Q and P ∨ Q",
        "P → Q and P ↔ Q",
        "¬P and P̄",
        "x and d"
      ],
      "answer": 2,
      "explanation": "Negation is written either as ¬P or P̄.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-16",
      "moduleId": "c3",
      "type": "scenario",
      "question": "Consider the promise: \"If you get an A (P), I will give you a dollar (Q).\" You get an A (P = T), yet I give you nothing (Q = F). What is P → Q?",
      "options": [
        "True",
        "Undefined",
        "True, because P happened",
        "False (the promise was broken)"
      ],
      "answer": 3,
      "explanation": "P → Q is False ONLY when P is True and Q is False—the single case where the promise is broken.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-17",
      "moduleId": "c3",
      "type": "scenario",
      "question": "Under the same promise (\"If you get an A, I give you a dollar\"), suppose you do NOT get an A (P = F) and get no dollar (Q = F). What is P → Q?",
      "options": [
        "True (the promise was not broken)",
        "False (because Q is F)",
        "False (because both are F)",
        "Undefined"
      ],
      "answer": 0,
      "explanation": "Whenever P is False, the promise has not been broken, so P → Q is True.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-18",
      "moduleId": "c3",
      "type": "definition",
      "question": "When is the Biconditional (P ↔ Q) True?",
      "options": [
        "Only when P is True",
        "Whenever P and Q have the same truth value (both True or both False)",
        "Only when P and Q are different",
        "Only when Q is False"
      ],
      "answer": 1,
      "explanation": "P ↔ Q is True when P and Q match (T,T or F,F) and False when they differ.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c3-19",
      "moduleId": "c3",
      "type": "contrast",
      "question": "Which two Boolean laws simplify a × (b + a)(a + b) down to just a?",
      "options": [
        "Closure and identity",
        "Negation and implication",
        "Absorption a·(a+b)=a and idempotence a·a=a",
        "Biconditional and disjunction"
      ],
      "answer": 2,
      "explanation": "First a·(b+a)=a by absorption, leaving a·(a+b)=a (or a·a=a by idempotence).",
      "source": "Worked Truth Tables"
    },
    {
      "id": "ift-c3-20",
      "moduleId": "c3",
      "type": "definition",
      "question": "When is Disjunction (P ∨ Q, OR) False?",
      "options": [
        "Whenever P is True",
        "Only when both P and Q are True",
        "Whenever P and Q differ",
        "Only when both P and Q are False"
      ],
      "answer": 3,
      "explanation": "P ∨ Q is False only when both inputs are False.",
      "source": "Truth Tables & Operators"
    },
    {
      "id": "ift-c4-01",
      "moduleId": "c4",
      "type": "visual",
      "question": "Why is the 2-input AND truth table below called a Completely Specified Boolean Function?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["A", "B", "F"],
        "rows": [
          ["0", "0", "0"],
          ["0", "1", "0"],
          ["1", "0", "0"],
          ["1", "1", "1"]
        ]
      },
      "options": [
        "Output is explicitly defined (0 or 1) for every input combination",
        "It only outputs 1 once",
        "It uses don't-care symbols",
        "It needs a flip-flop"
      ],
      "answer": 0,
      "explanation": "A function is completely specified when every possible input combination maps to an explicit 0 or 1.",
      "source": "Boolean Minimization"
    },
    {
      "id": "ift-c4-02",
      "moduleId": "c4",
      "type": "visual",
      "question": "Look at the truth table below. Why is this an Incompletely Specified Boolean Function?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["A", "B", "F"],
        "rows": [
          ["0", "0", "0"],
          ["0", "1", "1"],
          ["1", "0", "1"],
          ["1", "1", "x"]
        ]
      },
      "options": [
        "Row 00 equals 0",
        "It has only 4 rows",
        "Output for input 11 is undefined (marked as don't-care x)",
        "Both middle rows equal 1"
      ],
      "answer": 2,
      "explanation": "When output is undefined for one or more input combinations (marked x or d), the function is incompletely specified.",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-03",
      "moduleId": "c4",
      "type": "visual",
      "question": "In this 2×2 K-map, assigning x = 1 lets you group the whole bottom row (A = 1) together. What does F simplify to?",
      "diagram": {
        "kind": "kmap",
        "corner": "A \\ B",
        "rowHeaders": ["A=0", "A=1"],
        "colHeaders": ["B=0", "B=1"],
        "cells": [
          ["0", "0"],
          ["1", "x"]
        ],
        "highlightCells": [[1, 0], [1, 1]],
        "caption": "Bottom row stays on A=1 while B changes between 0 and 1."
      },
      "options": [
        "F = B",
        "F = A",
        "F = Ā",
        "F = A · B"
      ],
      "answer": 1,
      "explanation": "Setting x = 1 forms a 2-cell loop on row A=1 (eliminating B), giving simply F = A.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-04",
      "moduleId": "c4",
      "type": "visual",
      "question": "In this 2×2 K-map, assigning x = 1 groups the top row (A = 0). What minimal expression do you get?",
      "diagram": {
        "kind": "kmap",
        "corner": "A \\ B",
        "rowHeaders": ["A=0", "A=1"],
        "colHeaders": ["B=0", "B=1"],
        "cells": [
          ["x", "1"],
          ["0", "0"]
        ],
        "highlightCells": [[0, 0], [0, 1]],
        "caption": "Top row stays on A=0 while B spans 0 and 1."
      },
      "options": [
        "F = A",
        "F = B",
        "F = A + B",
        "F = Ā"
      ],
      "answer": 3,
      "explanation": "Grouping the entire A=0 row cancels B and leaves F = Ā.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-05",
      "moduleId": "c4",
      "type": "visual",
      "question": "Look at this standard 2-input XOR truth table. What are its outputs across rows 00, 01, 10, 11?",
      "diagram": {
        "kind": "truthTable",
        "headers": ["A", "B", "XOR"],
        "rows": [
          ["0", "0", "0"],
          ["0", "1", "1"],
          ["1", "0", "1"],
          ["1", "1", "0"]
        ]
      },
      "options": [
        "0, 1, 1, 0",
        "0, 0, 0, 1",
        "0, 1, 1, 1",
        "1, 0, 0, 1"
      ],
      "answer": 0,
      "explanation": "Standard 2-input XOR outputs 0 on 00 and 11, and 1 on 01 and 10: 0, 1, 1, 0.",
      "source": "XOR & Don't-Cares"
    },
    {
      "id": "ift-c4-06",
      "moduleId": "c4",
      "type": "visual",
      "question": "Look at the highlighted column in this 2×2 K-map (B = 0 across both A = 0 and A = 1). What does F simplify to?",
      "diagram": {
        "kind": "kmap",
        "corner": "A \\ B",
        "rowHeaders": ["A=0", "A=1"],
        "colHeaders": ["B=0", "B=1"],
        "cells": [
          ["1", "0"],
          ["1", "0"]
        ],
        "highlightCells": [[0, 0], [1, 0]]
      },
      "options": [
        "F = A",
        "F = B",
        "F = B̄",
        "F = 1"
      ],
      "answer": 2,
      "explanation": "Inside the highlighted column, A spans 0 and 1 (so A drops out) while B stays 0: F = B̄.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-07",
      "moduleId": "c4",
      "type": "definition",
      "question": "Which two symbols are commonly used for \"don't-care\" conditions?",
      "options": [
        "T and F",
        "x and d",
        "0 and 1",
        "Hi-Z and V"
      ],
      "answer": 1,
      "explanation": "Don't-care outputs are written as x (or d) in truth tables and K-maps.",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-08",
      "moduleId": "c4",
      "type": "definition",
      "question": "Which two situations cause don't-care conditions?",
      "options": [
        "Only when wires overheat",
        "Only when truth tables exceed 16 rows",
        "Whenever an AND gate has 2 inputs",
        "When input combinations never occur (invalid), OR when the output has no consequence on system behavior"
      ],
      "answer": 3,
      "explanation": "Don't-cares occur for invalid/impossible inputs or when a specific output has no impact on overall behavior.",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-09",
      "moduleId": "c4",
      "type": "definition",
      "question": "In Binary-Coded Decimal (BCD), which 4-bit codes are unused and treated as don't-cares?",
      "options": [
        "1010 – 1111",
        "0000 – 1001",
        "0100 – 0111",
        "0000 – 0011"
      ],
      "answer": 0,
      "explanation": "BCD uses 0000–1001 for digits 0–9, leaving codes 1010–1111 unused.",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-10",
      "moduleId": "c4",
      "type": "contrast",
      "question": "How many unused 4-bit combinations exist in standard Binary-Coded Decimal (BCD)?",
      "options": [
        "4 combinations",
        "6 combinations (1010 through 1111)",
        "8 combinations",
        "10 combinations"
      ],
      "answer": 1,
      "explanation": "Out of 16 4-bit codes, 10 are digits 0–9, leaving 6 unused codes (1010–1111).",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-11",
      "moduleId": "c4",
      "type": "definition",
      "question": "How does a designer use a don't-care (x) on a Karnaugh map (K-map)?",
      "options": [
        "Always replace x with 0",
        "Always replace x with 1",
        "Arbitrarily assign x as 0 or 1—whichever makes a larger K-map grouping",
        "Delete the input variable"
      ],
      "answer": 2,
      "explanation": "A designer can assign each x to 0 or 1 arbitrarily to form larger K-map groupings.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-12",
      "moduleId": "c4",
      "type": "definition",
      "question": "What are the three main hardware benefits of Boolean minimization?",
      "options": [
        "More gates, higher cost, slower speed",
        "More memory, higher heat, larger size",
        "More don't-cares and taller truth tables",
        "Fewer gates, lower cost, and faster operation"
      ],
      "answer": 3,
      "explanation": "Simplifying logic expressions gives fewer gates, lower cost, and faster operation.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-13",
      "moduleId": "c4",
      "type": "definition",
      "question": "Which tool is used to visually group 1s and don't-cares to simplify Boolean functions?",
      "options": [
        "Karnaugh map (K-map)",
        "Timing diagram",
        "Audio sampler",
        "Tristate driver"
      ],
      "answer": 0,
      "explanation": "Karnaugh maps (K-maps) organize truth table cells so designers can form larger groups and minimize gates.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-14",
      "moduleId": "c4",
      "type": "contrast",
      "question": "In a standalone 2-input XOR gate, what is the output when input is 00?",
      "options": [
        "1",
        "0",
        "x",
        "Hi-Z"
      ],
      "answer": 1,
      "explanation": "A standard 2-input XOR gate always outputs 0 on input 00.",
      "source": "XOR & Don't-Cares"
    },
    {
      "id": "ift-c4-15",
      "moduleId": "c4",
      "type": "scenario",
      "question": "When can input 00 of a 2-input XOR gate be treated as a don't-care (x)?",
      "options": [
        "Always in every standalone XOR gate",
        "Never under any condition",
        "Only when a larger circuit ensures 00 never occurs (or its output does not matter)",
        "Only when inputs are hexadecimal"
      ],
      "answer": 2,
      "explanation": "If a larger circuit prevents 00 from happening (or doesn't care about it), 00 can be marked x to simplify the gate network.",
      "source": "XOR & Don't-Cares"
    },
    {
      "id": "ift-c4-16",
      "moduleId": "c4",
      "type": "contrast",
      "question": "Which 4-bit codes represent valid decimal digits 0–9 in BCD?",
      "options": [
        "1010 – 1111",
        "0000 – 1111",
        "0001 – 1010",
        "0000 – 1001"
      ],
      "answer": 3,
      "explanation": "BCD uses binary 0000 (0) through 1001 (9).",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-17",
      "moduleId": "c4",
      "type": "scenario",
      "question": "An elevator controller has two sensors that physically cannot both be active at once (11 never happens). How should row 11 be entered in its truth table?",
      "options": [
        "As a don't-care condition (x or d)",
        "Always as 1",
        "Always as 0 only",
        "As a sequential register"
      ],
      "answer": 0,
      "explanation": "Because 11 can never happen in the system, it is an invalid combination and marked as a don't-care (x or d).",
      "source": "Don't-Care Conditions"
    },
    {
      "id": "ift-c4-18",
      "moduleId": "c4",
      "type": "contrast",
      "question": "If a truth table has two don't-care (x) entries, must both be given the same value?",
      "options": [
        "Yes, both must be 1",
        "No — each x can be chosen as 0 or 1 independently to give the simplest grouping",
        "Yes, both must be 0",
        "Only in sequential circuits"
      ],
      "answer": 1,
      "explanation": "Each don't-care x can independently be assigned 0 or 1 to maximize K-map grouping size.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c4-19",
      "moduleId": "c4",
      "type": "definition",
      "question": "Why is a 2-input AND gate (00→0, 01→0, 10→0, 11→1) considered completely specified?",
      "options": [
        "Because 00 is a don't-care",
        "Because it uses MOSFETs",
        "Because every possible input combination has a definite 0 or 1 output",
        "Because it has two inputs"
      ],
      "answer": 2,
      "explanation": "All four combinations (00, 01, 10, 11) have explicit 0 or 1 outputs with no undefined states.",
      "source": "Boolean Minimization"
    },
    {
      "id": "ift-c4-20",
      "moduleId": "c4",
      "type": "definition",
      "question": "Why do designers aim for larger groupings on a Karnaugh map?",
      "options": [
        "To add more wires and heat",
        "To slow down clock speed",
        "To create extra don't-care states",
        "Larger groupings produce simpler expressions requiring fewer logic gates"
      ],
      "answer": 3,
      "explanation": "Larger K-map groupings simplify the Boolean equation so the final hardware uses fewer gates.",
      "source": "K-Map Minimization"
    },
    {
      "id": "ift-c5-01",
      "moduleId": "c5",
      "type": "visual",
      "question": "Which standard logic gate symbol is shown below (flat input edge and rounded D-shaped output)?",
      "diagram": {
        "kind": "gateSymbol",
        "gate": "AND",
        "inputs": ["A", "B"],
        "output": "F"
      },
      "options": [
        "OR gate",
        "AND gate",
        "NOT gate",
        "Tristate driver"
      ],
      "answer": 1,
      "explanation": "The flat back with a rounded D-shape represents a standard AND gate.",
      "source": "Logic Gate Symbols"
    },
    {
      "id": "ift-c5-02",
      "moduleId": "c5",
      "type": "visual",
      "question": "Identify the logic gate symbol shown below (curved input edge and pointed output):",
      "diagram": {
        "kind": "gateSymbol",
        "gate": "OR",
        "inputs": ["A", "B"],
        "output": "F"
      },
      "options": [
        "OR gate",
        "AND gate",
        "NOT gate",
        "Tristate driver"
      ],
      "answer": 0,
      "explanation": "A curved input edge tapering to a pointed tip represents an OR gate.",
      "source": "Logic Gate Symbols"
    },
    {
      "id": "ift-c5-03",
      "moduleId": "c5",
      "type": "visual",
      "question": "With input A = 1 feeding this NOT gate (inverter with output circle), what is output F?",
      "diagram": {
        "kind": "gateSymbol",
        "gate": "NOT",
        "inputs": ["A = 1"],
        "output": "F = ?"
      },
      "options": [
        "1",
        "Hi-Z",
        "0",
        "Undefined"
      ],
      "answer": 2,
      "explanation": "A NOT gate (triangle + inversion bubble) flips input 1 to output 0.",
      "source": "Logic Gate Symbols"
    },
    {
      "id": "ift-c5-04",
      "moduleId": "c5",
      "type": "visual",
      "question": "Evaluate output F for the AND gate below when A = 1 and B = 0:",
      "diagram": {
        "kind": "gateSymbol",
        "gate": "AND",
        "inputs": ["A = 1", "B = 0"],
        "output": "F = ?"
      },
      "options": [
        "1",
        "Hi-Z",
        "Undefined",
        "0"
      ],
      "answer": 3,
      "explanation": "AND outputs 1 only when all inputs are 1; with (1, 0), F = 0.",
      "source": "Logic Gate Symbols"
    },
    {
      "id": "ift-c5-05",
      "moduleId": "c5",
      "type": "visual",
      "question": "Evaluate output F for the OR gate below when A = 0 and B = 1:",
      "diagram": {
        "kind": "gateSymbol",
        "gate": "OR",
        "inputs": ["A = 0", "B = 1"],
        "output": "F = ?"
      },
      "options": [
        "1",
        "0",
        "Hi-Z",
        "Undefined"
      ],
      "answer": 0,
      "explanation": "OR outputs 1 whenever at least one input is 1; with (0, 1), F = 1.",
      "source": "Logic Gate Symbols"
    },
    {
      "id": "ift-c5-06",
      "moduleId": "c5",
      "type": "visual",
      "question": "Look at this Tristate Driver when Data = 1 and Enable = 0. What state is the Bus output in?",
      "diagram": {
        "kind": "gateSymbol",
        "gate": "TRISTATE",
        "inputs": ["Data = 1"],
        "enable": "0",
        "output": "Bus = ?"
      },
      "options": [
        "Logic 1",
        "High-Impedance (Hi-Z)",
        "Logic 0",
        "Short-circuit"
      ],
      "answer": 1,
      "explanation": "A Tristate driver has three output states: 0, 1, and High-Impedance (Hi-Z), which disconnects the output when disabled.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-07",
      "moduleId": "c5",
      "type": "visual",
      "question": "Which Boolean expression matches the 2-gate circuit drawn below?",
      "diagram": {
        "kind": "circuit",
        "topology": "and_or"
      },
      "options": [
        "F = (A + B) · C",
        "F = A · B · C",
        "F = (A · B) + C",
        "F = Ā + B"
      ],
      "answer": 2,
      "explanation": "Stage 1 ANDs A and B (A · B), then Stage 2 ORs that with C: F = (A · B) + C.",
      "source": "Circuit Schematics"
    },
    {
      "id": "ift-c5-08",
      "moduleId": "c5",
      "type": "visual",
      "question": "Which Boolean expression matches the 2-gate circuit drawn below?",
      "diagram": {
        "kind": "circuit",
        "topology": "or_and"
      },
      "options": [
        "F = (A · B) + C",
        "F = A + B + C",
        "F = Ā · C",
        "F = (A + B) · C"
      ],
      "answer": 3,
      "explanation": "Stage 1 ORs A and B (A + B), then Stage 2 ANDs that sum with C: F = (A + B) · C.",
      "source": "Circuit Schematics"
    },
    {
      "id": "ift-c5-09",
      "moduleId": "c5",
      "type": "visual",
      "question": "Trace the signal flow below: A = 1 goes into NOT, then into AND with B = 1. What is output F?",
      "diagram": {
        "kind": "circuit",
        "topology": "not_and",
        "labels": { "A": "A = 1", "B": "B = 1", "F": "F = ?" }
      },
      "options": [
        "0",
        "1",
        "Hi-Z",
        "Undefined"
      ],
      "answer": 0,
      "explanation": "NOT(1) = 0, and AND(0, 1) = 0.",
      "source": "Circuit Schematics"
    },
    {
      "id": "ift-c5-10",
      "moduleId": "c5",
      "type": "visual",
      "question": "In this simplified 3-gate circuit F = B(A + CD), what is output F whenever B = 0 (with A = 1, C = 1, D = 1)?",
      "diagram": {
        "kind": "circuit",
        "topology": "page12_min",
        "labels": { "A": "A = 1", "B": "B = 0", "C": "C = 1", "D": "D = 1", "F": "F = ?" }
      },
      "options": [
        "1",
        "0",
        "Hi-Z",
        "Undefined"
      ],
      "answer": 1,
      "explanation": "Because the final gate ANDs B with (A + CD), setting B = 0 forces F = 0 · 1 = 0.",
      "source": "Circuit Schematics"
    },
    {
      "id": "ift-c5-11",
      "moduleId": "c5",
      "type": "visual",
      "question": "Why do the Tristate Drivers below let Device 1 send Data = 1 onto the Shared Bus without clashing with Device 2?",
      "diagram": {
        "kind": "circuit",
        "topology": "tristate_bus",
        "dev1": { "data": "Data 1 = 1", "en": "Enable = 1" },
        "dev2": { "data": "Data 2 = 0", "en": "Enable = 0" }
      },
      "options": [
        "Both devices output 1 and 0 at the same time",
        "The bus multiplies both outputs",
        "Enable = 0 places Device 2 into High-Impedance (Hi-Z), electrically disconnecting it from the shared bus",
        "Device 2 shuts down the MOSFETs permanently"
      ],
      "answer": 2,
      "explanation": "Hi-Z disconnects inactive drivers electrically so multiple devices can share one bus safely.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-12",
      "moduleId": "c5",
      "type": "visual",
      "question": "In the Timing Diagram below, what does the interval (?) between Input A changing and Output F changing represent?",
      "diagram": {
        "kind": "timing",
        "variant": "delay",
        "arrowLabel": "?"
      },
      "options": [
        "Fan-In",
        "Fan-Out",
        "Noise Margin",
        "Propagation Delay (t_pd)"
      ],
      "answer": 3,
      "explanation": "A timing diagram plots 0/1 transitions over time and makes Propagation Delay (t_pd) visible.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-13",
      "moduleId": "c5",
      "type": "definition",
      "question": "What does MOSFET stand for?",
      "options": [
        "Metal-Oxide-Semiconductor Field-Effect Transistor",
        "Modular Output Switching Frequency Terminal",
        "Magnetic Oscillation Silicon Flip-Flop Transistor",
        "Multi-Output Static Feedback Energy Transmitter"
      ],
      "answer": 0,
      "explanation": "Modern logic gates are built with MOSFETs (Metal-Oxide-Semiconductor Field-Effect Transistors) acting as voltage switches.",
      "source": "Physical Implementation"
    },
    {
      "id": "ift-c5-14",
      "moduleId": "c5",
      "type": "definition",
      "question": "Which electrical property determines the maximum clock speed of a digital circuit?",
      "options": [
        "Fan-In",
        "Propagation Delay (t_pd)",
        "Noise Margin",
        "Hi-Z"
      ],
      "answer": 1,
      "explanation": "Propagation Delay (t_pd) is the finite time for an input change to reach the output and sets maximum clock speed.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-15",
      "moduleId": "c5",
      "type": "definition",
      "question": "What is \"Fan-In\" of a logic gate?",
      "options": [
        "Cooling airflow inside a chip",
        "Number of downstream gates an output can drive",
        "Maximum number of inputs a single logic gate can accept",
        "Heat converted from static leakage"
      ],
      "answer": 2,
      "explanation": "Fan-In is the maximum number of input signals one logic gate can accept.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-16",
      "moduleId": "c5",
      "type": "definition",
      "question": "What is \"Fan-Out\" of a logic gate?",
      "options": [
        "Maximum number of inputs a gate accepts",
        "Delay from input to output",
        "Noise tolerated on a wire",
        "Maximum number of downstream gate inputs one output can drive without degrading voltage levels"
      ],
      "answer": 3,
      "explanation": "Fan-Out measures how many downstream gate inputs one output can reliably drive.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-17",
      "moduleId": "c5",
      "type": "definition",
      "question": "What happens if a voltage falls outside the valid Logic 0 (Low) and Logic 1 (High) bands?",
      "options": [
        "It enters an undefined state",
        "It becomes Logic 1",
        "It switches to Hi-Z automatically",
        "It speeds up the clock"
      ],
      "answer": 0,
      "explanation": "Any voltage between or outside the defined Logic 0 and Logic 1 bands is undefined.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-18",
      "moduleId": "c5",
      "type": "definition",
      "question": "What does \"Noise Margin\" measure in a logic gate?",
      "options": [
        "Total clock speed in MHz",
        "Maximum unwanted electrical noise tolerated without misreading a 0 as 1 (or vice versa)",
        "Maximum inputs per gate",
        "Static leakage power"
      ],
      "answer": 1,
      "explanation": "Noise Margin is how much unwanted noise a gate handles before misinterpreting 0 and 1.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-19",
      "moduleId": "c5",
      "type": "definition",
      "question": "What are the two components of Power Dissipation (turned into heat) in logic gates?",
      "options": [
        "Fan-In power and Fan-Out power",
        "High-impedance and clock power",
        "Static leakage and dynamic switching power",
        "Binary and hexadecimal power"
      ],
      "answer": 2,
      "explanation": "Power dissipation combines static leakage and dynamic switching power, both released as heat.",
      "source": "Hardware Properties"
    },
    {
      "id": "ift-c5-20",
      "moduleId": "c5",
      "type": "contrast",
      "question": "In the worked schematic F = (AB + CD)(CB + AB), how many gates does the original layout use, and what does it simplify to?",
      "options": [
        "3 gates total, simplifying to AB",
        "4 gates total, simplifying to A + CD",
        "2 gates total, simplifying to C + D",
        "6 gates (3 ANDs, 2 ORs, 1 AND), simplifying via distributivity to B(A + CD) with 3 gates"
      ],
      "answer": 3,
      "explanation": "The unsimplified layout uses 6 gates (AB, CB, CD; AB+CD, CB+AB; final AND) and simplifies to B(A + CD) with 3 gates.",
      "source": "Circuit Schematics"
    }
  ],
  "accent": "#2563EB",
  "categoryLabel": "Information Technology • Logic Design",
  "subcategory": "5 Chapters • 100 Verified Qs",
  "summary": "Digital Logic Design (Chapters 1–5) — Information representation, switching theory, truth tables, don't-care minimization & logic gate circuits."
};

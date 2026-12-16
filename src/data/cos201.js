export const cos201Course = {
  id: 'cos201',
  code: 'COS 201',
  title: 'Computer Programming I',
  lecturers: 'Modules 1–5 (Paradigms, OOP & Java Programming)',
  driveUrl: 'https://drive.google.com/file/d/1eFDKS4IEaPamb_sdrs_XiAe8r6fAb8Gn/view?usp=drive_link',
  driveLabel: 'COS 201 Part 1 PDF (Drive)',
  driveLinks: [
    {
      label: 'COS 201 Part 1 PDF (Drive)',
      url: 'https://drive.google.com/file/d/1eFDKS4IEaPamb_sdrs_XiAe8r6fAb8Gn/view?usp=drive_link',
    },
    {
      label: 'COS 201 Part 2 PDF (Drive)',
      url: 'https://drive.google.com/file/d/1f6yLmy23LQeoXZMx_33f5qFxG8eowJRQ/view?usp=drive_link',
    },
  ],
  mockCount: 45,
  mockMinutes: 25,
  masteryThreshold: 85,
  modules: [
    {
      id: 'm1',
      number: 1,
      shortTitle: 'Intro to Programming',
      title: 'Module 1: Introduction to Computer Programming',
      subtitle: 'Definitions, 8 activities, 1GL–5GL generations, 12 qualities, low vs. high-level & translators.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Core Definitions:</strong> A <strong>programming language</strong> is a formal language of rules, symbols, keywords, and syntax used to write instructions directing a computer. <strong>Computer programming</strong> is the systematic process of creating logical instructions using a programming language (or telling a computer what to do and how to do it through a sequence of instructions).
        </div>

        <h3>1. Eight Key Activities in Computer Programming</h3>
        <ol>
          <li><strong>Problem Identification:</strong> Understanding the problem that needs to be solved.</li>
          <li><strong>Problem Analysis:</strong> Identifying required inputs, processing operations, and expected outputs.</li>
          <li><strong>Algorithm Design:</strong> Developing a logical sequence of steps for solving the problem.</li>
          <li><strong>Coding:</strong> Translating the algorithm into instructions using a programming language.</li>
          <li><strong>Compilation or Interpretation:</strong> Translating the program into computer-executable form.</li>
          <li><strong>Testing:</strong> Checking whether the program produces the expected results.</li>
          <li><strong>Debugging:</strong> Identifying and correcting errors in the program.</li>
          <li><strong>Documentation &amp; Maintenance:</strong> Recording how the program works and making necessary improvements.</li>
        </ol>

        <h3>2. Evolution Across the Five Generations (1GL–5GL)</h3>
        <table class="study-table">
          <thead><tr><th>Generation</th><th>Description</th><th>Examples</th></tr></thead>
          <tbody>
            <tr><td><strong>1GL (First)</strong></td><td>Machine language — binary digits (<code>0s</code> and <code>1s</code>) executed directly by CPU.</td><td>Binary machine code</td></tr>
            <tr><td><strong>2GL (Second)</strong></td><td>Assembly language — symbolic instructions called <strong>mnemonics</strong> (<code>MOV, ADD, SUB, MUL</code>).</td><td>Assembly</td></tr>
            <tr><td><strong>3GL (Third)</strong></td><td>High-level languages with English-like statements &amp; math expressions.</td><td>FORTRAN, COBOL, BASIC, C, Java, Python</td></tr>
            <tr><td><strong>4GL (Fourth)</strong></td><td>Very high-level, problem-oriented languages reducing amount of code required.</td><td>SQL, MATLAB</td></tr>
            <tr><td><strong>5GL (Fifth)</strong></td><td>Artificial intelligence, logical reasoning, facts, rules, and constraints.</td><td>Prolog, Mercury</td></tr>
          </tbody>
        </table>

        <h3>3. Low-Level vs. High-Level &amp; Translators</h3>
        <table class="study-table">
          <thead><tr><th>Comparison</th><th>Low-Level Languages</th><th>High-Level Languages</th></tr></thead>
          <tbody>
            <tr><td><strong>Hardware Proximity</strong></td><td>Closely related to hardware; gives direct hardware control.</td><td>Closer to human language; less direct hardware control.</td></tr>
            <tr><td><strong>Learning &amp; Portability</strong></td><td>Difficult to learn; generally machine-dependent.</td><td>Easier to learn &amp; debug; generally more portable.</td></tr>
            <tr><td><strong>Examples</strong></td><td>Machine code &amp; Assembly language.</td><td>Java, Python, C, C++, C#, BASIC, Pascal.</td></tr>
          </tbody>
        </table>

        <table class="study-table">
          <thead><tr><th>Translator</th><th>What It Translates</th><th>How It Works</th></tr></thead>
          <tbody>
            <tr><td><strong>Assembler</strong></td><td>Assembly (mnemonics like <code>MOV A, 10</code>) &rarr; Machine code</td><td>Converts symbolic mnemonics into binary machine code.</td></tr>
            <tr><td><strong>Compiler</strong></td><td>High-level source (e.g., C, C++) &rarr; Machine code</td><td>Translates the <strong>entire source program</strong> before execution and reports detected errors.</td></tr>
            <tr><td><strong>Interpreter</strong></td><td>High-level source (e.g., Python, JS, Ruby, PHP)</td><td>Translates and executes <strong>one statement at a time</strong> during runtime; stops immediately on error.</td></tr>
          </tbody>
        </table>

        <div class="handwritten-alert">
          <strong>Exam Traps (Module 1):</strong> Good language qualities (12): <em>Simplicity, Readability, Reliability, Efficiency, Portability, Flexibility, Maintainability, Modularity, Security, Extensibility, Standardization, Availability of Libraries &amp; Tools</em>. Languages are classified by <strong>Level of Abstraction</strong>, <strong>Generation</strong>, and <strong>Paradigm</strong>.
        </div>

        <h3>4. Self-Contained Walkthrough (If You Missed Class)</h3>
        <ul>
          <li><strong>Why Computers Need Translators:</strong> CPUs only execute raw voltage switches (<code>0</code> and <code>1</code>, 1GL). Writing large apps in binary is error-prone, so programmers use human-friendly 3GLs like Java or Python and let a <strong>Compiler</strong> (builds a fast standalone executable first, e.g. C/C++) or <strong>Interpreter</strong> (runs line-by-line immediately, e.g. Python) convert them.</li>
          <li><strong>Testing vs. Debugging Trap:</strong> <em>Testing</em> reveals that a bug exists (e.g., inputting <code>5 + 5</code> prints <code>55</code>); <em>Debugging</em> is locating the broken line and fixing it.</li>
          <li><strong>High-Yield Essay Prompt:</strong> Be ready to list all 8 programming activities in exact order and contrast Compiler, Interpreter, and Assembler in a 3-row table.</li>
        </ul>
      `,
    },
    {
      id: 'm2',
      number: 2,
      shortTitle: 'Programming Paradigms',
      title: 'Module 2: Programming Paradigms',
      subtitle: 'Imperative vs. Declarative tree, Functional (Python), Logic (Prolog) & 5 Scripting types.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Programming Paradigm:</strong> A fundamental approach, style, or methodology for designing and organizing computer programs — broadly grouped into <strong>Imperative</strong> (<em>how</em> to solve it step-by-step) and <strong>Declarative</strong> (<em>what</em> result is required).
        </div>

        <div class="svg-diagram-box">
          <svg viewBox="0 0 660 220" width="100%" style="max-width:640px;display:block;margin:0 auto;">
            <line x1="176" y1="110" x2="262" y2="56" stroke="#334155" stroke-width="2.2"/>
            <line x1="176" y1="110" x2="262" y2="164" stroke="#334155" stroke-width="2.2"/>
            <line x1="402" y1="56" x2="452" y2="56" stroke="#334155" stroke-width="2.2"/>
            <line x1="402" y1="164" x2="452" y2="164" stroke="#334155" stroke-width="2.2"/>
            <rect x="24" y="80" width="152" height="60" rx="4" fill="#0f172a"/>
            <text x="100" y="106" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">Programming</text>
            <text x="100" y="124" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">Paradigms</text>
            <rect x="262" y="30" width="140" height="52" rx="4" fill="#ecfeff" stroke="#0f766e" stroke-width="2.2"/>
            <text x="332" y="61" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0f766e">Imperative</text>
            <rect x="262" y="138" width="140" height="52" rx="4" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2"/>
            <text x="332" y="169" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1d4ed8">Declarative</text>
            <rect x="452" y="16" width="184" height="82" rx="4" fill="#f8fafc" stroke="#0f766e" stroke-width="2"/>
            <text x="468" y="40" font-size="12.5" font-weight="700" fill="#0f172a">• Procedural</text>
            <text x="468" y="62" font-size="12.5" font-weight="700" fill="#0f172a">• Scripting languages</text>
            <text x="468" y="84" font-size="12.5" font-weight="700" fill="#0f172a">• Object-Oriented</text>
            <rect x="452" y="124" width="184" height="82" rx="4" fill="#f8fafc" stroke="#1d4ed8" stroke-width="2"/>
            <text x="468" y="148" font-size="12.5" font-weight="700" fill="#0f172a">• Functional</text>
            <text x="468" y="170" font-size="12.5" font-weight="700" fill="#0f172a">• Logic</text>
            <text x="468" y="192" font-size="12.5" font-weight="700" fill="#0f172a">• Query-Base</text>
          </svg>
          <div class="svg-caption">Figure 1 (Course Notes): Imperative vs. Declarative classification tree.</div>
        </div>

        <h3>1. Imperative vs. Declarative Comparison</h3>
        <table class="study-table">
          <thead><tr><th>Aspect</th><th>Imperative Programming</th><th>Declarative Programming</th></tr></thead>
          <tbody>
            <tr><td><strong>Focus</strong></td><td><strong>How</strong> to perform a task step-by-step.</td><td><strong>What</strong> result is required (result-oriented).</td></tr>
            <tr><td><strong>Control Flow &amp; State</strong></td><td>Explicit control (<code>if/switch/for/while</code>), heavy assignment &amp; state mutation.</td><td>Execution managed by underlying engine; emphasizes rules, expressions &amp; relationships.</td></tr>
            <tr><td><strong>Examples</strong></td><td>C, C++, Java, Python, Pascal, BASIC, FORTRAN, JavaScript.</td><td>SQL, Prolog, HTML, CSS, XQuery, Datalog.</td></tr>
          </tbody>
        </table>

        <h3>2. Functional, Logic (Prolog) &amp; Scripting Summary</h3>
        <ul>
          <li><strong>Functional Programming (Haskell, Lisp, Erlang, F#, Clojure, Scala, Elixir):</strong> Treats computation as evaluation of mathematical functions. Key pillars: <strong>Pure Functions</strong> (same input &rarr; same output, no side effects), <strong>Immutability</strong> (create new data instead of mutating existing data), <strong>First-Class &amp; Higher-Order Functions</strong> (<code>map(lambda x: x * x, numbers)</code>), and <strong>Recursion</strong> (<strong>Base Case</strong> stops recursion + <strong>Recursive Case</strong> calls itself with smaller input, e.g., <code>factorial(5) = 120</code>).</li>
          <li><strong>Logic Programming &amp; Prolog (Alain Colmerauer at Aix-Marseille early 1970s; Robert Kowalski):</strong> Built on <strong>Facts</strong> (<code>parent(john, mary).</code>), <strong>Rules</strong> (<code>grandparent(X, Z) :- parent(X, Y), parent(Y, Z).</code>), and <strong>Queries</strong> (<code>?- eligible(ada).</code>), evaluated by an <strong>Inference Engine</strong> using <strong>Unification</strong> and <strong>Backtracking</strong>. Other logic languages: Datalog, Mercury, Answer Set Programming (ASP).</li>
          <li><strong>Five Types of Scripting Languages:</strong> (1) <em>Client-Side</em> (JavaScript, TypeScript), (2) <em>Server-Side</em> (PHP, Python, Ruby, Node.js, ASP.NET), (3) <em>Shell</em> (Bash, PowerShell, KornShell/Ksh, Zsh), (4) <em>Application</em> (VBA, Python, JS), (5) <em>Text Processing &amp; General-Purpose</em> (Perl, Python, Ruby).</li>
        </ul>

        <h3>3. Plain-English Analogy &amp; Worked Prolog/Recursion Trace</h3>
        <div class="note-callout">
          <strong>How to Never Confuse Imperative vs. Declarative:</strong><br/>
          • <strong>Imperative</strong> is like giving taxi directions turn-by-turn: <em>"Start at Gate, drive 200m, turn left, stop at Senate."</em> (You mutate state step by step).<br/>
          • <strong>Declarative</strong> is like ordering on a ride app: <em>"Destination = Senate Building."</em> (You declare <strong>WHAT</strong> you want; SQL/Prolog's engine figures out <strong>HOW</strong>).<br/>
          • <strong>Prolog Trace:</strong> Given facts <code>parent(ada, obi).</code> and <code>parent(obi, chidi).</code> plus rule <code>grandparent(X, Z) :- parent(X, Y), parent(Y, Z).</code>, querying <code>?- grandparent(ada, Who).</code> unifies <code>X=ada, Y=obi, Z=chidi</code> and answers <code>Who = chidi</code>.
        </div>
      `,
    },
    {
      id: 'm3',
      number: 3,
      shortTitle: 'Intro to OOP',
      title: 'Module 3: Introduction to Object-Oriented Programming',
      subtitle: 'Class State vs. Behaviour, 6 OOP pillars, Simula–Kotlin timeline, Procedural vs. OOP & modelling.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Object-Oriented Programming (OOP):</strong> Organizes software around <strong>objects</strong> (real-world or abstract entities) that combine <strong>attributes (state)</strong> and <strong>methods (behaviour)</strong> into a single unit defined by a <strong>class</strong> (blueprint).
        </div>

        <div class="svg-diagram-box">
          <svg viewBox="0 0 600 185" width="100%" style="max-width:580px;display:block;margin:0 auto;">
            <line x1="168" y1="92" x2="290" y2="50" stroke="#334155" stroke-width="2.4"/>
            <line x1="168" y1="92" x2="290" y2="136" stroke="#334155" stroke-width="2.4"/>
            <rect x="28" y="62" width="140" height="60" rx="4" fill="#ecfeff" stroke="#0f766e" stroke-width="2.2"/>
            <text x="98" y="97" text-anchor="middle" font-size="14" font-weight="800" fill="#0f766e">Class</text>
            <rect x="298" y="14" width="274" height="72" rx="4" fill="#fefce8" stroke="#b45309" stroke-width="2"/>
            <text x="314" y="36" font-size="12.5" font-weight="800" fill="#92400e">State (Attributes)</text>
            <text x="314" y="60" font-size="12.5" fill="#1e293b">Name • Age • Colour • Sex</text>
            <rect x="298" y="100" width="274" height="72" rx="4" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
            <text x="314" y="122" font-size="12.5" font-weight="800" fill="#15803d">Behaviour (Methods)</text>
            <text x="314" y="146" font-size="12.5" fill="#1e293b">Eating • Drinking • Running</text>
          </svg>
          <div class="svg-caption">Figure 2 (Course Notes): Class blueprint splitting into State (attributes) and Behaviour (methods).</div>
        </div>

        <h3>1. Six Core OOP Concepts &amp; Historical Evolution</h3>
        <table class="study-table">
          <thead><tr><th>Concept</th><th>Meaning</th></tr></thead>
          <tbody>
            <tr><td><strong>Class &amp; Object</strong></td><td>Class = blueprint/template; Object = individual instance created via <code>new</code>.</td></tr>
            <tr><td><strong>Encapsulation</strong></td><td>Combining data &amp; methods inside a class while controlling access (<code>private, protected, public</code>).</td></tr>
            <tr><td><strong>Abstraction</strong></td><td>Showing essential features while hiding internal implementation details (e.g., ATM withdrawal).</td></tr>
            <tr><td><strong>Inheritance</strong></td><td>Allowing one class (e.g., Postgraduate Student) to acquire attributes &amp; methods of another (Student).</td></tr>
            <tr><td><strong>Polymorphism</strong></td><td>Allowing the same method/interface to behave differently depending on the object or context.</td></tr>
          </tbody>
        </table>

        <ul>
          <li><strong>Simula 67 (1960s):</strong> Ole-Johan Dahl &amp; Kristen Nygaard (Norwegian Computing Center) — widely regarded as the <strong>first OOP language</strong>.</li>
          <li><strong>Smalltalk (1970s):</strong> Xerox PARC (Alan Kay, Dan Ingalls, Adele Goldberg) — <em>everything is an object</em>, message passing, modern GUIs.</li>
          <li><strong>C++ (1980s):</strong> Bjarne Stroustrup (Bell Labs) — originally <em>&ldquo;C with Classes&rdquo;</em>.</li>
          <li><strong>Java (1995):</strong> James Gosling (Sun Microsystems) &rarr; <strong>C# (2000)</strong> Microsoft &rarr; <strong>Kotlin (2011)</strong>.</li>
        </ul>

        <h3>2. Procedural vs. OOP &amp; Advantages vs. Limitations</h3>
        <table class="study-table">
          <thead><tr><th>Basis</th><th>Procedural Programming</th><th>Object-Oriented Programming</th></tr></thead>
          <tbody>
            <tr><td><strong>Basic Unit &amp; Focus</strong></td><td>Procedures/functions; sequence of steps.</td><td>Objects &amp; classes; data and objects.</td></tr>
            <tr><td><strong>Design Approach</strong></td><td><strong>Top-down</strong> approach.</td><td><strong>Bottom-up</strong> approach.</td></tr>
            <tr><td><strong>Data &amp; Security</strong></td><td>Data &amp; functions separate; less protection; global sharing.</td><td>Encapsulated together; access control via method calls.</td></tr>
            <tr><td><strong>Reusability &amp; Scope</strong></td><td>Function reuse; smaller tasks (C, Pascal, BASIC).</td><td>Inheritance &amp; composition; large complex systems (Java, C++, C#, Ruby).</td></tr>
          </tbody>
        </table>
        <div class="handwritten-alert">
          <strong>Real-World Modelling Elements (3):</strong> (1) Identify entities (classes like <code>BankAccount, Patient, Book</code>), (2) Identify attributes (<code>balance, diagnosis, ISBN</code>), (3) Identify behaviours (<code>deposit(), bookAppointment(), borrowBook()</code>). <strong>OOP Limitations (8):</strong> Complexity, increased development time, memory overhead, execution overhead (dynamic dispatch), unsuitable for small simple scripts, inheritance complexity, difficult system design, learning curve.
        </div>

        <h3>3. Deep-Dive Example: Encapsulation vs. Abstraction</h3>
        <ul>
          <li><strong>Encapsulation (How it's protected):</strong> Making <code>private double balance;</code> inside <code>BankAccount</code> so external code cannot set <code>account.balance = -5000</code> directly — it must call <code>deposit(amount)</code> which validates positive amounts.</li>
          <li><strong>Abstraction (What the user sees):</strong> Pressing "Withdraw ₦5,000" on an ATM screen without needing to know the database SQL transactions or cash-dispenser motor commands running underneath.</li>
          <li><strong>Polymorphism:</strong> Calling <code>shape.draw()</code> on both a <code>Circle</code> and a <code>Rectangle</code> produces a circle or rectangle automatically at runtime.</li>
        </ul>
      `,
    },
    {
      id: 'm4',
      number: 4,
      shortTitle: 'Intro to Java',
      title: 'Module 4: Introduction to Java Programming',
      subtitle: 'History (Oak/Green Project), Java editions, JDK/JRE/JVM, program structure, errors & naming rules.',
      summaryHtml: `
        <div class="svg-diagram-box">
          <svg viewBox="0 0 680 115" width="100%" style="max-width:660px;display:block;margin:0 auto;">
            <rect x="14" y="20" width="140" height="72" rx="4" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/>
            <text x="84" y="50" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d4ed8">Source Code</text>
            <text x="84" y="72" text-anchor="middle" font-size="11.5" fill="#334155">Student.java</text>
            <line x1="154" y1="56" x2="182" y2="56" stroke="#334155" stroke-width="2.2"/>
            <rect x="182" y="20" width="140" height="72" rx="4" fill="#ecfeff" stroke="#0f766e" stroke-width="2"/>
            <text x="252" y="50" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0f766e">Compiler</text>
            <text x="252" y="72" text-anchor="middle" font-size="11.5" fill="#334155">javac</text>
            <line x1="322" y1="56" x2="350" y2="56" stroke="#334155" stroke-width="2.2"/>
            <rect x="350" y="20" width="140" height="72" rx="4" fill="#fffbeb" stroke="#b45309" stroke-width="2"/>
            <text x="420" y="50" text-anchor="middle" font-size="12.5" font-weight="800" fill="#b45309">Bytecode</text>
            <text x="420" y="72" text-anchor="middle" font-size="11.5" fill="#334155">Student.class</text>
            <line x1="490" y1="56" x2="518" y2="56" stroke="#334155" stroke-width="2.2"/>
            <rect x="518" y="20" width="140" height="72" rx="4" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
            <text x="588" y="50" text-anchor="middle" font-size="12.5" font-weight="800" fill="#15803d">JVM Execution</text>
            <text x="588" y="72" text-anchor="middle" font-size="11.5" fill="#334155">java Student</text>
          </svg>
          <div class="svg-caption">Write Once, Run Anywhere (WORA): Source (.java) &rarr; javac &rarr; Bytecode (.class) &rarr; JVM.</div>
        </div>

        <h3>1. Java History, Editions &amp; Environment (JDK / JRE / JVM)</h3>
        <ul>
          <li><strong>History:</strong> Started <strong>1991</strong> as the <strong>Green Project</strong> at Sun Microsystems (James Gosling, Patrick Naughton, Mike Sheridan) for consumer devices; initially named <strong>Oak</strong>, renamed <strong>Java in 1995</strong>; <strong>Java 1.0</strong> released Jan 1996; <strong>Java 2 / J2SE 1.2 (1998)</strong> added Collections &amp; Swing; <strong>Oracle acquired Sun in 2010</strong>. Modern releases: Java 8 (2014 lambdas/streams), Java 9 (2017 modules), Java 11 (2018 LTS), Java 17 (2021 LTS), Java 21 (2023 virtual threads), Java 25 (2025 LTS).</li>
          <li><strong>Editions:</strong> <strong>Java SE</strong> (Standard — desktop/general), <strong>Java EE / Jakarta EE</strong> (Enterprise — large web apps), <strong>Java ME</strong> (Micro — embedded devices).</li>
          <li><strong>JDK vs. JRE vs. JVM:</strong> <strong>JDK</strong> provides development tools including <code>javac</code>; <strong>JRE</strong> provides runtime components + libraries; <strong>JVM</strong> executes bytecode for platform independence (WORA). Compile with <code>javac Hello.java</code> (creates <code>Hello.class</code>) &rarr; run with <code>java Hello</code> (no extension); a <code>.jar</code> bundles <code>.class</code> files.</li>
        </ul>

        <h3>2. Java Program Components, Errors &amp; Naming Rules</h3>
        <table class="study-table">
          <thead><tr><th>Element / Rule</th><th>Exact Exam Requirement</th></tr></thead>
          <tbody>
            <tr><td><strong><code>package</code> &amp; <code>import</code></strong></td><td><code>package</code> states the folder/group this class belongs to (first line if used; omitted &rarr; default package); <code>import</code> brings in external classes (<code>java.lang</code> with <code>String</code>/<code>System</code> is auto-imported; <code>java.util.Scanner</code> reads user input).</td></tr>
            <tr><td><strong>Public Class Filename</strong></td><td>If a class is <code>public class Student</code>, its file MUST be named <code>Student.java</code>.</td></tr>
            <tr><td><strong><code>public static void main(String[] args)</code></strong></td><td><code>public</code> (JVM access) • <code>static</code> (call without object) • <code>void</code> (no return) • <code>String[] args</code> (CLI arguments).</td></tr>
            <tr><td><strong>Three Error Types</strong></td><td><strong>Syntax</strong> (missing <code>;</code> caught by compiler) • <strong>Runtime</strong> (e.g., <code>10 / 0</code>) • <strong>Logical</strong> (runs cleanly but wrong output, e.g., <code>length + width</code> for area).</td></tr>
            <tr><td><strong>Naming Conventions</strong></td><td>Classes &amp; Interfaces: <code>PascalCase</code> • Variables &amp; Methods: <code>camelCase</code> • Constants: <code>UPPER_SNAKE_CASE</code> • Packages: <code>lowercase</code>.</td></tr>
            <tr><td><strong>Identifier Rules (7)</strong></td><td>Must start with letter, <code>_</code>, or <code>$</code> (never digit or space, no keywords). Valid: <code>studentName, _total, $salary, student1, total_score</code>. <strong>Invalid:</strong> <code>1student, student name, class, _</code> (single underscore reserved in modern Java!).</td></tr>
          </tbody>
        </table>
        <div class="handwritten-alert">
          <strong>Part 3 Java Notes Highlights:</strong> Verify setup with <code>java -version</code> &amp; <code>javac -version</code>. Java is <strong>case-sensitive</strong> (<code>Void &ne; void</code>) and allows only <strong>one <code>public</code> class per file</strong>. Every statement ends with <code>;</code> and code blocks sit inside <code>{ }</code>.
        </div>

        <h3>3. Minimal Runnable Java Program (Line-by-Line)</h3>
        <div class="note-callout">
          <code>public class HelloUIL &#123;</code> &larr; Must match filename <code>HelloUIL.java</code><br/>
          &nbsp;&nbsp;<code>public static void main(String[] args) &#123;</code> &larr; JVM entry point<br/>
          &nbsp;&nbsp;&nbsp;&nbsp;<code>System.out.println("Welcome to COS 201");</code> &larr; Prints line + ends with <code>;</code><br/>
          &nbsp;&nbsp;<code>&#125;</code><br/>
          <code>&#125;</code><br/>
          <strong>Run Sequence:</strong> <code>javac HelloUIL.java</code> (produces <code>HelloUIL.class</code> bytecode) &rarr; <code>java HelloUIL</code> (JVM runs it on Windows, Mac, or Linux = <strong>WORA</strong>).
        </div>
      `,
    },
    {
      id: 'm5',
      number: 5,
      shortTitle: 'Java Basic Elements',
      title: 'Module 5: Basic Programming Elements in Java',
      subtitle: '8 primitive bit sizes, reference types, variable scope/lifetime, operators, precedence & casting.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Strongly Typed Language:</strong> In Java, every variable must declare a specific data type before use. Data types split into <strong>8 Primitive Types</strong> (store simple values directly) and <strong>Non-Primitive / Reference Types</strong> (<code>String, Array, Class, Interface, Enum</code> — hold references to objects).
        </div>

        <h3>1. The 8 Primitive Data Types &amp; Memory Sizes</h3>
        <table class="study-table">
          <thead><tr><th>Category</th><th>Type</th><th>Size</th><th>Example / Notes</th></tr></thead>
          <tbody>
            <tr><td rowspan="4"><strong>Integer</strong></td><td><code>byte</code></td><td><strong>8 bits</strong></td><td><code>byte age = 25;</code></td></tr>
            <tr><td><code>short</code></td><td><strong>16 bits</strong></td><td><code>short year = 2026;</code></td></tr>
            <tr><td><code>int</code></td><td><strong>32 bits</strong></td><td><code>int salary = 50000;</code></td></tr>
            <tr><td><code>long</code></td><td><strong>64 bits</strong></td><td><code>long pop = 8000000000L;</code> (requires <code>L</code>)</td></tr>
            <tr><td rowspan="2"><strong>Floating-Point</strong></td><td><code>float</code></td><td><strong>32 bits</strong></td><td>Single precision; <code>float price = 25.5f;</code> (requires <code>f</code>)</td></tr>
            <tr><td><code>double</code></td><td><strong>64 bits</strong></td><td>Double precision; <code>double interest = 12.75;</code></td></tr>
            <tr><td><strong>Character</strong></td><td><code>char</code></td><td><strong>16 bits (2 bytes)</strong></td><td>UTF-16 code unit; single quotes e.g. <code>char grade = 'A';</code></td></tr>
            <tr><td><strong>Boolean</strong></td><td><code>boolean</code></td><td>Logical</td><td>Only <code>true</code> or <code>false</code>.</td></tr>
          </tbody>
        </table>

        <h3>2. Variables, Constants, Scope &amp; Lifetime</h3>
        <table class="study-table">
          <thead><tr><th>Variable Kind</th><th>Where Declared &amp; Scope</th><th>Lifetime</th></tr></thead>
          <tbody>
            <tr><td><strong>Local Variable</strong></td><td>Inside method, constructor, or block; no default value (must assign before use).</td><td>Ends when execution leaves the method/block.</td></tr>
            <tr><td><strong>Instance Variable</strong></td><td>Inside class, outside methods; gets defaults (<code>0</code>, <code>false</code>, <code>null</code>).</td><td>Created by <code>new</code>; lives until eligible for garbage collection.</td></tr>
            <tr><td><strong>Static (Class) Variable</strong></td><td>Declared with <code>static</code>; shared by all objects of the class.</td><td>While the class remains loaded by the JVM.</td></tr>
            <tr><td><strong>Constant (<code>final</code>)</strong></td><td><code>final</code> prevents reassignment; <code>static final double PI = 3.142;</code></td><td>Class-wide constant using <code>UPPER_SNAKE_CASE</code>.</td></tr>
          </tbody>
        </table>

        <h3>3. Expressions, Precedence, Casting &amp; Short-Circuiting</h3>
        <ul>
          <li><strong>Prefix vs. Postfix (<code>++</code> / <code>--</code>):</strong> If <code>int x = 5;</code> then <code>int y = ++x;</code> increments first (<code>x = 6, y = 6</code>), whereas <code>int y = x++;</code> assigns original value first (<code>y = 5, x = 6</code>).</li>
          <li><strong>Ternary Operator:</strong> <code>condition ? expr1 : expr2;</code> (e.g., <code>age &gt;= 18 ? "Adult" : "Minor"</code>).</li>
          <li><strong>Precedence (High &rarr; Low):</strong> <code>()</code> &rarr; Unary (<code>++, --, !</code>) &rarr; <code>*, /, %</code> &rarr; <code>+, -</code> &rarr; Relational (<code>&lt;, &gt;, &lt;=, &gt;=</code>) &rarr; Equality (<code>==, !=</code>) &rarr; <code>&amp;&amp;</code> &rarr; <code>||</code> &rarr; <code>?:</code> &rarr; Assignment (<code>=, +=, -=, *=, /=</code>). Example: <code>10 + 5 * 2 = 20</code> (not 30).</li>
          <li><strong>Associativity:</strong> Subtraction is <strong>left-associative</strong> (<code>20 - 5 - 3 = 12</code>); Assignment is <strong>right-associative</strong> (<code>a = b = c = 10</code> sets all three to 10).</li>
          <li><strong>Type Conversion:</strong> <em>Implicit Widening</em> (<code>int 10 + 5.5 = 15.5</code> double) vs. <em>Explicit Casting</em> (<code>(int) 15.8 = 15</code> discards fractional part — written as <code>Int(3.5)</code> in handwritten class notes; <code>10 + (int) 3.5 = 13</code>).</li>
          <li><strong>Class Logic &amp; Ternary Traps:</strong> Class notes write logical math symbols (<code>&and;, &or;, ~</code>) which are written in Java as <code>&amp;&amp;, ||, !</code>. Compound operators: <code>x += 15</code> adds 15, <code>x *= 3</code> multiplies by 3. Ternary example: <code>(age &lt;= 9) ? "NGT" : "GT"</code> returns <code>"GT"</code> when <code>age = 12</code>.</li>
          <li><strong>Short-Circuit Evaluation:</strong> With <code>&amp;&amp;</code>, if the first condition is <code>false</code>, the second is skipped; with <code>||</code>, if the first condition is <code>true</code>, the second is skipped.</li>
        </ul>

        <h3>4. Worked Java Exam Trace Examples</h3>
        <div class="note-callout">
          <strong>Trace 1 (Integer Division vs. Double):</strong> <code>int a = 7, b = 2;</code> &rarr; <code>a / b</code> gives <code>3</code> (not <code>3.5</code>, because both are <code>int</code>!), whereas <code>(double) a / b</code> gives <code>3.5</code>.<br/>
          <strong>Trace 2 (Prefix vs. Postfix):</strong> Given <code>int x = 10; int y = x++ + 5;</code> &rarr; <code>x++</code> uses <code>10</code> first, so <code>y = 15</code> and <code>x</code> becomes <code>11</code>.<br/>
          <strong>Trace 3 (Operator Precedence):</strong> <code>3 + 4 * 2 &gt; 10 &amp;&amp; !(false)</code> evaluates <code>4*2=8</code> &rarr; <code>3+8=11</code> &rarr; <code>11 &gt; 10</code> (<code>true</code>) &amp;&amp; <code>true</code> &rarr; final result: <code>true</code>.
        </div>
      `,
    },
  ],
  questions: [
    // ==================== MODULE 1 (20 Qs) ====================
    {
      id: 'cos-m1-01',
      moduleId: 'm1',
      type: 'concept',
      question: 'According to the course notes, which option best defines a programming language?',
      options: [
        'A formal language of rules, symbols, keywords, and syntax used to write instructions for a computer',
        'A hardware circuit board connecting memory chips directly to peripheral ports',
        'A database management package used exclusively to store tabular student records',
        'An informal natural language spoken by network administrators during maintenance',
      ],
      answer: 0,
      explanation: 'A programming language is a formal language consisting of rules, symbols, keywords, and syntax used by programmers to write instructions directing a computer.',
      source: 'Module 1: Definitions',
    },
    {
      id: 'cos-m1-02',
      moduleId: 'm1',
      type: 'concept',
      question: 'In the eight key activities involved in computer programming, which stage immediately follows Algorithm Design?',
      options: [
        'Problem Identification',
        'Coding',
        'Debugging',
        'Documentation and Maintenance',
      ],
      answer: 1,
      explanation: 'The 8 activities follow the sequence: Problem Identification → Problem Analysis → Algorithm Design → Coding → Compilation/Interpretation → Testing → Debugging → Documentation and Maintenance.',
      source: 'Module 1: Key Activities',
    },
    {
      id: 'cos-m1-03',
      moduleId: 'm1',
      type: 'distinction',
      question: 'What distinguishes Testing from Debugging in the programming workflow?',
      options: [
        'Testing translates assembly mnemonics into binary, while Debugging runs the program on a browser',
        'Testing checks whether the program produces expected results, while Debugging identifies and corrects errors in the program',
        'Testing is optional documentation written after launch, while Debugging happens during Problem Identification',
        'Testing converts Java source code into bytecode, while Debugging allocates RAM',
      ],
      answer: 1,
      explanation: 'Testing checks whether a program produces expected outputs, whereas Debugging is the process of finding and fixing errors.',
      source: 'Module 1: Key Activities',
    },
    {
      id: 'cos-m1-04',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which programming generation introduced English-like statements and mathematical expressions such as FORTRAN, COBOL, C, Java, and Python?',
      options: [
        'First Generation Language (1GL)',
        'Second Generation Language (2GL)',
        'Third Generation Language (3GL)',
        'Fifth Generation Language (5GL)',
      ],
      answer: 2,
      explanation: 'Third Generation Languages (3GL) introduced high-level languages with English-like statements and math expressions (FORTRAN, COBOL, BASIC, C, Java, Python).',
      source: 'Module 1: Language Generations',
    },
    {
      id: 'cos-m1-05',
      moduleId: 'm1',
      type: 'concept',
      question: 'SQL and MATLAB belong to which generation of programming languages?',
      options: [
        '1GL (Machine language)',
        '2GL (Assembly language)',
        '4GL (Very high-level and problem-oriented languages)',
        '5GL (Logic and constraint-based languages)',
      ],
      answer: 2,
      explanation: 'Fourth Generation Languages (4GL) reduce the code needed for applications and include SQL and MATLAB.',
      source: 'Module 1: Language Generations',
    },
    {
      id: 'cos-m1-06',
      moduleId: 'm1',
      type: 'concept',
      question: 'Prolog and Mercury are classic examples of which language generation?',
      options: [
        'Fifth Generation Languages (5GL)',
        'Third Generation Languages (3GL)',
        'Second Generation Languages (2GL)',
        'First Generation Languages (1GL)',
      ],
      answer: 0,
      explanation: 'Fifth Generation Languages (5GL) focus on artificial intelligence, logical reasoning, facts, rules, and constraints—exemplified by Prolog and Mercury.',
      source: 'Module 1: Language Generations',
    },
    {
      id: 'cos-m1-07',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which pair lists two core classifications of Low-Level Programming Languages by abstraction?',
      options: [
        'Machine Language and Assembly Language',
        'Declarative Language and Functional Language',
        'SQL and MATLAB',
        'HTML and CSS',
      ],
      answer: 0,
      explanation: 'Based on level of abstraction, low-level languages consist of Machine Language (binary 0s and 1s) and Assembly Language (mnemonics like MOV, ADD, SUB, MUL).',
      source: 'Module 1: Classification',
    },
    {
      id: 'cos-m1-08',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which three criteria are used to classify programming languages in Module 1?',
      options: [
        'Compiler cost, font size, and screen resolution',
        'Level of abstraction, generation, and programming approach (paradigm)',
        'Network speed, disk capacity, and operating system vendor',
        'Variable length, comment count, and loop depth',
      ],
      answer: 1,
      explanation: 'Module 1 states that programming languages are classified by (1) level of abstraction, (2) generation, and (3) programming approach (paradigm).',
      source: 'Module 1: Classification',
    },
    {
      id: 'cos-m1-09',
      moduleId: 'm1',
      type: 'concept',
      question: 'In Module 1, which quality of a good programming language ensures programs can run on different computer systems with minimal or no modification?',
      options: [
        'Simplicity',
        'Portability',
        'Modularity',
        'Extensibility',
      ],
      answer: 1,
      explanation: 'Portability means programs can run on different computer systems with minimal or no modification when suitable compilers or runtimes exist.',
      source: 'Module 1: Good Language Qualities',
    },
    {
      id: 'cos-m1-10',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which quality of a good programming language refers to dividing programs into smaller, independent components such as functions, procedures, and classes?',
      options: [
        'Modularity',
        'Standardization',
        'Readability',
        'Security',
      ],
      answer: 0,
      explanation: 'Modularity supports dividing programs into smaller independent units (functions, procedures, classes), making development and maintenance easier.',
      source: 'Module 1: Good Language Qualities',
    },
    {
      id: 'cos-m1-11',
      moduleId: 'm1',
      type: 'concept',
      question: 'How does the "Reliability" characteristic differ from "Efficiency" in a good programming language?',
      options: [
        'Reliability produces accurate, consistent results with error-handling support; Efficiency executes quickly using memory and CPU effectively',
        'Reliability means using only binary 0s and 1s; Efficiency means writing no comments',
        'Reliability prevents downloading libraries; Efficiency guarantees code never compiles',
        'Both terms refer strictly to database table normalization',
      ],
      answer: 0,
      explanation: 'Reliability supports accurate, consistent outputs and error detection/handling, while Efficiency concerns fast execution and economical memory/CPU usage.',
      source: 'Module 1: Good Language Qualities',
    },
    {
      id: 'cos-m1-12',
      moduleId: 'm1',
      type: 'distinction',
      question: 'Which statement accurately contrasts Low-Level languages with High-Level languages?',
      options: [
        'Low-level languages are generally more portable and easier to debug than high-level languages',
        'Low-level languages give direct hardware control and are generally machine-dependent, whereas high-level languages are closer to human language and more portable',
        'High-level languages execute directly on the CPU without any compiler or interpreter',
        'High-level languages require detailed knowledge of CPU registers and binary opcodes',
      ],
      answer: 1,
      explanation: 'Low-level languages offer direct hardware control but are machine-dependent; high-level languages use English-like statements and are much more portable.',
      source: 'Module 1: Low vs High Level',
    },
    {
      id: 'cos-m1-13',
      moduleId: 'm1',
      type: 'concept',
      question: 'According to the Module 1 Popular Languages table, which programming language is especially highlighted for operating systems and embedded systems?',
      options: [
        'PHP',
        'SQL',
        'C',
        'C#',
      ],
      answer: 2,
      explanation: 'In the Module 1 application table, C is highlighted for operating systems and embedded systems, while PHP is for server-side web, SQL for databases, and C# for desktop/enterprise/games.',
      source: 'Module 1: Applications Table',
    },
    {
      id: 'cos-m1-14',
      moduleId: 'm1',
      type: 'concept',
      question: 'Why is computer programming important for "Automation" in modern computing?',
      options: [
        'It eliminates the need for binary data storage in hardware',
        'It allows repetitive tasks to be performed automatically, saving time, reducing human effort, and improving operational efficiency',
        'It forces every program to be written in First Generation machine code',
        'It guarantees zero software bugs during testing',
      ],
      answer: 1,
      explanation: 'Automation lets computers execute repetitive tasks automatically, reducing human effort and boosting operational efficiency.',
      source: 'Module 1: Importance & Applications',
    },
    {
      id: 'cos-m1-15',
      moduleId: 'm1',
      type: 'visual',
      question: 'Examine the instructions shown below. Which language translator is required to convert these symbolic mnemonics into binary machine code?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Assembly',
        title: 'Low-Level Instructions',
        code: 'MOV A, 10\nMOV B, 20\nADD A, B',
      },
      options: [
        'An Assembler',
        'A Web Browser Engine',
        'A Relational Database',
        'A Logic Unifier',
      ],
      answer: 0,
      explanation: 'Symbolic instructions using mnemonics (MOV, ADD, SUB, MUL) belong to assembly language, which an assembler translates into machine language (0s and 1s).',
      source: 'Module 1: Translators',
    },
    {
      id: 'cos-m1-16',
      moduleId: 'm1',
      type: 'visual',
      question: 'Look at the C source program below. How does a Compiler handle this program compared to an Interpreter?',
      diagram: {
        kind: 'codeBlock',
        lang: 'C',
        title: 'Compiled Source Example',
        code: '#include <stdio.h>\nint main() {\n    int a = 10, b = 20;\n    int sum = a + b;\n    printf("Sum = %d", sum);\n    return 0;\n}',
      },
      options: [
        'A compiler translates the entire source program (or compilation unit) and checks for errors before execution',
        'A compiler executes only line 1 and ignores errors on line 4 until printed',
        'A compiler converts C directly into SQL queries at runtime',
        'A compiler removes the need for a CPU processor',
      ],
      answer: 0,
      explanation: 'A compiler translates the entire high-level source program into machine code (or another target form) and reports errors before execution begins.',
      source: 'Module 1: Compiler',
    },
    {
      id: 'cos-m1-17',
      moduleId: 'm1',
      type: 'visual',
      question: 'In the Python snippet below, an interpreter executes one statement at a time during runtime. What happens if an error is encountered on line 3?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Python',
        title: 'Interpreted Execution',
        highlightLine: 3,
        code: 'x = 10\ny = 20\nsum = x + y\nprint(sum)',
      },
      options: [
        'Execution stops at the error immediately, making it easier to identify and correct errors during development',
        'The interpreter skips line 3 silently and continues compiling the file into an .exe',
        'The interpreter rewrites the hardware BIOS automatically',
        'Line 4 still executes before line 1 is even read',
      ],
      answer: 0,
      explanation: 'Because an interpreter translates and executes one statement at a time at runtime, execution stops when an error is encountered, aiding quick debugging.',
      source: 'Module 1: Interpreter',
    },
    {
      id: 'cos-m1-18',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which set of languages is most commonly associated with interpreters (even if some implementations also use internal compilation)?',
      options: [
        'Machine code, Assembly, and Prolog only',
        'Python, JavaScript, Ruby, and PHP',
        'Only 1GL binary sequences',
        'Exclusively Assembly mnemonics like SUB and MUL',
      ],
      answer: 1,
      explanation: 'The notes list Python, JavaScript, Ruby, and PHP as languages commonly associated with interpreters (noting some also use compilation techniques internally).',
      source: 'Module 1: Interpreter',
    },
    {
      id: 'cos-m1-19',
      moduleId: 'm1',
      type: 'concept',
      question: 'In the Module 1 Popular Languages table, which language is paired primarily with Artificial Intelligence, machine learning, data science, and automation?',
      options: [
        'Python',
        'PHP',
        'SQL',
        'C',
      ],
      answer: 0,
      explanation: 'Python is listed in the Module 1 table for artificial intelligence, machine learning, data science, and automation.',
      source: 'Module 1: Applications Table',
    },
    {
      id: 'cos-m1-20',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which good language characteristic describes having clearly defined syntax, semantics, and rules so implementations remain consistent across platforms?',
      options: [
        'Standardization',
        'Flexibility',
        'Maintainability',
        'Automation',
      ],
      answer: 0,
      explanation: 'Standardization means having clearly defined syntax, semantics, and standards to ensure consistency across different implementations.',
      source: 'Module 1: Good Language Qualities',
    },

    // ==================== MODULE 2 (20 Qs) ====================
    {
      id: 'cos-m2-01',
      moduleId: 'm2',
      type: 'visual',
      question: 'Study Figure 1 (Programming Paradigms hierarchy) below. Which broad paradigm belongs in the blank dashed box above Functional, Logic, and Query-Base?',
      diagram: {
        kind: 'paradigmTree',
        blankNode: 'declarative',
        caption: 'Figure 1 from COS 201 Course Notes',
      },
      options: [
        'Declarative',
        'Assembly',
        'Procedural',
        'Object-Oriented',
      ],
      answer: 0,
      explanation: 'Figure 1 groups Programming Paradigms into Imperative (Procedural, Scripting languages, Object-Oriented) and Declarative (Functional, Logic, Query-Base).',
      source: 'Module 2: Figure 1',
    },
    {
      id: 'cos-m2-02',
      moduleId: 'm2',
      type: 'visual',
      question: 'In the Imperative branch of Figure 1 below, which sub-paradigm belongs in the missing bullet next to Procedural and Object-Oriented?',
      diagram: {
        kind: 'paradigmTree',
        blankNode: 'scripting',
        caption: 'Imperative paradigm branch (Figure 1)',
      },
      options: [
        'Scripting languages',
        'Query-Base',
        'Logic',
        'Functional',
      ],
      answer: 0,
      explanation: 'Under the Imperative branch in Figure 1 are Procedural, Scripting languages, and Object-Oriented programming.',
      source: 'Module 2: Figure 1',
    },
    {
      id: 'cos-m2-03',
      moduleId: 'm2',
      type: 'distinction',
      question: 'What is the core difference between Imperative and Declarative programming?',
      options: [
        'Imperative focuses on HOW a task is performed via step-by-step instructions; Declarative focuses on WHAT result is required',
        'Imperative forbids loops and variables; Declarative requires manual CPU register allocation',
        'Imperative only builds web pages; Declarative only runs operating systems',
        'Declarative requires binary 0s and 1s, while Imperative uses Prolog facts only',
      ],
      answer: 0,
      explanation: 'Imperative programming specifies explicit step-by-step commands (how), whereas Declarative programming specifies the desired outcome/conditions (what).',
      source: 'Module 2: Imperative vs Declarative',
    },
    {
      id: 'cos-m2-04',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which list contains ONLY declarative languages cited in Module 2?',
      options: [
        'SQL, Prolog, HTML, CSS, XQuery, and Datalog',
        'C, Pascal, BASIC, FORTRAN, and Assembly',
        'Java, C++, Python, and Bash',
        'Java, C#, Kotlin, and Ruby',
      ],
      answer: 0,
      explanation: 'Module 2 specifically cites SQL, Prolog, HTML, CSS, XQuery, and Datalog as declarative languages.',
      source: 'Module 2: Declarative Programming',
    },
    {
      id: 'cos-m2-05',
      moduleId: 'm2',
      type: 'concept',
      question: 'In Functional Programming, what is a "pure function"?',
      options: [
        'A function that relies on global mutable counters so every call yields a different output',
        'A function that always returns the same output for the same input and causes no external side effects',
        'A function written without parentheses or return statements',
        'A loop built strictly with if-else and while statements',
      ],
      answer: 1,
      explanation: 'A pure function produces the exact same output whenever it receives the same input and does not modify state or data outside its scope.',
      source: 'Module 2: Functional Programming',
    },
    {
      id: 'cos-m2-06',
      moduleId: 'm2',
      type: 'concept',
      question: 'What does it mean that functions are "first-class citizens" in Functional Programming?',
      options: [
        'Functions can only be declared once at the very top of a program',
        'Functions can be assigned to variables, passed as arguments to other functions, and returned as results from other functions',
        'Functions run faster than binary machine code',
        'Functions automatically inherit attributes from a parent Java class',
      ],
      answer: 1,
      explanation: 'Treating functions as first-class citizens means they behave like ordinary values: stored in variables, passed as arguments, and returned from functions.',
      source: 'Module 2: Functional Programming',
    },
    {
      id: 'cos-m2-07',
      moduleId: 'm2',
      type: 'visual',
      question: 'Trace the Python functional programming snippet from the course notes. What will print(squares) display?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Python',
        title: 'map() & lambda Trace',
        code: 'numbers = [1, 2, 3, 4, 5]\nsquares = list(map(lambda x: x * x, numbers))\nprint(squares)',
      },
      options: [
        '[1, 4, 9, 16, 25]',
        '[2, 4, 6, 8, 10]',
        '[1, 2, 3, 4, 5]',
        '25',
      ],
      answer: 0,
      explanation: 'map() applies lambda x: x * x to every item in [1, 2, 3, 4, 5], producing [1, 4, 9, 16, 25].',
      source: 'Module 2: Functional Example',
    },
    {
      id: 'cos-m2-08',
      moduleId: 'm2',
      type: 'visual',
      question: 'In the immutability example below, what are the two lines printed when the script runs?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Python',
        title: 'Immutability Check',
        code: 'name = "John"\nnew_name = name + " Smith"\nprint(name)\nprint(new_name)',
      },
      options: [
        'Line 1: John Smith   |   Line 2: John Smith',
        'Line 1: John   |   Line 2: John Smith',
        'Line 1: Smith   |   Line 2: John',
        'Error because strings cannot be concatenated',
      ],
      answer: 1,
      explanation: 'Immutability means creating new_name does not alter the original name variable: name remains "John" and new_name is "John Smith".',
      source: 'Module 2: Immutability',
    },
    {
      id: 'cos-m2-09',
      moduleId: 'm2',
      type: 'visual',
      question: 'Look at the recursive factorial function below. What is the purpose of lines 2–3 (if n == 0 or n == 1: return 1), and what does factorial(5) return?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Python',
        title: 'Recursion Trace',
        highlightLine: 2,
        code: 'def factorial(n):\n    if n == 0 or n == 1:\n        return 1\n    else:\n        return n * factorial(n - 1)\nprint(factorial(5))',
      },
      options: [
        'Base Case (prevents infinite recursion); returns 120',
        'Recursive Case; returns 24',
        'Higher-Order Function; returns 60',
        'Backtracking Case; returns 15',
      ],
      answer: 0,
      explanation: 'Lines 2–3 form the Base Case that stops recursion cleanly; factorial(5) computes 5 × 4 × 3 × 2 × 1 = 120.',
      source: 'Module 2: Recursion',
    },
    {
      id: 'cos-m2-10',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which list correctly names purely/notable functional programming languages highlighted in Module 2?',
      options: [
        'Haskell, Lisp, Erlang, F#, Clojure, Scala, and Elixir',
        'Assembly, COBOL, HTML, and CSS',
        'PowerShell, Bash, Zsh, and VBA',
        'Only C and BASIC',
      ],
      answer: 0,
      explanation: 'Module 2 explicitly lists Haskell, Lisp, Erlang, F#, Clojure, Scala, and Elixir as functional programming examples.',
      source: 'Module 2: Functional Languages',
    },
    {
      id: 'cos-m2-11',
      moduleId: 'm2',
      type: 'concept',
      question: 'What is the difference between a statement and an expression in functional programming?',
      options: [
        'An expression cannot contain variables or operators',
        'An expression evaluates operands, operators, and function calls to produce a value (like 5 + 3 = 8 or 8 > 4 = TRUE)',
        'An expression only prints HTML tags',
        'Expressions exist only in machine language',
      ],
      answer: 1,
      explanation: 'In functional programming, an expression combines values, variables, operators, and function calls and evaluates to produce a value rather than just mutating state.',
      source: 'Module 2: Functions & Expressions',
    },
    {
      id: 'cos-m2-12',
      moduleId: 'm2',
      type: 'concept',
      question: 'A logic programming system generally consists of which three fundamental components?',
      options: [
        'Facts, Rules, and Queries',
        'Classes, Objects, and Constructors',
        'Compilers, Assemblers, and Linkers',
        'Floats, Doubles, and Characters',
      ],
      answer: 0,
      explanation: 'Logic programming systems use Facts (known truths), Rules (conditions to derive new info), and Queries (questions evaluated against the knowledge base).',
      source: 'Module 2: Logic Programming',
    },
    {
      id: 'cos-m2-13',
      moduleId: 'm2',
      type: 'concept',
      question: 'In logic programming, what are "Unification" and "Backtracking"?',
      options: [
        'Unification matches logical expressions by assigning variable values; Backtracking automatically explores alternative paths if a solution attempt fails',
        'Unification compiles C# into Java; Backtracking deletes unused variables from memory',
        'Unification converts decimals to integers; Backtracking pauses a for-loop',
        'Both are CSS properties for styling tables',
      ],
      answer: 0,
      explanation: 'Prolog evaluates queries using logical inference, unification (matching patterns/assigning variables), and backtracking (trying alternatives when one branch fails).',
      source: 'Module 2: Logic Programming',
    },
    {
      id: 'cos-m2-14',
      moduleId: 'm2',
      type: 'visual',
      question: 'Trace the Prolog knowledge base below. Which result is returned by each of the two queries?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Prolog',
        title: 'Prolog Knowledge Base',
        code: 'student(ada, 75).\nstudent(john, 45).\nstudent(peter, 60).\neligible(X) :- student(X, Score), Score >= 50.\n?- eligible(ada).\n?- eligible(john).',
      },
      options: [
        'eligible(ada) -> true;   eligible(john) -> false',
        'eligible(ada) -> false;   eligible(john) -> true',
        'Both queries return true',
        'Both queries return false',
      ],
      answer: 0,
      explanation: 'Ada has Score = 75 (>= 50), so eligible(ada) is true. John has Score = 45 (< 50), so eligible(john) fails (false).',
      source: 'Module 2: Prolog Example',
    },
    {
      id: 'cos-m2-15',
      moduleId: 'm2',
      type: 'visual',
      question: 'Given the Prolog facts and grandparent rule below, why does ?- grandparent(john, peter). evaluate to true?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Prolog',
        title: 'Logical Inference in Prolog',
        code: 'parent(john, mary).\nparent(mary, peter).\ngrandparent(X, Z) :- parent(X, Y), parent(Y, Z).\n?- grandparent(john, peter).',
      },
      options: [
        'Because binding X=john, Y=mary, Z=peter satisfies both parent(john, mary) and parent(mary, peter)',
        'Because Prolog automatically treats every fact as symmetric',
        'Because john appears twice in every query',
        'Because :- means "not equal to"',
      ],
      answer: 0,
      explanation: 'The inference engine unifies X=john, Z=peter and finds Y=mary such that parent(john, mary) and parent(mary, peter) both hold.',
      source: 'Module 2: Prolog Inference',
    },
    {
      id: 'cos-m2-16',
      moduleId: 'm2',
      type: 'concept',
      question: 'Who developed Prolog in the early 1970s at the University of Aix-Marseille (with theoretical contributions from Robert Kowalski)?',
      options: [
        'Alain Colmerauer and his research team',
        'Bjarne Stroustrup at Bell Labs',
        'James Gosling at Sun Microsystems',
        'Ole-Johan Dahl and Kristen Nygaard',
      ],
      answer: 0,
      explanation: 'Prolog (Programming in Logic) was developed in the early 1970s by Alain Colmerauer and his team at the University of Aix-Marseille in France, with Robert Kowalski contributing theoretical foundations.',
      source: 'Module 2: Introduction to Prolog',
    },
    {
      id: 'cos-m2-17',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which category of scripting languages includes JavaScript and TypeScript executing inside a web browser for form validation and interactive UIs?',
      options: [
        'Client-Side Scripting Languages',
        'Shell Scripting Languages',
        'Application Scripting Languages',
        'Logic Programming Languages',
      ],
      answer: 0,
      explanation: 'Client-side scripting languages (JavaScript, TypeScript) execute inside the user\'s browser for form validation, interactive menus, animations, and dynamic content.',
      source: 'Module 2: Types of Scripting',
    },
    {
      id: 'cos-m2-18',
      moduleId: 'm2',
      type: 'concept',
      question: 'Bash, PowerShell, KornShell (Ksh), and Zsh belong to which type of scripting languages?',
      options: [
        'Shell Scripting Languages',
        'Client-Side Scripting Languages',
        'Text-Only Markup Languages',
        'Fifth Generation Logic Languages',
      ],
      answer: 0,
      explanation: 'Shell scripting languages (Bash, PowerShell, Ksh, Zsh) automate operating system tasks via a command-line interpreter.',
      source: 'Module 2: Types of Scripting',
    },
    {
      id: 'cos-m2-19',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which scripting language is given as a key example of Application Scripting for automating Microsoft Excel calculations and Access database tasks?',
      options: [
        'VBA (Visual Basic for Applications)',
        'Prolog',
        'SQL',
        'Haskell',
      ],
      answer: 0,
      explanation: 'Application scripting languages extend existing software applications; VBA (alongside Python and JavaScript) automates Excel calculations and Access tasks.',
      source: 'Module 2: Types of Scripting',
    },
    {
      id: 'cos-m2-20',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which statement accurately describes modern Server-Side Scripting Languages?',
      options: [
        'They run strictly inside the visitor\'s browser CSS engine and cannot access databases',
        'They execute on a web server to process requests, handle user authentication, and interact with databases (e.g., PHP, Python, Ruby, Node.js, ASP.NET)',
        'They are exclusively used to draw logic gates',
        'They require first-generation binary input',
      ],
      answer: 1,
      explanation: 'Server-side scripting languages (PHP, Python, Ruby, JavaScript/Node.js, ASP.NET) run on a web server to handle authentication, database operations, and dynamic pages.',
      source: 'Module 2: Types of Scripting',
    },

    // ==================== MODULE 3 (20 Qs) ====================
    {
      id: 'cos-m3-01',
      moduleId: 'm3',
      type: 'visual',
      question: 'Look at Figure 2 (Class and its components) below. Which element belongs in the top dashed box representing Name, Age, Colour, and Sex?',
      diagram: {
        kind: 'classDiagram',
        className: 'Class',
        stateItems: ['Name', 'Age', 'Colour', 'Sex'],
        behaviourItems: ['Eating', 'Drinking', 'Running'],
        blankSection: 'state',
        caption: 'Figure 2 from COS 201 Course Notes',
      },
      options: [
        'State (Attributes)',
        'Polymorphism',
        'Bytecode',
        'Compiler',
      ],
      answer: 0,
      explanation: 'In Figure 2, a Class has two parts: State (Attributes such as Name, Age, Colour, Sex) and Behaviour (Methods such as Eating, Drinking, Running).',
      source: 'Module 3: Figure 2',
    },
    {
      id: 'cos-m3-02',
      moduleId: 'm3',
      type: 'visual',
      question: 'In the BankAccount class diagram below, deposit(), withdraw(), and checkBalance() belong under which OOP component?',
      diagram: {
        kind: 'classDiagram',
        className: 'BankAccount',
        stateItems: ['accountNumber', 'accountName', 'balance'],
        behaviourItems: ['deposit()', 'withdraw()', 'checkBalance()'],
        blankSection: 'behaviour',
      },
      options: [
        'Behaviour (Methods)',
        'State (Attributes)',
        'Inheritance Only',
        'Compiler Mnemonics',
      ],
      answer: 0,
      explanation: 'Operations/actions like deposit(), withdraw(), and checkBalance() define the Behaviour (Methods) of an entity.',
      source: 'Module 3: Real-World Modelling',
    },
    {
      id: 'cos-m3-03',
      moduleId: 'm3',
      type: 'distinction',
      question: 'How are a "Class" and an "Object" related in OOP?',
      options: [
        'A Class is an instance of an Object',
        'A Class is a blueprint/template defining attributes and methods, while an Object is an individual instance created from that class',
        'A Class stores integers only, while an Object stores booleans only',
        'A Class and an Object are identical names for procedural functions',
      ],
      answer: 1,
      explanation: 'A class serves as the template/blueprint; an object is a concrete instance created from that class with its own attribute values.',
      source: 'Module 3: OOP Concepts',
    },
    {
      id: 'cos-m3-04',
      moduleId: 'm3',
      type: 'concept',
      question: 'Combining data (attributes) and methods into a single unit while restricting direct access using private, protected, or public modifiers is called:',
      options: [
        'Polymorphism',
        'Encapsulation',
        'Recursion',
        'Compilation',
      ],
      answer: 1,
      explanation: 'Encapsulation bundles data and methods inside a class and controls access to internal data (supporting data security).',
      source: 'Module 3: OOP Concepts',
    },
    {
      id: 'cos-m3-05',
      moduleId: 'm3',
      type: 'concept',
      question: 'Withdrawing cash from an ATM without needing to know its internal banking protocols illustrates which OOP principle?',
      options: [
        'Abstraction',
        'Backtracking',
        'Inheritance Complexity',
        'Postfix Decrement',
      ],
      answer: 0,
      explanation: 'Abstraction represents essential features while hiding unnecessary internal implementation details—like using an ATM.',
      source: 'Module 3: OOP Modelling',
    },
    {
      id: 'cos-m3-06',
      moduleId: 'm3',
      type: 'concept',
      question: 'A PostgraduateStudent class automatically acquiring common attributes and methods from a Student class is an example of:',
      options: [
        'Inheritance',
        'Immutability',
        'Short-Circuiting',
        'Interpretation',
      ],
      answer: 0,
      explanation: 'Inheritance allows one class to acquire properties and methods from another class, promoting code reuse.',
      source: 'Module 3: OOP Modelling',
    },
    {
      id: 'cos-m3-07',
      moduleId: 'm3',
      type: 'concept',
      question: 'Which OOP concept enables different objects to respond differently to the same method call or interface?',
      options: [
        'Polymorphism',
        'Procedural Top-Down Design',
        'Lexical Case-Sensitivity',
        'Global Variable Sharing',
      ],
      answer: 0,
      explanation: 'Polymorphism allows a single method or interface to exhibit different behaviours depending on the object or context.',
      source: 'Module 3: OOP Concepts',
    },
    {
      id: 'cos-m3-08',
      moduleId: 'm3',
      type: 'concept',
      question: 'Which programming language—developed in the 1960s by Ole-Johan Dahl and Kristen Nygaard—is widely regarded as the first OOP language?',
      options: [
        'Simula 67',
        'Smalltalk',
        'C++',
        'Java',
      ],
      answer: 0,
      explanation: 'Simula 67 (1960s, Norwegian Computing Center) introduced classes, objects, inheritance, and subclasses and is regarded as the first OOP language.',
      source: 'Module 3: Evolution of OOP',
    },
    {
      id: 'cos-m3-09',
      moduleId: 'm3',
      type: 'concept',
      question: 'Which 1970s Xerox PARC language (Alan Kay, Dan Ingalls, Adele Goldberg) emphasized "everything is an object", message passing, and influenced modern GUIs?',
      options: [
        'FORTRAN',
        'Smalltalk',
        'COBOL',
        'Prolog',
      ],
      answer: 1,
      explanation: 'Smalltalk (1970s, Xerox PARC) popularized OOP, message passing, the "everything is an object" idea, and modern GUI design.',
      source: 'Module 3: Evolution of OOP',
    },
    {
      id: 'cos-m3-10',
      moduleId: 'm3',
      type: 'concept',
      question: 'Who developed C++ in the 1980s at Bell Laboratories, initially calling it "C with Classes"?',
      options: [
        'James Gosling',
        'Bjarne Stroustrup',
        'Alain Colmerauer',
        'Robert Kowalski',
      ],
      answer: 1,
      explanation: 'Bjarne Stroustrup developed C++ in the 1980s at Bell Laboratories as an extension of C originally called C with Classes.',
      source: 'Module 3: Evolution of OOP',
    },
    {
      id: 'cos-m3-11',
      moduleId: 'm3',
      type: 'concept',
      question: 'When comparing 2000s-present OOP languages in Module 3, Kotlin was introduced in 2011 combining OOP features with which other paradigm?',
      options: [
        'Assembly mnemonics',
        'Functional programming features',
        'First-generation binary code',
        'Hardware gate schematics',
      ],
      answer: 1,
      explanation: 'Module 3 notes that Kotlin (introduced in 2011) combines object-oriented and functional programming features.',
      source: 'Module 3: Evolution of OOP',
    },
    {
      id: 'cos-m3-12',
      moduleId: 'm3',
      type: 'visual',
      question: 'Trace the Student / SchoolSystem Java code from the course notes. What does line 13 (student1.displayDetails();) print first?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'OOP Computational Model',
        highlightLine: 13,
        code: 'class Student {\n  String name, regNo, department;\n  Student(String name, String regNo, String department) {\n    this.name = name; this.regNo = regNo; this.department = department;\n  }\n  void displayDetails() {\n    System.out.println("Student Name: " + name);\n  }\n}\npublic class SchoolSystem {\n  public static void main(String[] args) {\n    Student student1 = new Student("John", "CSC001", "Computer Science");\n    student1.displayDetails();\n  }\n}',
      },
      options: [
        'Student Name: John',
        'Student Name: CSC001',
        'Student Name: Mary',
        'Compilation error because Student needs a return type on its constructor',
      ],
      answer: 0,
      explanation: 'student1 was constructed with name="John", so calling student1.displayDetails() prints "Student Name: John".',
      source: 'Module 3: Computational Model',
    },
    {
      id: 'cos-m3-13',
      moduleId: 'm3',
      type: 'distinction',
      question: 'According to the Module 3 comparison table, Procedural Programming follows a ____ approach, whereas OOP generally follows a ____ approach.',
      options: [
        'bottom-up ; top-down',
        'top-down ; bottom-up',
        'recursive ; assembly',
        'runtime ; syntax',
      ],
      answer: 1,
      explanation: 'In the Module 3 comparison table, Procedural Programming generally follows a top-down approach, while OOP follows a bottom-up approach.',
      source: 'Module 3: Procedural vs OOP',
    },
    {
      id: 'cos-m3-14',
      moduleId: 'm3',
      type: 'distinction',
      question: 'How does Maintenance differ between Procedural Programming and OOP?',
      options: [
        'In Procedural code, changes in shared data/procedures can ripple across several parts of the program; in OOP, changes are often confined to particular classes or components',
        'Procedural programs never need maintenance; OOP requires rewriting every file on every change',
        'OOP stores all variables globally so every class modifies them together',
        'Both approaches isolate data identically via private access modifiers',
      ],
      answer: 0,
      explanation: 'Because OOP encapsulates data and methods inside independent classes, updates are usually localized rather than affecting the entire program.',
      source: 'Module 3: Procedural vs OOP',
    },
    {
      id: 'cos-m3-15',
      moduleId: 'm3',
      type: 'concept',
      question: 'Which list correctly identifies four major Limitations of OOP discussed in Module 3?',
      options: [
        'Memory overhead, execution overhead, steeper learning curve, and unsuitability for small straightforward calculation scripts',
        'Lack of modularity, inability to protect data, absence of reusability, and machine dependence',
        'Cannot compile on Windows, only supports 1GL, no functions allowed, and zero IDEs exist',
        'Forces all code into Prolog rules and HTML tags',
      ],
      answer: 0,
      explanation: 'Module 3 lists 8 OOP limitations: complexity, increased development time, memory overhead, execution overhead, unsuitable for small simple problems, inheritance complexity, difficult system design, and learning curve.',
      source: 'Module 3: Limitations of OOP',
    },
    {
      id: 'cos-m3-16',
      moduleId: 'm3',
      type: 'concept',
      question: 'In real-world modelling using Java OOP, what are the three major identification steps a programmer performs?',
      options: [
        'Identification of entities, attributes, and behaviours',
        'Identification of opcodes, registers, and ports',
        'Identification of compilers, linkers, and IDEs',
        'Identification of whitespace, comments, and semicolons',
      ],
      answer: 0,
      explanation: 'Real-world modelling involves: (1) Identification of entities (classes/objects), (2) Identification of attributes (properties), and (3) Identification of behaviours (methods).',
      source: 'Module 3: Real-World Modelling',
    },
    {
      id: 'cos-m3-17',
      moduleId: 'm3',
      type: 'concept',
      question: 'In the Hospital Management System example from Module 3, which triplet correctly matches Entities, Attributes, and Behaviours?',
      options: [
        'Entities: Patient, Doctor, Appointment | Attributes: Patient ID, name, age, diagnosis | Behaviours: bookAppointment(), updateRecord(), viewDiagnosis()',
        'Entities: deposit(), withdraw() | Attributes: Vehicle | Behaviours: ISBN, author',
        'Entities: Main, Void | Attributes: Semicolon | Behaviours: javac',
        'Entities: Prolog | Attributes: Fact | Behaviours: Binary',
      ],
      answer: 0,
      explanation: 'Module 3 models a Hospital Management System with entities Patient/Doctor/Appointment, attributes Patient ID/name/age/diagnosis, and behaviours bookAppointment(), updateRecord(), viewDiagnosis().',
      source: 'Module 3: Real-World Examples',
    },
    {
      id: 'cos-m3-18',
      moduleId: 'm3',
      type: 'concept',
      question: 'Why does OOP improve collaboration on large software projects?',
      options: [
        'Large projects can be divided into separate classes and components so multiple programmers can work independently on different parts',
        'All team members must edit the same single global procedure simultaneously',
        'OOP eliminates the need for compilers or version control',
        'OOP automatically writes requirements without system design',
      ],
      answer: 0,
      explanation: 'Improved Collaboration is Advantage #8 of OOP: modular class boundaries allow teams to divide work across independent components.',
      source: 'Module 3: Advantages of OOP',
    },
    {
      id: 'cos-m3-19',
      moduleId: 'm3',
      type: 'concept',
      question: 'For which kind of task is Procedural Programming often MORE suitable than OOP according to Module 3?',
      options: [
        'Small programs involving simple calculations or straightforward data processing',
        'Large distributed banking portals with thousands of interacting entities',
        'Enterprise resource planning suites with strict encapsulation boundaries',
        'Multi-team GUI desktop platforms',
      ],
      answer: 0,
      explanation: 'Module 3 compares suitable applications and notes that OOP adds unnecessary complexity/overhead for small, straightforward computational tasks where procedural or functional approaches fit better.',
      source: 'Module 3: Procedural vs OOP',
    },
    {
      id: 'cos-m3-20',
      moduleId: 'm3',
      type: 'concept',
      question: 'Which danger is described as "Inheritance Complexity" in the limitations of OOP?',
      options: [
        'Excessive or poorly designed inheritance hierarchies make software hard to understand and maintain because parent changes can affect child classes',
        'Variables cannot store decimal numbers inside a subclass',
        'Inherited methods run strictly one statement per hour',
        'Private variables become visible to HTML browsers automatically',
      ],
      answer: 0,
      explanation: 'Poorly designed deep inheritance trees tightly couple child classes to parent classes, making changes fragile and harder to maintain.',
      source: 'Module 3: Limitations of OOP',
    },

    // ==================== MODULE 4 (20 Qs) ====================
    {
      id: 'cos-m4-01',
      moduleId: 'm4',
      type: 'visual',
      question: 'Examine Java\'s WORA (Write Once, Run Anywhere) pipeline below. Which intermediate stage belongs in the blank dashed box?',
      diagram: {
        kind: 'javaPipeline',
        blankStep: 'bytecode',
        caption: 'Java Compilation & Execution Process',
      },
      options: [
        'Bytecode (Student.class)',
        'Assembly Mnemonics (.asm)',
        'Prolog Knowledge Base',
        'SQL Table Dump',
      ],
      answer: 0,
      explanation: 'javac compiles .java source code into platform-independent bytecode stored in a .class file, which any compatible JVM can execute.',
      source: 'Module 4: Execution Process',
    },
    {
      id: 'cos-m4-02',
      moduleId: 'm4',
      type: 'visual',
      question: 'In the Java execution pipeline below, which tool performs Stage 2 (translating .java source code into .class bytecode)?',
      diagram: {
        kind: 'javaPipeline',
        blankStep: 'compiler',
      },
      options: [
        'javac (Java Compiler)',
        'JVM Hardware Assembler',
        'JDK Documentation Viewer only',
        'Prolog Inference Engine',
      ],
      answer: 0,
      explanation: 'To compile a Java file, programmers run javac javafilename.java, producing javafilename.class bytecode.',
      source: 'Module 4: Compiling Java',
    },
    {
      id: 'cos-m4-03',
      moduleId: 'm4',
      type: 'concept',
      question: 'Java began in 1991 at Sun Microsystems under the Green Project led by James Gosling. What was the language originally named before becoming Java in 1995?',
      options: [
        'Oak',
        'Simula',
        'Scala',
        'Pine',
      ],
      answer: 0,
      explanation: 'It was originally named Oak (after an oak tree outside Gosling\'s office), then renamed Java in 1995 because Oak was already trademarked.',
      source: 'Module 4: History of Java',
    },
    {
      id: 'cos-m4-04',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which company completed the acquisition of Sun Microsystems in 2010 and became responsible for Java\'s continued development?',
      options: [
        'Oracle Corporation',
        'Microsoft Corporation',
        'IBM Research',
        'Xerox PARC',
      ],
      answer: 0,
      explanation: 'Oracle Corporation completed its acquisition of Sun Microsystems in 2010.',
      source: 'Module 4: History of Java',
    },
    {
      id: 'cos-m4-05',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which Java release (2014) introduced lambda expressions, streams, and functional programming features, and which release (2018) became a Long-Term Support (LTS) release listed in the notes?',
      options: [
        'Java 8 (2014) introduced lambdas/streams; Java 11 (2018) became an LTS release',
        'Java 2 (1998) introduced lambdas; Java 9 (2017) introduced Swing',
        'Java 1.0 (1996) introduced virtual threads; Java 8 introduced Oak',
        'Java 25 introduced Swing; Java 17 introduced applets',
      ],
      answer: 0,
      explanation: 'Module 4 lists Java 8 (2014) for lambdas/streams, Java 9 (2017) for Module System, and LTS releases Java 11 (2018), Java 17 (2021), Java 21 (2023), and Java 25 (2025).',
      source: 'Module 4: Java Versions',
    },
    {
      id: 'cos-m4-06',
      moduleId: 'm4',
      type: 'distinction',
      question: 'Which option correctly distinguishes JDK, JRE, and JVM?',
      options: [
        'JDK = dev tools + compiler (javac); JRE = runtime libraries + JVM to run apps; JVM = executes Java bytecode for platform independence',
        'JVM compiles .java files; JDK executes .class files without libraries; JRE is only an IDE editor',
        'JDK and JVM are only for mobile devices; JRE is only for enterprise web servers',
        'All three are identical synonyms for the Eclipse IDE',
      ],
      answer: 0,
      explanation: 'JDK (Development Kit) includes developer tools like javac; JRE provides runtime environment/libraries; JVM actually loads, verifies, and executes bytecode.',
      source: 'Module 4: Java Environment',
    },
    {
      id: 'cos-m4-07',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which Java Edition is specifically designed for embedded and resource-constrained devices?',
      options: [
        'Java SE (Java Standard Edition)',
        'Java EE / Jakarta EE (Enterprise Edition)',
        'Java ME (Java Micro Edition)',
        'Java WORA Edition',
      ],
      answer: 2,
      explanation: 'Java ME (Micro Edition) targets embedded/resource-constrained devices, Java SE targets desktop/general-purpose apps, and Java EE targets enterprise/large web apps.',
      source: 'Module 4: Java Editions',
    },
    {
      id: 'cos-m4-08',
      moduleId: 'm4',
      type: 'concept',
      question: 'How does Java achieve high performance despite using platform-independent bytecode?',
      options: [
        'Through Just-In-Time (JIT) compilation and runtime optimizations',
        'By forcing programmers to manage pointers and memory manually like C',
        'By deleting all class declarations during loading',
        'By interpreting one ASCII character per clock cycle',
      ],
      answer: 0,
      explanation: 'Feature #8 of Java notes that Java uses Just-In-Time (JIT) compilation and runtime optimizations to boost execution speed.',
      source: 'Module 4: Features of Java',
    },
    {
      id: 'cos-m4-09',
      moduleId: 'm4',
      type: 'concept',
      question: 'In a Java source file, where MUST a package declaration appear if used?',
      options: [
        'After the main() method closing brace',
        'Before import statements and class declarations',
        'Inside the System.out.println() statement',
        'Only inside a multi-line comment /* ... */',
      ],
      answer: 1,
      explanation: 'A package declaration, when used, must appear at the top before import statements and class declarations.',
      source: 'Module 4: Program Structure',
    },
    {
      id: 'cos-m4-10',
      moduleId: 'm4',
      type: 'concept',
      question: 'If a Java class is declared as public class Welcome { ... }, what MUST its source file be named?',
      options: [
        'main.java',
        'Welcome.java',
        'welcome.class',
        'Program1.java',
      ],
      answer: 1,
      explanation: 'When a Java class is declared public, the source filename must match the exact class name (case-sensitive) with .java: Welcome.java.',
      source: 'Module 4: Class Declaration',
    },
    {
      id: 'cos-m4-11',
      moduleId: 'm4',
      type: 'concept',
      question: 'In public static void main(String[] args), why is the keyword "static" included?',
      options: [
        'To prevent the method from returning any decimal value',
        'To allow the JVM to call main() without creating an object of the class first',
        'To make all local variables constant inside the class',
        'To allow command-line arguments to become single characters',
      ],
      answer: 1,
      explanation: 'static lets main() be invoked directly by the JVM without needing to instantiate an object of the class.',
      source: 'Module 4: The main() Method',
    },
    {
      id: 'cos-m4-12',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which three comment delimiters correspond respectively to Single-line, Multi-line, and Documentation comments in Java?',
      options: [
        '//   |   /* ... */   |   /** ... */',
        '#   |   <!-- ... -->   |   ///',
        '--   |   (* ... *)   |   /** ... */',
        '/*   |   // ... //   |   ** ... **',
      ],
      answer: 0,
      explanation: 'Java uses // for single-line comments, /* ... */ for multi-line comments, and /** ... */ for documentation comments.',
      source: 'Module 4: Comments',
    },
    {
      id: 'cos-m4-13',
      moduleId: 'm4',
      type: 'visual',
      question: 'Look at the Java code below. What category of error occurs because the highlighted statement omits its trailing semicolon (;)?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Identify Error Category',
        highlightLine: 3,
        code: 'public class Demo {\n  public static void main(String[] args) {\n    System.out.println("Hello Java")\n  }\n}',
      },
      options: [
        'Syntax error',
        'Runtime error',
        'Logical error',
        'Short-circuit error',
      ],
      answer: 0,
      explanation: 'Omitting a required semicolon violates Java grammar rules and produces a compile-time Syntax error.',
      source: 'Module 4: Common Errors',
    },
    {
      id: 'cos-m4-14',
      moduleId: 'm4',
      type: 'visual',
      question: 'Examine the Java calculation below. The program compiles and executes without crashing, yet prints the wrong rectangle area. Which error type is this?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Rectangle Area Calculation',
        highlightLine: 3,
        code: 'int length = 10;\nint width = 5;\nint area = length + width;\nSystem.out.println(area);',
      },
      options: [
        'Logical error (used + instead of *)',
        'Syntax error (missing brace)',
        'Runtime error (division by zero)',
        'Identifier keyword error',
      ],
      answer: 0,
      explanation: 'The syntax is valid so it compiles and runs cleanly, but using addition instead of multiplication gives 15 instead of 50—a Logical error.',
      source: 'Module 4: Common Errors',
    },
    {
      id: 'cos-m4-15',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which error occurs ONLY while a Java program is executing, such as int result = 10 / 0;?',
      options: [
        'Syntax error',
        'Runtime error',
        'Naming convention warning',
        'Documentation comment error',
      ],
      answer: 1,
      explanation: 'Dividing an integer by zero (10 / 0) is valid syntax so it compiles, but fails during execution as a Runtime error.',
      source: 'Module 4: Common Errors',
    },
    {
      id: 'cos-m4-16',
      moduleId: 'm4',
      type: 'concept',
      question: 'Because Java is case-sensitive, how does the compiler treat int age = 20; int Age = 25; int aGe = 30; in the same scope?',
      options: [
        'As three distinct identifiers/variables',
        'As duplicate declarations of the single variable age',
        'As a runtime division-by-zero crash',
        'Only uppercase AGE is allowed in Java',
      ],
      answer: 0,
      explanation: 'Java distinguishes uppercase and lowercase letters, so age, Age, and aGe are three completely separate variables.',
      source: 'Module 4: Basic Syntax Rules',
    },
    {
      id: 'cos-m4-17',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which identifier set follows standard Java Naming Conventions for Class, Variable/Method, and Constant respectively?',
      options: [
        'BankAccount | accountBalance | INTEREST_RATE',
        'bank_account | AccountBalance | interestRate',
        'BANK_ACCOUNT | calculate_total() | pi',
        'bankaccount | ACCOUNT_BALANCE | maxSize',
      ],
      answer: 0,
      explanation: 'Java conventions use PascalCase for Classes (BankAccount), camelCase for Variables & Methods (accountBalance), and UPPER_SNAKE_CASE for Constants (INTEREST_RATE).',
      source: 'Module 4: Naming Conventions',
    },
    {
      id: 'cos-m4-18',
      moduleId: 'm4',
      type: 'concept',
      question: 'According to the Module 4 Identifier Validity table, why is a single underscore (_) INVALID as an identifier in modern Java, even though _total is valid?',
      options: [
        'Because underscores are banned everywhere in Java',
        'Because a single underscore (_) by itself is reserved in modern Java',
        'Because identifiers can never start with an underscore',
        'Because _ is the modulus operator',
      ],
      answer: 1,
      explanation: 'An identifier may start with _ followed by other characters (_total is valid), but a standalone single underscore (_) is reserved in modern Java.',
      source: 'Module 4: Identifier Rules',
    },
    {
      id: 'cos-m4-19',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which group of candidate Java identifiers are ALL VALID?',
      options: [
        '_total, $salary, student1, total_score',
        '1student, $salary, studentName, total_score',
        'class, _total, student1, total_score',
        '_, student name, student1, _total',
      ],
      answer: 0,
      explanation: '_total, $salary, student1, and total_score are all valid. 1student begins with a digit, class is a keyword, student name has a space, and _ is reserved.',
      source: 'Module 4: Identifier Rules',
    },
    {
      id: 'cos-m4-20',
      moduleId: 'm4',
      type: 'concept',
      question: 'In Java syntax, how must String values and char values be quoted?',
      options: [
        'Strings use double quotes ("John"); Characters use single quotes (\'A\')',
        'Strings use single quotes (\'John\'); Characters use double quotes ("A")',
        'Both Strings and Characters use single quotes only',
        'Neither Strings nor Characters require quotation marks',
      ],
      answer: 0,
      explanation: 'String literals must be enclosed in double quotes ("John"), while single characters use char with single quotes (\'A\').',
      source: 'Module 4: Basic Syntax Rules',
    },

    // ==================== MODULE 5 (20 Qs) ====================
    {
      id: 'cos-m5-01',
      moduleId: 'm5',
      type: 'concept',
      question: 'How many primitive data types exist in Java, and into how many categories are they grouped in Module 5?',
      options: [
        'Eight primitive data types grouped into four categories (Integer, Floating-Point, Character, Boolean)',
        'Five primitive data types grouped into two categories',
        'Twelve primitive data types grouped into six categories',
        'Four primitive data types including String and Array',
      ],
      answer: 0,
      explanation: 'Java has 8 primitive data types (byte, short, int, long, float, double, char, boolean) grouped into 4 categories.',
      source: 'Module 5: Primitive Data Types',
    },
    {
      id: 'cos-m5-02',
      moduleId: 'm5',
      type: 'concept',
      question: 'What are the exact memory sizes of byte, short, int, and long in Java?',
      options: [
        'byte: 8 bits, short: 16 bits, int: 32 bits, long: 64 bits',
        'byte: 4 bits, short: 8 bits, int: 16 bits, long: 32 bits',
        'byte: 16 bits, short: 32 bits, int: 64 bits, long: 128 bits',
        'All four occupy 32 bits on modern JVMs',
      ],
      answer: 0,
      explanation: 'The four Java integer types occupy: byte = 8 bits, short = 16 bits, int = 32 bits, and long = 64 bits.',
      source: 'Module 5: Integer Types',
    },
    {
      id: 'cos-m5-03',
      moduleId: 'm5',
      type: 'concept',
      question: 'Which statement accurately describes Java\'s char data type?',
      options: [
        'It occupies 8 bits and stores whole integers up to 255',
        'It occupies 16 bits (2 bytes) using UTF-16 code unit representation for a single character',
        'It occupies 64 bits and stores whole paragraphs of text',
        'It is a non-primitive reference type identical to String',
      ],
      answer: 1,
      explanation: 'char is a 16-bit (2-byte) primitive type using UTF-16 to store a single character in single quotes.',
      source: 'Module 5: Character Data Type',
    },
    {
      id: 'cos-m5-04',
      moduleId: 'm5',
      type: 'distinction',
      question: 'Which pair correctly separates Primitive types from Non-Primitive (Reference) types in Java?',
      options: [
        'Primitive: int, double, char, boolean   |   Non-Primitive: String, Array, Class, Interface, Enum',
        'Primitive: String, int, double   |   Non-Primitive: byte, short, long',
        'Primitive: Class, Interface, Array   |   Non-Primitive: float, boolean, char',
        'Both String and Array are primitive integer types',
      ],
      answer: 0,
      explanation: 'Primitive variables store simple values directly; Non-primitive/reference types (String, Array, Class, Interface, Enum) hold references to objects.',
      source: 'Module 5: Reference Data Types',
    },
    {
      id: 'cos-m5-05',
      moduleId: 'm5',
      type: 'concept',
      question: 'Which suffix is required when assigning floating-point literal 25.5 to a float variable or a very large whole number to a long variable?',
      options: [
        'float price = 25.5f;   and   long population = 8000000000L;',
        'float price = 25.5L;   and   long population = 8000000000f;',
        'Both require double quotes around the digits',
        'Neither float nor long permits suffixes in Java',
      ],
      answer: 0,
      explanation: 'As shown in the Module 5 tables, float literals use f (25.5f) and large long literals use L (8000000000L).',
      source: 'Module 5: Primitive Literals',
    },
    {
      id: 'cos-m5-06',
      moduleId: 'm5',
      type: 'distinction',
      question: 'How does an Instance Variable differ from a Static (Class) Variable in Java?',
      options: [
        'Each object created from a class has its own copy of an instance variable; all objects share one single static variable belonging to the class',
        'Instance variables live inside methods only; static variables cannot be accessed anywhere',
        'Static variables are erased immediately when a constructor finishes',
        'Instance variables cannot be initialized when creating an object',
      ],
      answer: 0,
      explanation: 'Each object gets a separate copy of instance variables, whereas static variables belong to the class and are shared by every object of that class.',
      source: 'Module 5: Variable Types',
    },
    {
      id: 'cos-m5-07',
      moduleId: 'm5',
      type: 'distinction',
      question: 'In Java, what is the difference between variable "Scope" and variable "Lifetime"?',
      options: [
        'Scope is where in the program a variable can be accessed; Lifetime is how long the variable exists in memory during execution',
        'Scope is memory size in bits; Lifetime is whether the variable is float or int',
        'Scope applies only to local variables; Lifetime applies only to constants',
        'Both words describe package import order',
      ],
      answer: 0,
      explanation: 'Scope defines visibility/accessibility in code; Lifetime defines how long the variable exists in memory during program execution.',
      source: 'Module 5: Scope & Lifetime',
    },
    {
      id: 'cos-m5-08',
      moduleId: 'm5',
      type: 'concept',
      question: 'What is the Lifetime of a Local Variable versus an Instance Variable?',
      options: [
        'A local variable exists only while its method/block executes; an instance variable exists from object creation (new) until eligible for garbage collection',
        'A local variable lives until the JVM shuts down; an instance variable ends after one arithmetic line',
        'Both local and instance variables remain alive forever after compilation',
        'Local variables are garbage-collected before their method even starts',
      ],
      answer: 0,
      explanation: 'Local variable lifetime ends when execution leaves its method/block; instance variable lifetime is tied to the object until garbage collection.',
      source: 'Module 5: Variable Lifetime',
    },
    {
      id: 'cos-m5-09',
      moduleId: 'm5',
      type: 'concept',
      question: 'In static final double PI = 3.142;, what do the two modifiers accomplish together?',
      options: [
        'static makes PI belong to the class; final prevents its value from being reassigned',
        'static converts double to int; final deletes PI after one method call',
        'static marks PI as private; final creates a copy per instance',
        'Both modifiers make PI mutable at runtime',
      ],
      answer: 0,
      explanation: 'static ties the constant to the class itself rather than individual instances, and final forbids reassigning its value.',
      source: 'Module 5: Constants in Java',
    },
    {
      id: 'cos-m5-10',
      moduleId: 'm5',
      type: 'concept',
      question: 'In the Java expression int remainder = 10 % 3;, what value is assigned to remainder and what does % mean?',
      options: [
        '1 (modulus returns the remainder after division)',
        '3 (integer quotient)',
        '30 (multiplication)',
        '0.33 (floating-point percentage)',
      ],
      answer: 0,
      explanation: 'The modulus operator % computes the remainder of division: 10 divided by 3 gives quotient 3 with remainder 1.',
      source: 'Module 5: Arithmetic Operators',
    },
    {
      id: 'cos-m5-11',
      moduleId: 'm5',
      type: 'visual',
      question: 'Trace the prefix increment snippet below. What are the final values of x and y?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Prefix Increment Trace',
        highlightLine: 2,
        code: 'int x = 5;\nint y = ++x;\nSystem.out.println(x + " " + y);',
      },
      options: [
        'x = 6, y = 6',
        'x = 6, y = 5',
        'x = 5, y = 6',
        'x = 5, y = 5',
      ],
      answer: 0,
      explanation: 'With prefix ++x, x is incremented from 5 to 6 FIRST, and then 6 is assigned to y (so both x = 6 and y = 6).',
      source: 'Module 5: Prefix Increment',
    },
    {
      id: 'cos-m5-12',
      moduleId: 'm5',
      type: 'visual',
      question: 'Now compare the postfix increment snippet below. What are the final values of y and x?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Postfix Increment Trace',
        highlightLine: 2,
        code: 'int x = 5;\nint y = x++;\nSystem.out.println(y + " " + x);',
      },
      options: [
        'y = 5, x = 6',
        'y = 6, x = 6',
        'y = 6, x = 5',
        'y = 4, x = 5',
      ],
      answer: 0,
      explanation: 'With postfix x++, the original value of x (5) is assigned to y BEFORE x increases to 6 (so y = 5 and x = 6).',
      source: 'Module 5: Postfix Increment',
    },
    {
      id: 'cos-m5-13',
      moduleId: 'm5',
      type: 'visual',
      question: 'Evaluate the compound assignment sequence below. What is the final value of x?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Compound Assignment Trace',
        code: 'int x = 10;\nx += 5;\nx -= 2;\nx *= 3;\nx /= 2;',
      },
      options: [
        '19',
        '20',
        '13',
        '39',
      ],
      answer: 0,
      explanation: 'Step by step: x=10 → x+=5 (15) → x-=2 (13) → x*=3 (39) → x/=2 integer division (39 / 2 = 19).',
      source: 'Module 5: Compound Assignment',
    },
    {
      id: 'cos-m5-14',
      moduleId: 'm5',
      type: 'visual',
      question: 'Trace the ternary conditional expression below. What value is assigned to status?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Ternary Operator Trace',
        code: 'int age = 20;\nString status = age >= 18 ? "Adult" : "Minor";',
      },
      options: [
        '"Adult"',
        '"Minor"',
        'true',
        '20',
      ],
      answer: 0,
      explanation: 'Because age >= 18 (20 >= 18) is true, the ternary operator selects expression1: "Adult".',
      source: 'Module 5: Ternary Operator',
    },
    {
      id: 'cos-m5-15',
      moduleId: 'm5',
      type: 'concept',
      question: 'Applying Java\'s operator precedence rules, what is the value of int result = 10 + 5 * 2;?',
      options: [
        '20',
        '30',
        '25',
        '17',
      ],
      answer: 0,
      explanation: 'Multiplication (*) has higher precedence than addition (+), so Java computes 10 + (5 * 2) = 20.',
      source: 'Module 5: Operator Precedence',
    },
    {
      id: 'cos-m5-16',
      moduleId: 'm5',
      type: 'concept',
      question: 'In Java\'s simplified operator precedence table, which operator order goes correctly from HIGHEST precedence to LOWEST precedence?',
      options: [
        '()  >  ++, --, !  >  *, /, %  >  +, -  >  Relational  >  Equality  >  &&  >  ||  >  ?:  >  Assignment',
        'Assignment  >  ||  >  &&  >  +, -  >  *, /, %  >  ()',
        '+, -  >  ()  >  &&  >  *, /, %  >  Unary',
        'Equality  >  ()  >  *, /, %  >  ++',
      ],
      answer: 0,
      explanation: 'Parentheses () sit highest, followed by unary operators, multiplicative (*, /, %), additive (+, -), relational, equality, &&, ||, ternary ?:, and assignment (=, +=, ...) lowest.',
      source: 'Module 5: Precedence Table',
    },
    {
      id: 'cos-m5-17',
      moduleId: 'm5',
      type: 'concept',
      question: 'How does Operator Associativity evaluate int result = 20 - 5 - 3; versus a = b = c = 10;?',
      options: [
        'Subtraction is left-associative (20 - 5) - 3 = 12; Assignment is right-associative so all three variables receive 10 from right to left',
        'Subtraction is right-associative (gives 18); Assignment is left-associative',
        'Both subtraction and assignment are evaluated strictly right-to-left',
        'Both operators are unordered and chosen randomly by the JVM',
      ],
      answer: 0,
      explanation: 'Same-precedence arithmetic subtraction evaluates left-to-right (giving 12), whereas chained assignment evaluates right-to-left.',
      source: 'Module 5: Associativity',
    },
    {
      id: 'cos-m5-18',
      moduleId: 'm5',
      type: 'visual',
      question: 'What is stored in result after Explicit Type Conversion (Casting) in the snippet below?',
      diagram: {
        kind: 'codeBlock',
        lang: 'Java',
        title: 'Explicit Type Casting',
        highlightLine: 2,
        code: 'double number = 15.8;\nint result = (int) number;\nSystem.out.println(result);',
      },
      options: [
        '15 (casting from double to int discards the fractional part)',
        '16 (Java rounds up automatically)',
        '15.8 (int retains decimals)',
        'Syntax error because (int) is invalid',
      ],
      answer: 0,
      explanation: 'Explicit casting (int) 15.8 truncates/discards the fractional part .8, yielding 15.',
      source: 'Module 5: Explicit Casting',
    },
    {
      id: 'cos-m5-19',
      moduleId: 'm5',
      type: 'concept',
      question: 'In Implicit Type Conversion (Widening), when Java executes int number = 10; double result = number + 5.5;, what happens?',
      options: [
        'Java automatically widens number from int to double and produces 15.5',
        'Java truncates 5.5 to 5 and stores 15',
        'A runtime exception crashes the program unless (double) is explicitly typed',
        'The addition is rejected at compile time',
      ],
      answer: 0,
      explanation: 'Widening automatically converts a smaller compatible numeric type (int) into a larger type (double), giving 15.5.',
      source: 'Module 5: Implicit Widening',
    },
    {
      id: 'cos-m5-20',
      moduleId: 'm5',
      type: 'concept',
      question: 'How does Short-Circuit Evaluation work for && and || in Java?',
      options: [
        'For &&, if the first condition is false the second is not evaluated; for ||, if the first condition is true the second is not evaluated',
        'For &&, Java always evaluates both sides; for ||, Java skips the first side',
        'Both conditions are skipped whenever either side uses an integer',
        'Short-circuiting only runs inside SQL queries',
      ],
      answer: 0,
      explanation: 'If the left operand of && is false, the whole AND must be false (skip right); if the left operand of || is true, the whole OR must be true (skip right).',
      source: 'Module 5: Short-Circuit Evaluation',
    },
  ],
  accent: '#0f766e',
  categoryLabel: 'Computer Science • Programming I',
  subcategory: '5 Modules • 100 Verified Qs',
  summary:
    'Computer Programming I (Modules 1–5) — Language generations & translators, programming paradigms (functional, logic/Prolog, scripting), OOP principles & Java fundamentals.',
};

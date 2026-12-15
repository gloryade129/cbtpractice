export const THEORY_BANK = {
  cos201: [
    {
      id: 'cos-t1',
      moduleId: 'm1',
      marks: 15,
      question:
        'Differentiate clearly between a Compiler, an Interpreter, and an Assembler, and state four qualities of a good programming language.',
      modelAnswer:
        'A Compiler translates the entire high-level source program into machine code before execution (faster runtime, reports syntax errors together, e.g., C, C++, Java compiler). An Interpreter translates and executes high-level code line by line at runtime (easier debugging, slower execution, no separate binary, e.g., Python). An Assembler converts symbolic low-level assembly mnemonics (2GL, e.g., MOV, ADD) into binary machine code (1GL).\n\nQualities of a good programming language include: Readability (clear syntax), Reliability/Robustness (handles errors safely), Portability (runs across different hardware/OS), and Maintainability/Efficiency.',
      keyPoints: [
        'Compiler translates whole high-level program before execution',
        'Interpreter executes high-level code line by line at runtime',
        'Assembler translates assembly mnemonics (2GL) to machine code (1GL)',
        'Stated 4 distinct good language qualities (e.g., readability, portability, efficiency, reliability)',
      ],
      examTip: 'Always mention 2GL mnemonics for Assemblers and contrast execution speed vs. debugging for Compilers vs. Interpreters.',
    },
    {
      id: 'cos-t2',
      moduleId: 'm2',
      marks: 15,
      question:
        'Contrast Imperative and Declarative programming paradigms, giving two concrete sub-paradigms and examples for each.',
      modelAnswer:
        'The Imperative paradigm focuses on HOW a task is performed using explicit step-by-step instructions that mutate program state (assignments, loops, conditionals). Examples include Procedural programming (C, Pascal) and Object-Oriented programming (Java, C++).\n\nThe Declarative paradigm focuses on WHAT result is desired without spelling out mutable control flow. Examples include Functional programming (Haskell, Python lambda/map/reduce using pure functions and recursion) and Logic programming (Prolog using facts, rules, queries, and inference/backtracking).',
      keyPoints: [
        'Imperative focuses on HOW (explicit step-by-step state mutation)',
        'Declarative focuses on WHAT outcome is desired',
        'Named two imperative sub-paradigms/examples (Procedural / OOP)',
        'Named two declarative sub-paradigms/examples (Functional / Logic / Prolog)',
      ],
      examTip: 'Use the exact textbook pairing: Imperative = HOW; Declarative = WHAT.',
    },
    {
      id: 'cos-t3',
      moduleId: 'm3',
      marks: 15,
      question:
        'Define a Class and an Object in Object-Oriented Programming, and explain the four main OOP pillars (Encapsulation, Abstraction, Inheritance, Polymorphism).',
      modelAnswer:
        'A Class is a blueprint or template defining attributes (state) and methods (behaviour), whereas an Object is a concrete runtime instance created from a Class.\n\n1. Encapsulation: Bundling data and methods inside one unit while restricting direct access (e.g., private fields + getters/setters).\n2. Abstraction: Hiding internal implementation complexity and exposing only essential features.\n3. Inheritance: Allowing a subclass to reuse and extend fields/methods of a superclass.\n4. Polymorphism: Enabling one method interface to take multiple forms depending on the object or parameters (overloading/overriding).',
      keyPoints: [
        'Class = blueprint/template; Object = concrete instance',
        'Encapsulation hides internal data and bundles state with methods',
        'Abstraction exposes essential interface while hiding implementation',
        'Inheritance reuses superclass features; Polymorphism allows many forms',
      ],
      examTip: 'Draw a tiny two-box Class card (State top, Behaviour bottom) if your exam is written on paper.',
    },
    {
      id: 'cos-t4',
      moduleId: 'm4',
      marks: 15,
      question:
        'Explain Java’s "Write Once, Run Anywhere" (WORA) architecture by tracing the roles of the JDK, JRE, JVM, javac, and bytecode (.class).',
      modelAnswer:
        'In Java, source code (.java) is compiled by javac (part of the JDK) into platform-independent bytecode (.class). At runtime, the Java Runtime Environment (JRE) provides standard libraries and the Java Virtual Machine (JVM), which interprets or JIT-compiles that same .class bytecode into native machine instructions for Windows, Linux, or macOS.\n\nHierarchy: JDK = development tools (javac, debugger) + JRE; JRE = JVM + core libraries; JVM = execution engine that isolates bytecode from OS differences (WORA).',
      keyPoints: [
        'Source .java is compiled by javac into platform-independent .class bytecode',
        'JVM executes bytecode on the host OS (enabling WORA)',
        'JRE = JVM + core runtime class libraries',
        'JDK = JRE + developer tools (compiler javac, debugger)',
      ],
      examTip: 'Sketch the nested boxes: JDK ⊃ JRE ⊃ JVM plus `.java -> javac -> .class -> JVM`.',
    },
    {
      id: 'cos-t5',
      moduleId: 'm5',
      marks: 10,
      question:
        'List any five rules for naming valid identifiers in Java, and explain the difference between Local, Instance, and Static variables.',
      modelAnswer:
        'Identifier rules: (1) Can contain letters, digits, _, and $; (2) Cannot start with a digit; (3) Case-sensitive; (4) No spaces or reserved Java keywords; (5) Since Java 9+, a single underscore (_) alone is reserved and invalid.\n\nVariables: Local variables are declared inside methods/blocks and must be initialized before use. Instance variables belong to each object created from a class. Static (class) variables use the `static` keyword and share one single copy across all instances.',
      keyPoints: [
        'At least 4-5 valid identifier rules (no leading digit, no keywords, case-sensitive, single _ reserved)',
        'Local variables live inside methods/blocks and have no default value',
        'Instance variables belong to individual objects',
        'Static variables are shared across all objects of the class',
      ],
      examTip: 'Don’t forget the Java 9 single-underscore `_` trap question — lecturers love testing it.',
    },
  ],
  ift211: [
    {
      id: 'ift-t1',
      moduleId: 'ch1',
      marks: 15,
      question:
        'Convert the decimal number 45.625 to Binary, Octal, and Hexadecimal, showing step-by-step division and fractional multiplication.',
      modelAnswer:
        'Integer part 45:\n45 ÷ 2 = 22 R 1; 22 ÷ 2 = 11 R 0; 11 ÷ 2 = 5 R 1; 5 ÷ 2 = 2 R 1; 2 ÷ 2 = 1 R 0; 1 ÷ 2 = 0 R 1 → 101101₂.\nFractional part 0.625:\n0.625 × 2 = 1.25 (1); 0.25 × 2 = 0.50 (0); 0.50 × 2 = 1.00 (1) → .101₂.\n\nResults:\n• Binary: 101101.101₂\n• Octal (group by 3 bits: 101 101 . 101): 55.5₈\n• Hexadecimal (group by 4 bits: 0010 1101 . 1010): 2D.A₁₆',
      keyPoints: [
        'Integer 45 divided by 2 correctly gives 101101₂',
        'Fraction 0.625 multiplied by 2 correctly gives .101₂',
        'Correct 3-bit grouping for Octal = 55.5₈',
        'Correct 4-bit grouping with zero-padding for Hex = 2D.A₁₆',
      ],
      examTip: 'Always pad fractional hex bits on the right (.101 -> .1010 = .A), not the left!',
    },
    {
      id: 'ift-t2',
      moduleId: 'ch2',
      marks: 15,
      question:
        'State De Morgan’s two laws, write out the truth table for a 2-input NAND gate, and explain why NAND and NOR are called Universal Gates.',
      modelAnswer:
        'De Morgan’s Laws:\n1. (A · B)’ = A’ + B’\n2. (A + B)’ = A’ · B’\n\n2-Input NAND Truth Table (Y = (A·B)’): (0,0)->1, (0,1)->1, (1,0)->1, (1,1)->0.\n\nUniversal Gates: Both NAND and NOR are universal because ANY basic gate (NOT, AND, OR) and therefore any Boolean circuit can be built using only NAND gates or only NOR gates.',
      keyPoints: [
        'Both De Morgan equations stated accurately: (A·B)’ = A’+B’ and (A+B)’ = A’·B’',
        'Complete 4-row NAND truth table (only 1,1 outputs 0)',
        'Universal gate definition: can implement NOT, AND, and OR (any logic function) alone',
      ],
      examTip: 'Remember: Break the bar, change the sign (AND ↔ OR).',
    },
    {
      id: 'ift-t3',
      moduleId: 'ch3',
      marks: 15,
      question:
        'Simplify the 3-variable Boolean expression F(A, B, C) = Σ(0, 2, 4, 5, 6) using a Karnaugh Map (K-Map) and state its minimal SOP form.',
      modelAnswer:
        'Place 1s in minterms m0 (000), m2 (010), m4 (100), m5 (101), m6 (110).\nGroup 1 (quad of 4 corners/column C=0: m0, m2, m4, m6) eliminates A and B, leaving C’.\nGroup 2 (pair m4, m5: 100 and 101) eliminates C, leaving A·B’.\n\nMinimal SOP: F(A, B, C) = C’ + A·B’.',
      keyPoints: [
        'Correctly places 1s at minterms 0, 2, 4, 5, 6 in Gray-code K-Map order (00, 01, 11, 10)',
        'Forms a quad group over m0, m2, m4, m6 yielding C’',
        'Forms a pair over m4, m5 yielding A·B’',
        'Final minimal SOP F = C’ + A·B’',
      ],
      examTip: 'Never forget K-Map column/row Gray ordering is 00, 01, 11, 10 — not binary 10 before 11!',
    },
    {
      id: 'ift-t4',
      moduleId: 'ch4',
      marks: 15,
      question:
        'Design a Full Adder circuit: draw/write its truth table, state Boolean expressions for Sum (S) and Carry-out (Cout), and show how it differs from a Half Adder.',
      modelAnswer:
        'Difference: A Half Adder adds 2 bits (A, B) with no carry input, whereas a Full Adder adds 3 bits (A, B, Cin).\n\nTruth Table (A, B, Cin -> S, Cout): (0,0,0)->0,0; (0,0,1)->1,0; (0,1,0)->1,0; (0,1,1)->0,1; (1,0,0)->1,0; (1,0,1)->0,1; (1,1,0)->0,1; (1,1,1)->1,1.\n\nEquations:\n• S = A ⊕ B ⊕ Cin\n• Cout = A·B + Cin·(A ⊕ B) (or A·B + B·Cin + A·Cin)',
      keyPoints: [
        'Half Adder handles 2 inputs (no Cin); Full Adder handles 3 inputs (A, B, Cin)',
        'Correct 8-row truth table',
        'Sum S = A ⊕ B ⊕ Cin',
        'Carry-out Cout = A·B + Cin·(A ⊕ B)',
      ],
      examTip: 'You can build 1 Full Adder from 2 Half Adders + 1 OR gate.',
    },
    {
      id: 'ift-t5',
      moduleId: 'ch5',
      marks: 15,
      question:
        'Distinguish between Combinational and Sequential logic circuits, explain the role of a Clock in flip-flops, and give the characteristic behavior of a JK Flip-Flop.',
      modelAnswer:
        'Combinational circuits depend solely on present inputs (no memory, e.g., Adders, Multiplexers). Sequential circuits depend on present inputs AND past state/history stored in memory elements (e.g., Flip-Flops, Counters, Registers).\n\nClock Signal: Synchronizes state changes on a rising or falling clock edge, preventing race conditions and glitches.\n\nJK Flip-Flop behavior: J=0,K=0 -> Hold; J=0,K=1 -> Reset (0); J=1,K=0 -> Set (1); J=1,K=1 -> Toggle (Q’ — fixes the invalid SR=1,1 state).',
      keyPoints: [
        'Combinational depends only on present inputs; Sequential uses memory + past state',
        'Examples given for both (Mux/Adder vs Flip-Flop/Counter)',
        'Clock synchronizes state transitions on clock edge',
        'JK all 4 states accurate (especially J=1,K=1 Toggle)',
      ],
      examTip: 'Emphasize that J=1, K=1 solves the forbidden S=1, R=1 state in an SR flip-flop.',
    },
  ],
  mcm201: [
    {
      id: 'mcm-t1',
      moduleId: 'm1',
      marks: 15,
      question:
        'Define Group Communication, identify five defining characteristics of a true group, and distinguish Primary groups from Secondary groups with examples.',
      modelAnswer:
        'Group communication is the exchange of verbal and non-verbal messages among three or more interdependent individuals working toward shared goals.\n\nCharacteristics: (1) Three or more members; (2) Mutual interdependence; (3) Shared goals/purpose; (4) Regular face-to-face or mediated interaction; (5) Collective identity & norms.\n\nPrimary vs Secondary: Primary groups (family, close friends) are intimate, emotional, informal, and long-term. Secondary groups (university class, project committee, workplace team) are task-oriented, formal, larger, and goal-specific.',
      keyPoints: [
        'Group definition includes 3+ interdependent members with shared goal',
        'Lists 4-5 clear characteristics (size, interdependence, shared goal, interaction, norms)',
        'Primary = intimate, emotional, long-term (e.g., family)',
        'Secondary = task-oriented, formal, goal-driven (e.g., committee/class)',
      ],
      examTip: 'Two people alone form a dyad (interpersonal), NOT a small group — groups start at 3+.',
    },
    {
      id: 'mcm-t2',
      moduleId: 'm2',
      marks: 15,
      question:
        'Explain Tuckman’s five stages of group formation and development (Forming, Storming, Norming, Performing, Adjourning).',
      modelAnswer:
        '1. Forming: Initial orientation, politeness, testing boundaries, dependency on the leader.\n2. Storming: Interpersonal friction, competition for status/roles, disagreement over goals.\n3. Norming: Cohesion emerges, shared rules/norms stabilize, trust grows.\n4. Performing: High synergy, clear roles, focused problem-solving and productivity.\n5. Adjourning: Disbanding after task completion, evaluation, and emotional closure.',
      keyPoints: [
        'Correct sequence: Forming -> Storming -> Norming -> Performing -> Adjourning',
        'Forming (orientation/politeness) & Storming (conflict/role tension)',
        'Norming (cohesion & shared rules) & Performing (peak productivity)',
        'Adjourning (disbanding & closure)',
      ],
      examTip: 'Remember Storming is normal and healthy — unresolved Storming stalls a group from reaching Performing.',
    },
    {
      id: 'mcm-t3',
      moduleId: 'm3',
      marks: 15,
      question:
        'Contrast Functional conflict with Dysfunctional conflict in group communication, and outline four effective conflict resolution strategies.',
      modelAnswer:
        'Functional conflict is constructive task disagreement that stimulates better decisions, creativity, and deeper understanding. Dysfunctional conflict turns personal/hostile, breaks cohesion, and blocks group progress.\n\nResolution strategies (Thomas-Kilmann / Collaborative): (1) Collaborating (win-win problem solving); (2) Compromising (mutual give-and-take); (3) Accommodating (yielding to preserve harmony); (4) Avoiding (stepping back for minor/heated issues) — alongside Competing when urgent authority is needed.',
      keyPoints: [
        'Functional = task-focused, improves decisions; Dysfunctional = personal, harms cohesion',
        'Lists at least 4 resolution styles (Collaborating, Compromising, Accommodating, Avoiding, Competing)',
        'Identifies Collaborating as ideal for win-win high-stakes group decisions',
      ],
      examTip: 'Use specific Nigerian campus group-assignment examples to stand out in essays.',
    },
    {
      id: 'mcm-t4',
      moduleId: 'm4',
      marks: 15,
      question:
        'Discuss how Cultural Diversity and High-Context vs. Low-Context communication affect decision-making in small groups.',
      modelAnswer:
        'Cultural diversity brings broader perspectives and creativity, though it can create stereotyping, ethnocentrism, or misinterpretation if unmanaged.\n\nHigh-context cultures (e.g., many Nigerian/African/Asian contexts) rely heavily on shared background, tone, silence, status, and non-verbal cues. Low-context cultures rely on explicit, direct verbal statements and written rules. Understanding both prevents false offense and promotes inclusive participation.',
      keyPoints: [
        'Names benefits (diverse ideas) & barriers (ethnocentrism, stereotyping)',
        'High-context = implicit meaning, non-verbal cues, relationship/status context',
        'Low-context = explicit, direct verbal/written clarity',
      ],
      examTip: 'Always define ethnocentrism briefly when answering diversity questions.',
    },
    {
      id: 'mcm-t5',
      moduleId: 'm5',
      marks: 15,
      question:
        'What is Groupthink? State four symptoms of Groupthink and three practical ways a group leader can prevent it.',
      modelAnswer:
        'Groupthink (Irving Janis) is a faulty decision-making mode where desire for unanimity overrides critical evaluation of alternatives.\n\nSymptoms: Illusion of invulnerability, self-censorship, pressure on dissenters, mindguards, illusion of unanimity.\n\nPrevention: (1) Assign a "Devil’s Advocate" to challenge ideas; (2) Leader stays neutral early and invites outside experts; (3) Break into subgroups or allow anonymous critique.',
      keyPoints: [
        'Accurate definition (unanimity overriding critical evaluation)',
        'Named 3-4 classic symptoms (illusion of unanimity, self-censorship, pressure on dissenters, mindguards)',
        'Named 3 prevention methods (Devil’s Advocate, neutral leader, outside experts/subgroups)',
      ],
      examTip: 'Naming Irving Janis (1972) earns instant bonus credit from Mass Comm markers.',
    },
  ],
};

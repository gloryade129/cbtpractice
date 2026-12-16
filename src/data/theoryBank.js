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
  cyb101: [
    // ==================== GERMAN / EXACT SHORT-ANSWER RECALL (15 Items) ====================
    {
      id: 'cyb-g1',
      moduleId: 'm1',
      style: 'german',
      marks: 3,
      question:
        'German Recall: In the field of Information Security, information is fundamentally defined as an ________ — something of value that should be protected.',
      expectedAnswer: 'Asset',
      acceptedKeywords: ['asset'],
      modelAnswer:
        'Asset. ("In the field of Information Security, information is defined as an asset; it is something that has value and should therefore be protected.")',
      keyPoints: ['Exact keyword: Asset'],
      examTip: 'Also contrast with Data in ICT (a collection of facts processed into information).',
    },
    {
      id: 'cyb-g2',
      moduleId: 'm1',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Name the mathematician and the German wartime cipher machine he successfully decrypted in Module 1.1.',
      expectedAnswer: 'Alan Turing; Enigma Machine',
      acceptedKeywords: ['turing', 'enigma'],
      modelAnswer: 'Alan Turing successfully decrypted the Enigma Machine during the Second World War.',
      keyPoints: ['Alan Turing', 'Enigma Machine (WWII)'],
      examTip: 'WW1 created the Multi-tier Classification System; WW2 formally aligned it.',
    },
    {
      id: 'cyb-g3',
      moduleId: 'm1',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Give the exact CIA Triad failure term used when (a) someone reads private files without authorization, and (b) authorized users cannot reach airline schedules.',
      expectedAnswer: 'Loss of confidentiality; Loss of availability',
      acceptedKeywords: ['confidentiality', 'availability'],
      modelAnswer:
        '(a) Loss of confidentiality.\n(b) Loss of availability.',
      keyPoints: ['(a) Loss of confidentiality', '(b) Loss of availability'],
      examTip: 'Unexpected modification/corruption = Loss of integrity.',
    },
    {
      id: 'cyb-g4',
      moduleId: 'm1',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Name TWO specific compliance standards cited in Unit 1.3 and TWO data security regulations cited in Unit 1.4(6).',
      expectedAnswer: 'HIPAA & PCI-DSS; GDPR & EU Cybersecurity Act',
      acceptedKeywords: ['hipaa', 'pci-dss', 'gdpr'],
      modelAnswer:
        'Unit 1.3 Compliance: HIPAA and PCI-DSS.\nUnit 1.4 Data Security Regulations: GDPR and the EU Cybersecurity Act.',
      keyPoints: ['HIPAA & PCI-DSS (Module 1.3)', 'GDPR & EU Cybersecurity Act (Module 1.4)'],
      examTip: 'Use all four acronyms cleanly for full German marks.',
    },
    {
      id: 'cyb-g5',
      moduleId: 'm2',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Write the full name of the dedicated motherboard chip (acronym: TPM) used in Hardware Security to verify device identity and boot integrity.',
      expectedAnswer: 'Trusted Platform Module',
      acceptedKeywords: ['trusted platform module', 'tpm'],
      modelAnswer: 'Trusted Platform Module (TPM). Stores cryptographic keys directly on hardware.',
      keyPoints: ['Trusted Platform Module (TPM)'],
      examTip: 'Remember: without physical/hardware protection, attackers with direct physical access bypass software defenses.',
    },
    {
      id: 'cyb-g6',
      moduleId: 'm2',
      style: 'german',
      marks: 4,
      question:
        'German Recall: State the exact meaning of each digit in the "3-2-1 Backup Strategy" for ransomware disaster recovery.',
      expectedAnswer: '3 copies of data, 2 different media types, 1 copy stored offsite',
      acceptedKeywords: ['3 copies', '2', 'media', 'offsite'],
      modelAnswer:
        '3 copies of critical data (1 primary + 2 backups), on 2 different storage media types, with at least 1 backup stored offsite (or air-gapped cloud).',
      keyPoints: ['3 copies', '2 different media types', '1 copy stored offsite'],
      examTip: 'Do NOT write "3 backups"; it is 1 primary + 2 separate backups = 3 total copies.',
    },
    {
      id: 'cyb-g7',
      moduleId: 'm2',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Write the mathematical formula for Security Risk in Unit 4.1.3: Risk = ______ × ______ × ______.',
      expectedAnswer: 'Threat × Vulnerability × Asset Value',
      acceptedKeywords: ['threat', 'vulnerability', 'asset value'],
      modelAnswer: 'Risk = Threat × Vulnerability × Asset Value.',
      keyPoints: ['Threat', 'Vulnerability', 'Asset Value'],
      examTip: 'Also remember the 4 Risk Categories: Low, Medium, High, Critical.',
    },
    {
      id: 'cyb-g8',
      moduleId: 'm2',
      style: 'german',
      marks: 4,
      question:
        'German Recall: In Unit 4.1.4, name the exploit category for (a) Buffer overflow & Use-after-free, and (b) Gaining higher permissions than originally granted.',
      expectedAnswer: 'Memory Corruption Exploits; Privilege Escalation Exploits',
      acceptedKeywords: ['memory corruption', 'privilege escalation'],
      modelAnswer: '(a) Memory Corruption Exploits.\n(b) Privilege Escalation Exploits.',
      keyPoints: ['Memory Corruption Exploits', 'Privilege Escalation Exploits'],
      examTip: 'Other three exploit categories: Remote, Local, and Web Application Exploits.',
    },
    {
      id: 'cyb-g9',
      moduleId: 'm3',
      style: 'german',
      marks: 3,
      question:
        'German Recall: According to Module 3.1.1, what are the THREE basic entities of the Internet, and what phrase does "cyber" denote?',
      expectedAnswer: 'Computers, users, and networks; Virtual reality',
      acceptedKeywords: ['computers', 'users', 'networks', 'virtual reality'],
      modelAnswer:
        'Three basic entities: Computers, users, and networks.\n"Cyber" describes networks with infrastructure information systems, also called "virtual reality".',
      keyPoints: ['Computers, users, and networks', '"Virtual reality"'],
      examTip: 'Direct sentence from Week 4 Unit 1.1.',
    },
    {
      id: 'cyb-g10',
      moduleId: 'm3',
      style: 'german',
      marks: 4,
      question:
        'German Recall: List the FOUR subcategories of Active Attacks shown in Figure (a)–(d) of Module 3.1.2.',
      expectedAnswer: 'Masquerade, Replay, Modification of messages, Denial of service',
      acceptedKeywords: ['masquerade', 'replay', 'modification', 'denial of service'],
      modelAnswer: '1. Masquerade · 2. Replay · 3. Modification of messages · 4. Denial of service (DoS).',
      keyPoints: ['Masquerade', 'Replay', 'Modification of messages', 'Denial of service'],
      examTip: 'Passive attack emphasizes Prevention (encryption); Active attack emphasizes Detection & Recovery.',
    },
    {
      id: 'cyb-g11',
      moduleId: 'm3',
      style: 'german',
      marks: 4,
      question:
        'German Recall: In Unit 2.3(3), which TWO email header fields must match the claimed sender domain to spot phishing?',
      expectedAnswer: 'Reply-to and Return-path',
      acceptedKeywords: ['reply-to', 'return-path'],
      modelAnswer: 'Check the "Reply-to" and "Return-path" header parameters — both must connect to the same domain presented in the email.',
      keyPoints: ['Reply-to', 'Return-path'],
      examTip: 'Spear-phishing often fakes the "From" field (email spoofing) and clones legitimate sites.',
    },
    {
      id: 'cyb-g12',
      moduleId: 'm3',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Give another exact term for URL Interpretation (Unit 2.3(9)), and the automated files ransomware spreads over USBs/LANs before encrypting.',
      expectedAnswer: 'URL poisoning; AUTORUN files',
      acceptedKeywords: ['url poisoning', 'autorun'],
      modelAnswer:
        'URL Interpretation is also called "URL poisoning".\nRansomware propagates "AUTORUN" files over internal networks and USB drives before encrypting targets simultaneously.',
      keyPoints: ['URL poisoning', 'AUTORUN files'],
      examTip: 'Defend ransomware with NGFW (AI packet inspection) + 3-2-1 backups.',
    },
    {
      id: 'cyb-g13',
      moduleId: 'm3',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Name the TWO web defenses from Unit 2.3(12) that stop Cross-Site Request Forgery (CSRF) without hurting performance.',
      expectedAnswer: 'Anti-CSRF tokens and SameSite flags',
      acceptedKeywords: ['csrf token', 'anti-csrf', 'samesite'],
      modelAnswer: 'Anti-CSRF tokens (validated before command execution) and cookie SameSite flags (allowing only same-site requests).',
      keyPoints: ['Anti-CSRF tokens', 'SameSite flags'],
      examTip: 'Parameter tampering alters protected request parameters to bypass application logic.',
    },
    {
      id: 'cyb-g14',
      moduleId: 'm3',
      style: 'german',
      marks: 4,
      question:
        'German Recall: Name the specific architectural model recommended in Unit 2.3(8) to prevent SQL Injection — even restricting a CEO whose duties exclude database work.',
      expectedAnswer: 'Least-privileged model',
      acceptedKeywords: ['least-privileged', 'least privilege'],
      modelAnswer: 'The Least-Privileged Model (least-privileged architecture) restricts critical database access strictly to users whose roles require it.',
      keyPoints: ['Least-privileged model / least privilege'],
      examTip: 'Unit 2.3(8) uses the CEO exclusion as its textbook illustration.',
    },
    {
      id: 'cyb-g15',
      moduleId: 'm3',
      style: 'german',
      marks: 5,
      question:
        'German Recall: Identify the exact vulnerability / cause behind (a) WannaCry (2017) and (b) Equifax (2017), and the impacted scale of Facebook Data Leak (2019).',
      expectedAnswer: 'WannaCry: EternalBlue; Equifax: Apache Struts; Facebook: 500 million users',
      acceptedKeywords: ['eternalblue', 'apache struts', '500 million'],
      modelAnswer:
        '(a) WannaCry (2017): Microsoft Windows "EternalBlue" SMB flaw (200,000+ PCs, 150+ countries).\n(b) Equifax (2017): Unpatched Apache Struts vulnerability (147M exposed, $700M settlement).\n(c) Facebook (2019): 500M+ users scraped via contact importer tool flaw.',
      keyPoints: ['EternalBlue (WannaCry)', 'Apache Struts (Equifax)', '500M+ users (Facebook)'],
      examTip: 'Memorize all three incident pairs cleanly for any rapid-recall test.',
    },

    // ==================== FULL WRITTEN / ESSAY QUESTIONS (12 Items) ====================
    {
      id: 'cyb-t1',
      moduleId: 'm1',
      style: 'essay',
      marks: 15,
      question:
        'Define Information Security and explain the three components of the CIA Triad with concrete examples of what happens when each component fails.',
      modelAnswer:
        'Information Security is the practice of protecting information (an organizational asset) and the systems/hardware that store, use, and transmit it — whether physical or electronic — from unauthorized access, use, disclosure, disruption, modification, inspection, recording, or destruction.\n\n1. Confidentiality: Ensures information is not read or copied by unauthorized persons. Failure = Loss of confidentiality (e.g., leaking medical records, bank/credit card files, corporate strategies, or tax data).\n2. Integrity: Ensures information is accurate and not altered unexpectedly by error or malice. Failure = Loss of integrity (e.g., tampering with EFT bank transfers, air traffic control signals, or accounting ledgers).\n3. Availability: Ensures authorized users get timely, reliable access whenever needed. Failure = Loss of availability (e.g., erasing data or taking airline schedules and online inventory systems offline).',
      keyPoints: [
        'Defines information as a valuable asset & covers systems in physical/digital form',
        'Confidentiality + real failure examples (medical, financial, tax records)',
        'Integrity + real failure examples (EFT transfers, air traffic control, accounting)',
        'Availability + real failure examples (airline schedules, online inventory)',
      ],
      examTip: 'Mention the 3 organizational pillars (People, Processes, Technology) for bonus marks.',
    },
    {
      id: 'cyb-t2',
      moduleId: 'm1',
      style: 'essay',
      marks: 15,
      question:
        'Identify and describe FIVE types of Information Security and state THREE clear differences between Data Security and Information Security.',
      modelAnswer:
        'Types of Information Security (any 5 of 6):\n1. Physical Security: Protects data centers, hardware, and facilities against theft/fire/forced entry (locks, guards, CCTV).\n2. Network Security: Protects network traffic & infra using firewalls, IDS, VPNs, and encryption.\n3. Application Security: Secures software across SDLC via code reviews, penetration testing, and secure coding.\n4. Endpoint / Computer Security: Secures laptops/phones/PCs via antivirus, EDR, MDM, and disk encryption.\n5. Cloud Security: Protects cloud workloads (AWS/Azure/GCP) under Shared Responsibility (IAM, encryption, monitoring).\n6. Data Security: Protects data in transit & at rest via masking, encryption, DLP, GDPR/EU Cybersecurity compliance.\n\nDifferences between Data Security & Information Security:\n(1) Scope: InfoSec protects all information (digital, paper, spoken) and its host systems; Data Security concentrates specifically on raw/structured data stored or transmitted.\n(2) Methods: InfoSec integrates policies, physical safeguards, people training, and technology; Data Security centers heavily on encryption, masking, access rules, and DLP.\n(3) Focus: InfoSec aligns security to asset criticality and business mission; Data Security emphasizes continuous privacy/compliance regardless of storage location.',
      keyPoints: [
        'Correctly describes 5 types (Physical, Network, Application, Endpoint, Cloud, Data)',
        'Contrast 1: Broad multi-format/system scope vs. specific stored/transmitted data focus',
        'Contrast 2: People/Processes/Physical governance vs. Encryption/DLP/Masking controls',
        'Contrast 3: Organizational mission alignment vs. location-independent privacy/compliance',
      ],
      examTip: 'Unit 1 Study Question #4 asks this exact 3-difference contrast verbatim!',
    },
    {
      id: 'cyb-t3',
      moduleId: 'm1',
      style: 'essay',
      marks: 12,
      question:
        'Discuss SIX reasons why Information Security is vital to modern organizations and everyday life.',
      modelAnswer:
        '1. Improved Security: Classifying critical info enables targeted protection of sensitive assets.\n2. Regulatory Compliance: Meets mandatory legal rules like HIPAA, PCI-DSS, and GDPR.\n3. Improved Efficiency: Clear labeling lets employees apply access/handling policies quickly.\n4. Better Risk Management: Understanding breach impact helps prioritize controls and resources.\n5. Cost Savings: Avoids overspending expensive protections on low-risk public files.\n6. Improved Incident Response: Teams respond faster when asset criticality is already mapped.\n(In everyday life, it safeguards online banking, medical privacy, mobile phones, biometrics, and social media identities.)',
      keyPoints: [
        'Lists all 6 reasons from Unit 1.3 (Security, Compliance, Efficiency, Risk Management, Cost Savings, Incident Response)',
        'Includes regulatory standards (HIPAA / PCI-DSS)',
        'Explains everyday personal relevance (banking, mobile, social media)',
      ],
      examTip: 'Unit 1 Study Question #2, #5 & #7 directly test these six benefits and failure consequences.',
    },
    {
      id: 'cyb-t4',
      moduleId: 'm2',
      style: 'essay',
      marks: 15,
      question:
        'Explain Computer Security and discuss the FOUR core types of Computer Security plus FOUR essentials/principles that govern an effective security program.',
      modelAnswer:
        'Computer Security is preventing/detecting unauthorized use and protecting automated information systems (hardware, software, firmware, data, telecommunications) to preserve C, I, and A.\n\nFour Core Types:\n1. Hardware Security: Guards physical components and uses motherboard TPM chips for keys & boot integrity (vital because physical access bypasses software defenses).\n2. Software & Application Security: Uses static and dynamic testing across SDLC to remove exploitable logic/code flaws.\n3. Network & Communication Security: Uses VPNs, subnets, and port monitoring to stop interception and lateral movement.\n4. Cloud & Information Security: Applies encryption and the Shared Responsibility Model for remote cloud databases.\n\nFour Essentials:\n(a) Supports organizational mission (means to an end, not an obstacle); (b) Cost-effective (control cost proportionate to asset value); (c) Explicit responsibility & accountability (across owners/users, except anonymous dissemination systems); (d) Integral management function accepting residual risk.',
      keyPoints: [
        'Defines automated info systems (hardware, software, firmware, data, telecom)',
        'Covers Hardware (TPM), Software (static/dynamic), Network (VPN/subnets), Cloud (Shared Responsibility)',
        'Covers Mission support, Cost-effectiveness, Explicit accountability, Management risk balance',
      ],
      examTip: 'Mention why public dissemination systems are an explicit exception under accountability!',
    },
    {
      id: 'cyb-t5',
      moduleId: 'm2',
      style: 'essay',
      marks: 15,
      question:
        'Differentiate clearly between Threat, Vulnerability, Exploit, and Risk (stating the Risk formula), and illustrate their relationship with a concrete real-world example.',
      modelAnswer:
        '• Threat: Any potential source of harm (hacker, malware, fire, insider).\n• Vulnerability: A weakness in software, OS, config, or network (unpatched RCE, default password) that a threat can exploit.\n• Exploit: The actual script, code, payload, or method taking advantage of a vulnerability (Remote, Local, PrivEsc, Web App, Memory Corruption).\n• Risk: Likelihood and impact of a threat exploiting a vulnerability against an asset: Risk = Threat × Vulnerability × Asset Value (Low, Medium, High, Critical).\n\nReal-World Example (Unpatched Web Server): Threat = attacker scanning the Internet; Vulnerability = outdated server software with an RCE flaw; Exploit = crafted HTTP payload triggering RCE; Risk = complete server takeover, data theft, or defacement.',
      keyPoints: [
        'Clear distinct definitions for Threat, Vulnerability, Exploit, and Risk',
        'Correct formula: Risk = Threat × Vulnerability × Asset Value',
        'Lists Vulnerability/Exploit/Risk classifications accurately',
        'Traces a complete worked example end-to-end (RCE server or Welcome123 weak password)',
      ],
      examTip: 'Unit 2 Study Question #4 & #10 directly ask how threats, vulnerabilities, and risks differ and relate.',
    },
    {
      id: 'cyb-t6',
      moduleId: 'm2',
      style: 'essay',
      marks: 12,
      question:
        'Outline FOUR essential computer security protection methods and explain the 3-2-1 Backup Strategy in detail.',
      modelAnswer:
        'Four Protection Methods (Unit 3.2):\n1. Patching & Updating OS/Software automatically to close known vulnerabilities rapidly.\n2. Antivirus & EDR using behavioral monitoring and cloud intelligence to catch unknown malware.\n3. Strong Passwords & MFA (hardware tokens or mobile app codes).\n4. Firewalls & Secure Networks filtering unsafe ports and untrusted traffic.\n\n3-2-1 Recovery Strategy (Unit 3.3):\n• 3 Copies: Keep 1 primary copy + 2 separate backups.\n• 2 Media Types: Store on two distinct media (e.g., local server drive + external tape/disk).\n• 1 Offsite: Store at least 1 copy remotely or air-gapped in the cloud so ransomware, theft, or fire cannot wipe all copies.',
      keyPoints: [
        'Explains Patching, Antivirus/EDR (behavioral monitoring), Strong Passwords + MFA, Firewalls',
        '3-2-1 explained accurately (3 total copies, 2 media types, 1 offsite)',
        'Links 3-2-1 directly to ransomware/disaster resilience alongside physical locks & USB blocking',
      ],
      examTip: 'Combine technical protections (patching, MFA) with physical measures (USB blocks, locked server rooms) & awareness training.',
    },
    {
      id: 'cyb-t7',
      moduleId: 'm3',
      style: 'essay',
      marks: 15,
      question:
        'Contrast Passive Attacks and Active Attacks, describing all FOUR subcategories of Active Attacks and stating why their defense strategies differ.',
      modelAnswer:
        'Passive Attacks monitor or eavesdrop on transmissions to gain secret info without altering data. Traffic looks completely normal, so detection is very hard — defense focuses on PREVENTION (encryption).\n\nActive Attacks modify data streams or inject false traffic across four subcategories:\n1. Masquerade: One entity pretends to be an authorized party.\n2. Replay: Capturing a valid data unit passively and retransmitting it later for unauthorized gain.\n3. Modification of Messages: Altering, delaying, or reordering genuine packets.\n4. Denial of Service (DoS): Preventing/inhibiting normal use of comms facilities or suppressing destination traffic.\n\nBecause physical/software/network flaws are vast, absolute prevention of active attacks is difficult — defense focuses on DETECTION and RECOVERY (whose deterrent effect helps prevention).',
      keyPoints: [
        'Passive = eavesdropping/no alteration -> emphasis on Prevention (encryption)',
        'Active = stream alteration/fake stream -> emphasis on Detection & Recovery',
        'Accurately explains all 4 Active classes: Masquerade, Replay, Modification, DoS',
      ],
      examTip: 'Sketching the tiny Bob -> Darth -> Alice flow for Figure (a)–(d) makes your answer stand out.',
    },
    {
      id: 'cyb-t8',
      moduleId: 'm3',
      style: 'essay',
      marks: 15,
      question:
        'State and explain the FIVE categories of Security Services (and the two forms of Security Mechanisms) taught in Module 3.1.3–3.1.4.',
      modelAnswer:
        'Five Security Services (Module 3.1.3):\n1. Authentication: Confirms message origin; for ongoing connections, assures BOTH authentic identity at start AND zero third-party interference/masquerade mid-session.\n2. Access Control: Limits/tailors host & app rights over links after authentication.\n3. Data Confidentiality: Protects transmitted traffic from passive attacks.\n4. Data Integrity: Connection-oriented protects a stream against duplication, modification, reordering, replay, and destruction (DoS); Connectionless protects individual messages mainly against modification.\n5. Nonrepudiation: Prevents sender or receiver from denying they sent or received a message.\n\nTwo Security Mechanism Forms (Module 3.1.4): (1) Prevention (stops policy violation — passwords, encryption, memory bounds check) and (2) Detection (identifies violations — virus scanner).',
      keyPoints: [
        'Explains all 5 services: Authentication (2 connection aspects), Access Control, Confidentiality, Data Integrity (oriented vs connectionless), Nonrepudiation',
        'Distinguishes Prevention mechanisms vs Detection mechanisms with textbook examples',
      ],
      examTip: 'Never skip the connection-oriented vs. connectionless Data Integrity distinction!',
    },
    {
      id: 'cyb-t9',
      moduleId: 'm3',
      style: 'essay',
      marks: 15,
      question:
        'State at least FOUR distinct differences between Cybersecurity and Computer Security, and explain why neglecting human factors leaves technical systems vulnerable.',
      modelAnswer:
        'Summary Principle: All computer security is part of cybersecurity, but cybersecurity is not limited to computer security.\n\nKey Differences:\n1. Breadth/Scope: Computer security focuses narrowly on protecting hardware, OS, software, and data of computers; Cybersecurity covers networks, IoT, connected devices, communications, critical infrastructure, AND organizational strategy.\n2. Human & Policy Dimension: Computer security is mainly technical (patching, AV, access controls); Cybersecurity integrates governance, policies, incident response, third-party risk, and employee training.\n3. Attack Surface: Computer security defends device boundaries; Cybersecurity addresses social engineering, phishing, off-network remote work, and internet-wide botnets.\n4. Operational Focus: Computer security prioritizes technical integrity/patching of endpoints; Cybersecurity manages organizational resilience, legal/regulatory compliance, and dark-web data exposure.\n\nWhy human factors matter: Most attacks (phishing, social engineering, checking email off secured networks) succeed not because encryption broke, but because employees bypassed technical controls.',
      keyPoints: [
        'Uses core axiom: computer security ⊂ cybersecurity',
        'Gives 4 clear contrasts (Scope, Human/Policy, Attack surface, Operational resilience)',
        'Explains how phishing/social engineering/mobile work bypass technical tools alone',
      ],
      examTip: 'Module 3 Study Question #2 & Learning Outcome (iii) specifically test 3–5 differences.',
    },
    {
      id: 'cyb-t10',
      moduleId: 'm3',
      style: 'essay',
      marks: 15,
      question:
        'Explain FIVE distinct Cyber Attacks from Module 3 Unit 2.3 (e.g., DDoS, MITM, Spear-Phishing vs Whale-Phishing, Ransomware, SQL Injection, Web/CSRF) along with specific defenses for each.',
      modelAnswer:
        '1. DoS / DDoS: Overwhelms server resources using junk requests or botnets (e.g., AWS Feb 2020) to deny service and create secondary exposure. Defense: traffic-filtering firewalls & resilient architectures.\n2. MITM: Attacker secretly sits between two endpoints to spy/alter data. Defense: strong access-point encryption + VPN.\n3. Spear-Phishing vs Whale-Phishing: Spear-phishing researches targets personally using fake From spoofing & cloned websites; Whale-phishing targets top C-suite leaders ("big fish") for IP/ransom. Defense: inspect Reply-to / Return-path headers and verify link destinations.\n4. Ransomware: Encrypts endpoints or spreads quietly via AUTORUN files over LAN/USB before mass lockup. Defense: NGFW with AI deep packet inspection, vigilance, & 3-2-1 backups.\n5. SQL Injection (SQLi): Injects SQL into login/input planes to dump/alter/shut down DB. Defense: Least-privileged architecture (even CEO excluded if unrequired).\n6. Web Attacks (CSRF & Parameter Tampering): Tricks user actions or alters parameters. Defense: Anti-CSRF tokens & cookie SameSite flags.',
      keyPoints: [
        'Clearly explains 5+ distinct cyber attack mechanisms accurately',
        'Pairs each attack with its specific defense from prof notes (VPN, headers, NGFW, Least Privilege, SameSite/anti-CSRF)',
      ],
      examTip: 'Adding URL Poisoning vs DNS Spoofing (patching DNS servers vs MFA/random creds) is another common test question.',
    },
    {
      id: 'cyb-t11',
      moduleId: 'm3',
      style: 'essay',
      marks: 12,
      question:
        'Outline the FIVE industries most targeted by cyberattacks and discuss FIVE proactive solutions to counter emerging cyberattacks (Units 2.4–2.5).',
      modelAnswer:
        'Five Most Targeted Sectors (Unit 2.4):\n1. Government & Public Sector (citizen records; state-sponsored & independent attackers).\n2. Healthcare Networks (medical histories & patient records).\n3. Manufacturing (complex supply chains & operational technology).\n4. Financial Institutions (direct money + confidential client data).\n5. Energy & Utilities (electricity, gas, water infrastructure — national-scale disruption).\n\nSix Key Solutions (Unit 2.5): (a) Employee security/social engineering training; (b) Strong access controls, MFA & password policies; (c) Encrypt sensitive data + maintain secure offsite backups; (d) Regular patching & security audits; (e) Firewalls, endpoint defense & network segmentation; (f) Real-time monitoring + robust incident response plan.',
      keyPoints: [
        'Names all 5 targeted industries (Government, Healthcare, Manufacturing, Finance, Energy/Utilities)',
        'Lists 5–6 organizational defenses from Unit 2.5 accurately',
      ],
      examTip: 'Notice how every sector faces a distinct motive (state espionage vs patient leverage vs financial gain vs national disruption).',
    },
    {
      id: 'cyb-t12',
      moduleId: 'm3',
      style: 'essay',
      marks: 15,
      question:
        'Discuss the THREE real-world cyber incidents studied in Module 3.3 (WannaCry 2017, Equifax 2017, Facebook 2019), detailing the flaw exploited, real-world impact, and key security lesson for each.',
      modelAnswer:
        '1. WannaCry Ransomware (2017): Exploited outdated Windows flaw "EternalBlue". Impact: Infected 200,000+ computers across 150+ countries, crippled banks, government systems, and forced UK NHS hospitals to cancel surgeries while demanding Bitcoin. Lesson: Patch operating systems promptly and enforce endpoint security.\n\n2. Equifax Data Breach (2017): Exploited an unpatched known Apache Struts web flaw. Impact: Leaked SSNs, birth dates, and credit card details of 147 million Americans -> lawsuits, executive resignations, and $700M settlement. Lesson: Continuous patching and vulnerability management are mandatory.\n\n3. Facebook Data Leak (2019): Vulnerability in contact importer tool allowed scraping onto unsecured databases. Impact: Exposed phone numbers, names, and emails of 500 million+ users (fueling spam, phishing, identity theft). Lesson: Even tech giants must audit APIs and users should tighten privacy settings.',
      keyPoints: [
        'WannaCry (2017): EternalBlue, 200k+ PCs/150 countries, UK NHS impact, patching lesson',
        'Equifax (2017): Apache Struts flaw, 147M exposed, $700M settlement, vulnerability management lesson',
        'Facebook (2019): Contact importer flaw, 500M+ users scraped, phishing/identity theft impact, API audit/privacy lesson',
      ],
      examTip: 'Knowing exact figures (200k, 150 countries, 147M/$700M, 500M) sets full-mark answers apart immediately.',
    },
  ],
};

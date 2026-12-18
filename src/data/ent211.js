export const ent211Course = {
  id: 'ent211',
  code: 'ENT 211',
  title: 'Contemporary Entrepreneurship Development',
  lecturers: 'Technical & Entrepreneurship Centre (TEC), Unilorin (Ch. 1–9)',
  driveUrl: 'https://drive.google.com/file/d/1WYqkbZj7q6mkKJT4OQO5_ANEaDA5WrlA/view?usp=drive_link',
  driveLabel: 'ENT 211 Full Textbook PDF (Drive)',
  mockCount: 50,
  mockMinutes: 30,
  masteryThreshold: 85,
  questionSetLabels: {
    a: 'Set A — Core Concepts (Easy)',
    aShort: 'Set A (Easy)',
    b: 'Set B — Textbook Precision (Med)',
    bShort: 'Set B (Med)',
    c: 'Set C — Scenarios & Traps (Hard)',
    cShort: 'Set C (Hard)',
  },
  modules: [
    {
      id: 'm1',
      number: 1,
      shortTitle: 'Ch. 1: Entrepreneurship',
      title: 'Chapter 1: Concept & Characteristics of Entrepreneurship',
      subtitle: 'Prof. J. O. Adeoti — Definitions, entrepreneur traits, innovation vs. risk bearing & enterprise forms.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Entrepreneurship is the economic force of spotting opportunities where others see intractable problems, mobilizing resources, and taking calculated risks to create and renew value for owners and stakeholders (<em>Hart, 2018; Onuoha, 2017; Jones, 2018; Jeffry, 2016; Cole, 2016</em>).
        </div>

        <h3>1. Key Definitions &amp; Scholars</h3>
        <ul>
          <li><strong>Hart (2018):</strong> Self-employment and seeking investment opportunities to establish and run an enterprise successfully.</li>
          <li><strong>Onuoha (2017):</strong> Inventing new organizations or revitalizing mature ones in response to identified opportunities.</li>
          <li><strong>Jones (2018):</strong> Exploiting market opportunity through technical and organizational innovation.</li>
          <li><strong>Cole (2016):</strong> Utilization by one productive factor of other productive factors to create economic goods.</li>
          <li><strong>Murphy (2010):</strong> Dynamic person who keeps seeking new operating methods to succeed.</li>
        </ul>

        <h3>2. Core Characteristics of Entrepreneurs</h3>
        <table class="study-table">
          <thead><tr><th>Scholar</th><th>Highlighted Characteristics / Traits</th></tr></thead>
          <tbody>
            <tr><td><strong>Rockstar (2019)</strong></td><td>Creative activity, dynamic process, purposeful activity, involves risk; risk-bearing ability, technical knowledge, gathering financial &amp; motivational resources.</td></tr>
            <tr><td><strong>Di-Masi (2017)</strong></td><td>Self-confidence, multi-skilled ("jack of all trades &amp; master of all"), perseverance in difficulty, risk-taking, results-oriented, total commitment.</td></tr>
            <tr><td><strong>Driessen (2018)</strong></td><td><strong>3 Main:</strong> Need for achievement, internal locus of control, risk-taking propensity. <strong>5 Secondary:</strong> Autonomy, power, tolerance of ambiguity, affiliation, endurance.</td></tr>
            <tr><td><strong>Stephenson (2019)</strong></td><td>Planning ability, prudence, and teamwork.</td></tr>
            <tr><td><strong>Hadzima (2020)</strong></td><td>Ability to deal with risk, result-oriented, enthusiasm/energy, growth potential, teamwork, multi-tasking, improvement orientation.</td></tr>
          </tbody>
        </table>

        <h3>3. High-Yield Exam Traps</h3>
        <div class="handwritten-alert">
          <strong>Calculated Risk (Di-Masi, 2010):</strong> Successful entrepreneurs are NOT reckless gamblers — they bear <em>calculated</em> risks and gladly shift risks to others when convenient. Also remember <strong>Intrapreneurship</strong> (acting entrepreneurially inside an existing organization) vs. classic <strong>Entrepreneurship</strong>.
        </div>
      `,
    },
    {
      id: 'm2',
      number: 2,
      shortTitle: 'Ch. 2: Nigerian Environment',
      title: 'Chapter 2: Nigerian Business Environment & SME Opportunities',
      subtitle: 'Dr. A. A. Kilishi & Dr. A. T. Yakubu — Internal vs. external factors, challenges & Africa comparisons.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Business performance (cost, output, sales, profit) depends on the <strong>Internal Environment</strong> (factors within firm control) and the <strong>External Environment</strong> (forces outside firm control: economic, political, socio-cultural, technological, international, and natural — <em>Ahuja, 2010</em>).
        </div>

        <h3>1. Major Challenges in Nigeria's Business Environment</h3>
        <ul>
          <li><strong>Infrastructure Deficit:</strong> Unreliable power supply (forcing heavy generator/diesel costs) and poor road/transport networks.</li>
          <li><strong>Access to Funds (Two-Fold):</strong> Unwillingness of banks to lend to startups without collateral + prohibitively high interest rates.</li>
          <li><strong>Government Bottlenecks:</strong> Double taxation, multiple levies, corruption, and slow approvals at agencies like <strong>CAC</strong> and <strong>NAFDAC</strong>.</li>
          <li><strong>Macro &amp; Security Risks:</strong> Inflation, exchange-rate volatility, and insecurity affecting logistics and demand.</li>
        </ul>

        <h3>2. Nigeria vs. Selected African Peers &amp; 2013–2020 Trends</h3>
        <table class="study-table">
          <thead><tr><th>Benchmark / Period</th><th>Key Textbook Findings</th></tr></thead>
          <tbody>
            <tr><td><strong>5-Country Comparison</strong></td><td>Nigeria compared against <strong>Egypt</strong> (North), <strong>Ghana</strong> (West), <strong>Kenya</strong> (East), and <strong>South Africa</strong> (Southern). <strong>South Africa</strong> ranked highest on economic environment (per-capita demand, lowest inflation/interest, private credit, capital market).</td></tr>
            <tr><td><strong>2013–2020 Improvements</strong></td><td>Cost of starting a business (% of income per capita) dropped by ~<strong>5.5 percentage points</strong>; slight gains in market cap, democracy quality, executive constraints, corruption control, voice/accountability, and judicial independence.</td></tr>
            <tr><td><strong>2013–2020 Deterioration</strong></td><td>Per-capita demand capacity, macroeconomic stability, and infrastructure pressures worsened over the same period.</td></tr>
          </tbody>
        </table>

        <h3>3. Unlocking SME Opportunities</h3>
        <p>Despite constraints, Nigeria offers Africa's largest population market. Strong internal management teams, strategic alliances, and leveraging SME-friendly sectors (agro-processing, digital services, retail, local manufacturing) convert environmental gaps into profit.</p>
      `,
    },
    {
      id: 'm3',
      number: 3,
      shortTitle: 'Ch. 3: Feasibility Study',
      title: 'Chapter 3: Feasibility Study & Feasibility Report Writing',
      subtitle: 'Prof. Umar Gunu — Technical, market, financial & organizational viability before writing a business plan.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Ideas are easy, but success requires verifying commercial viability BEFORE investing. A <strong>Feasibility Study</strong> is an objective investigation testing whether a proposed venture is technically, financially, legally, and commercially viable.
        </div>

        <h3>1. Core Dimensions of a Feasibility Study</h3>
        <ol>
          <li><strong>Market / Commercial Feasibility:</strong> Demand size, target customers, pricing, competitors (Porter's competitive forces), and distribution.</li>
          <li><strong>Technical / Operational Feasibility:</strong> Technology, machinery, raw materials, plant location, utilities, and production capacity.</li>
          <li><strong>Financial Feasibility:</strong> Startup capital, projected cash flows, break-even point, Net Present Value (NPV), Internal Rate of Return (IRR), and Payback Period.</li>
          <li><strong>Legal &amp; Organizational Feasibility:</strong> Ownership form, CAC registration, tax/regulatory permits (NAFDAC/SON), and team capability.</li>
        </ol>

        <h3>2. Primary vs. Secondary Research &amp; Value Added</h3>
        <ul>
          <li><strong>Primary Research:</strong> Conducted directly by the entrepreneur/team (surveys, interviews, field observation, prototype testing).</li>
          <li><strong>Secondary Research:</strong> Existing published sources (NBS statistics, CBN bulletins, industry reports, journals).</li>
          <li><strong>Value Added Analysis (Chinonye):</strong> Measures net economic wealth the venture creates beyond raw input costs.</li>
        </ul>

        <h3>3. Exam Trap: Feasibility Study vs. Business Plan</h3>
        <div class="handwritten-alert">
          <strong>Must-Know Sequence:</strong> A <strong>Feasibility Study</strong> comes <em>FIRST</em> to answer <em>"Should we proceed with this idea?"</em> (investigative/decision tool). A <strong>Business Plan</strong> comes <em>AFTER</em> feasibility is proven to answer <em>"How will we execute and attract funding?"</em>
        </div>
      `,
    },
    {
      id: 'm4',
      number: 4,
      shortTitle: 'Ch. 4: Innovation & Jobs',
      title: 'Chapter 4: Innovation & Graduate Employability in Nigeria',
      subtitle: 'Economic diversification beyond oil, digital innovation, entrepreneurial mindset & productive ventures.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Nigeria faces severe graduate unemployment despite rising university turnout, aggravated by over-reliance on volatile oil &amp; gas revenues. <strong>Innovation</strong> across agriculture, manufacturing, technology, and services turns graduates from job-seekers into job-creators.
        </div>

        <h3>1. Why Innovation Drives Graduate Employability</h3>
        <ul>
          <li><strong>Economic Diversification:</strong> Reduces exposure to global crude oil price shocks by growing non-oil value chains.</li>
          <li><strong>Digital &amp; Tech Leverage:</strong> Software, fintech, e-commerce, and creative services lower startup capital barriers for youths.</li>
          <li><strong>Productive vs. Unproductive Entrepreneurship:</strong> Ventures that create real goods, jobs, and tax value lift the economy; rent-seeking or unproductive ventures harm long-run growth.</li>
        </ul>

        <h3>2. Key Employability &amp; Innovation Pillars</h3>
        <table class="study-table">
          <thead><tr><th>Pillar</th><th>Practical Impact for Graduates</th></tr></thead>
          <tbody>
            <tr><td><strong>Technical &amp; Digital Skills</strong></td><td>Data literacy, coding, digital marketing, and modern agritech tools.</td></tr>
            <tr><td><strong>Problem-Solving Mindset</strong></td><td>Spotting local campus/community bottlenecks and packaging paid solutions.</td></tr>
            <tr><td><strong>University TEC Centres</strong></td><td>Bridging theory with hands-on vocational, incubation, and enterprise training.</td></tr>
          </tbody>
        </table>
      `,
    },
    {
      id: 'm5',
      number: 5,
      shortTitle: 'Ch. 5: Marketing & Ideas',
      title: 'Chapter 5: Entrepreneurial Marketing, Idea Generation & Validation',
      subtitle: 'Prof. S. B. Isiaka & Prof. R. A. Gbadeyan — 4Ps vs. 4Cs, CBN SME definition & idea validation steps.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Creative ideas fail if nobody wants to buy them. Entrepreneurs must combine <strong>idea generation</strong>, <strong>market scanning</strong>, and <strong>idea validation</strong> with customer-focused SME marketing.
        </div>

        <h3>1. The 4Ps of Marketing Matched to Lauterborn's 4Cs</h3>
        <table class="study-table">
          <thead><tr><th>Marketing Mix (4Ps — McCarthy)</th><th>Customer Equivalent (4Cs — Lauterborn)</th></tr></thead>
          <tbody>
            <tr><td><strong>Product</strong></td><td><strong>Customer Solution</strong> (solves a real problem)</td></tr>
            <tr><td><strong>Price</strong></td><td><strong>Cost to Consumer</strong> (total money/time/effort)</td></tr>
            <tr><td><strong>Promotion</strong></td><td><strong>Communication</strong> (two-way brand &amp; value messaging)</td></tr>
            <tr><td><strong>Place</strong></td><td><strong>Convenience / Accessibility</strong> (easy to find &amp; buy)</td></tr>
          </tbody>
        </table>

        <h3>2. Official CBN (2013) SME Definition &amp; Idea Validation</h3>
        <ul>
          <li><strong>CBN (2013) SME Benchmark (Nigeria):</strong> Businesses with base capital between <strong>₦5 million and ₦500 million</strong> (excluding landed property) and staff strength of <strong>11 to 200 employees</strong>. (Commonly sole proprietorships or partnerships — <em>Udechukwu, 2003</em>).</li>
          <li><strong>Idea Generation &amp; Scanning:</strong> Observing unmet needs, customer complaints, import gaps, and emerging tech trends.</li>
          <li><strong>Idea Validation Steps:</strong> Test demand early with target buyers, assess commercial viability, refine MVP/prototype, and confirm willingness to pay before scaling.</li>
        </ul>
      `,
    },
    {
      id: 'm6',
      number: 6,
      shortTitle: 'Ch. 6: Business Planning',
      title: 'Chapter 6: Business Planning & Strategic Framework',
      subtitle: 'Prof. A. S. Kasum — 7 planning principles (Litman), strategic vs. operational plans & core plan sections.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Planning is deciding <em>what to do and how to do it</em> beforehand. Poor planning is a leading cause of business failure. A <strong>Business Plan</strong> turns validated feasibility into an actionable roadmap for management, banks, and investors.
        </div>

        <h3>1. Litman's (2013) Seven Principles of Good Planning</h3>
        <ol>
          <li><strong>Comprehensive:</strong> Considers all significant options and impacts.</li>
          <li><strong>Efficient:</strong> Does not waste time or money.</li>
          <li><strong>Inclusive:</strong> Involves people affected by the plan.</li>
          <li><strong>Informative:</strong> Results are clearly understood by stakeholders.</li>
          <li><strong>Integrated:</strong> Short-term decisions support long-term strategic goals.</li>
          <li><strong>Logical:</strong> Each step leads naturally to the next.</li>
          <li><strong>Transparent:</strong> Everyone involved understands how processes operate.</li>
        </ol>

        <h3>2. Types &amp; Core Sections of a Business Plan (Shapiro, 2001)</h3>
        <ul>
          <li><strong>Strategic Planning:</strong> Long-term big-picture vision, mission, and direction.</li>
          <li><strong>Operational / Action Planning:</strong> Day-to-day targets, budgets, and implementation schedules.</li>
          <li><strong>Essential Plan Sections:</strong> Executive Summary, Business &amp; Premises Overview (incl. insurance &amp; 3-yr financials if existing), Products/Services &amp; IP, Key Personnel &amp; Contingency Plans, Business Market &amp; Competitors, Operations, and Financial Projections.</li>
        </ul>
      `,
    },
    {
      id: 'm7',
      number: 7,
      shortTitle: 'Ch. 7: Finance & Accounting',
      title: 'Chapter 7: Sources of Finance & Basic Accounting Records',
      subtitle: 'Dr. I. B. Abdullahi & Prof. T. A. Olaniyi — Debt factoring, bills of exchange, IFRS & financial statements.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> Entrepreneurs must mobilize capital wisely (internal vs. external; short-, medium-, and long-term) and keep systematic financial records governed by <strong>IFRS (International Financial Reporting Standards)</strong> to track profit, cash flow, and tax compliance.
        </div>

        <h3>1. Specialized Sources of Business Finance</h3>
        <ul>
          <li><strong>Term Matching Rule:</strong> Commercial banks provide short/medium-term loans, while <strong>Development Banks (e.g., BOI)</strong> provide long-term capital.</li>
          <li><strong>Debt Factoring:</strong> Turning over debt collection to a specialist <em>factor</em> offering 3 services: (1) managing sales ledgers, (2) bad-debt insurance (<em>with or without recourse</em>) for <strong>1.5%–2.5%</strong> of sales, and (3) cash advances of <strong>75%–90%</strong> of book debt value.</li>
          <li><strong>Acceptance Credit / Bill of Exchange:</strong> Written order drawn by seller on buyer to pay at a future date (<strong>30, 60, 90, or 180 days</strong>); takes two forms: <em>Trade Bills</em> (accepted by buyer) and <em>Bank Bills</em>.</li>
          <li><strong>Other Sources:</strong> Personal savings, retained profits, trade credit, lease/hire purchase, venture capital, equity shares, and microfinance.</li>
        </ul>

        <h3>2. Basic Accounting Records &amp; IFRS Financial Statements</h3>
        <table class="study-table">
          <thead><tr><th>Record / Statement</th><th>Purpose in Business</th></tr></thead>
          <tbody>
            <tr><td><strong>Books of Original Entry</strong></td><td>Cash Book, Sales/Purchases Day Books, General Journal — first recording of transactions.</td></tr>
            <tr><td><strong>Ledger &amp; Trial Balance</strong></td><td>Classified accounts (Assets, Liabilities, Capital, Income, Expenses); Trial Balance checks arithmetic accuracy.</td></tr>
            <tr><td><strong>Statement of Profit or Loss (IFRS)</strong></td><td>Prepared by trading/service firms (Income &minus; Expenses = Profit or Loss).</td></tr>
            <tr><td><strong>Manufacturing, Profit or Loss</strong></td><td>Prepared by manufacturing businesses that produce the goods they sell.</td></tr>
            <tr><td><strong>Statement of Financial Position</strong></td><td>Balance Sheet showing <code>Assets = Capital + Liabilities</code> at a specific date.</td></tr>
          </tbody>
        </table>
      `,
    },
    {
      id: 'm8',
      number: 8,
      shortTitle: 'Ch. 8: Human Resources',
      title: 'Chapter 8: Human Resources Management Practices for Entrepreneurship',
      subtitle: 'Prof. Umar Gunu — Recruitment vs. selection, 8-step hiring, systematic appraisal & fair discipline.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> People are a venture's decisive advantage. Effective HRM covers <strong>job analysis, recruitment, multi-stage selection, onboarding, training, performance appraisal, compensation, and fair workplace discipline</strong>.
        </div>

        <h3>1. Recruitment vs. Selection &amp; Verification Steps</h3>
        <ul>
          <li><strong>Recruitment:</strong> Attracting a pool of qualified candidates to apply (internal promotion vs. external ads/referrals).</li>
          <li><strong>Selection:</strong> Screening and choosing the best-fit candidate via applications, tests, structured interviews, <strong>Background Investigation</strong> (checking former employers, references &amp; credentials to prevent losses), <strong>Physical/Medical Examination</strong> (fitness for job), and final approval.</li>
        </ul>

        <h3>2. Performance Appraisal &amp; Workplace Discipline</h3>
        <ul>
          <li><strong>Two Pillars of Appraisal (Sudha, 2009):</strong> Must be <strong>Systematic</strong> (same uniform standard across everyone on schedule) and <strong>Objective</strong> (precise measurement removing personal bias).</li>
          <li><strong>5 Uses of Appraisal:</strong> (1) Salary, promotion, demotion &amp; confirmation decisions; (2) Correcting loopholes &amp; setting targets; (3) Spotting strengths/weaknesses; (4) Identifying training needs; (5) Preventing workplace grievances.</li>
          <li><strong>Discipline Rule:</strong> Boundaries and penalties must be clearly communicated to ALL staff beforehand and enforced uniformly without favoritism.</li>
        </ul>
      `,
    },
    {
      id: 'm9',
      number: 9,
      shortTitle: 'Ch. 9: E-Commerce',
      title: 'Chapter 9: Introduction to Electronic Commerce',
      subtitle: 'Dr. A. O. Bajeh & Prof. U. A. Raheem — B2B/B2C/C2B/C2C, e-governance, payments & RSA/ECC security.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Chapter Overview:</strong> <strong>Electronic Commerce (e-commerce)</strong> is the buying and selling of goods and services over the Internet using IT infrastructure. It shifts ventures beyond brick-and-mortar limits, though SMEs must manage setup/EDI costs and cyber threats.
        </div>

        <h3>1. E-Commerce Business &amp; E-Governance Models</h3>
        <table class="study-table">
          <thead><tr><th>Model</th><th>Who Transacts &amp; Key Example</th></tr></thead>
          <tbody>
            <tr><td><strong>B2B (Business-to-Business)</strong></td><td>Companies buying/selling with other companies (no end consumers).</td></tr>
            <tr><td><strong>B2C (Business-to-Consumer)</strong></td><td>Online stores selling directly to individual shoppers.</td></tr>
            <tr><td><strong>C2B (Consumer-to-Business)</strong></td><td>Consumers offer goods/services and companies bid (consumer picks winner).</td></tr>
            <tr><td><strong>C2C (Consumer-to-Consumer)</strong></td><td>Individuals sell cars, houses, or items directly to other individuals via a platform.</td></tr>
            <tr><td><strong>B2G / G2B / G2C</strong></td><td><strong>E-Governance:</strong> B2G (firm initiates with govt), G2B (govt initiates regulation), G2C (passports, CAC business registration, birth/marriage certificates).</td></tr>
          </tbody>
        </table>

        <h3>2. Electronic Payment Systems &amp; E-Commerce Security</h3>
        <ul>
          <li><strong>Payment Systems:</strong> Cards (debit/credit), bank transfers/USSD, mobile wallets, and payment gateways enabling instant remote settlement.</li>
          <li><strong>Four Security Threats:</strong> Confidentiality breach, Integrity alteration/inconsistency, Availability denial-of-service (DoS — driving buyers to rivals), and Authentication/impersonation fraud.</li>
          <li><strong>Five Security Requirements:</strong> (1) <strong>Authentication</strong> (verify identity), (2) <strong>Authorization</strong> (enforce role permissions), (3) <strong>Confidentiality</strong>, (4) <strong>Integrity</strong>, and (5) <strong>Non-repudiation</strong>.</li>
          <li><strong>Asymmetric (Public-Key) Cryptography:</strong> Uses a public key (to encrypt) and a secret private key (to decrypt); textbook examples: <strong>RSA (Rivest–Shamir–Adleman)</strong>, <strong>ECC (Elliptic Curve Cryptography)</strong>, and <strong>ElGamal</strong>.</li>
        </ul>
      `,
    },
  ],
  questions: [
    // ==================== CH 1 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m1-01',
      moduleId: 'm1',
      type: 'definition',
      question: 'According to Hart (2018) in Chapter 1 of ENT 211, entrepreneurship is defined as:',
      options: [
        'Waiting passively for government employment quotas',
        'Self-employment, identifying economic opportunities, creating new organizations, and running an enterprise successfully',
        'Purchasing foreign consumer goods solely for personal use',
        'Avoiding all business risk and avoiding innovation',
      ],
      answer: 1,
      explanation: 'Hart (2018) defines entrepreneurship as self-employment involving identifying opportunities, creating new organizations, and running an enterprise successfully.',
      source: 'Ch. 1: Definitions of Entrepreneurship',
    },
    {
      id: 'ent-a-m1-02',
      moduleId: 'm1',
      type: 'definition',
      question: 'Which author in Chapter 1 defines entrepreneurship as "the practice of inventing new organizations or revitalizing mature organizations" in response to opportunities?',
      options: ['Onuoha (2017)', 'Stephenson (2019)', 'Hadzima (2020)', 'Murphy (2010)'],
      answer: 0,
      explanation: 'Onuoha (2017) defines entrepreneurship as inventing new organizations or revitalizing mature ones in response to identified opportunities.',
      source: 'Ch. 1: Definitions of Entrepreneurship',
    },
    {
      id: 'ent-a-m1-03',
      moduleId: 'm1',
      type: 'concept',
      question: 'According to Driessen (2018), which set represents the THREE MAIN characteristics of successful entrepreneurs?',
      options: [
        'Need for achievement, internal locus of control, and risk-taking propensity',
        'Luck, inherited wealth, and political connection',
        'Strict avoidance of change, fear of failure, and passivity',
        'Single-skill specialization, rigid routine, and isolation',
      ],
      answer: 0,
      explanation: 'Driessen (2018) identifies three main characteristics: need for achievement, internal locus of control, and risk-taking propensity.',
      source: 'Ch. 1: Characteristics of Entrepreneurs',
    },
    {
      id: 'ent-a-m1-04',
      moduleId: 'm1',
      type: 'concept',
      question: 'What does Di-Masi (2010) mean when describing successful entrepreneurs as bearing "calculated risk"?',
      options: [
        'They gamble blindly without estimating losses',
        'They evaluate risks carefully, avoid unnecessary risk where possible, and shift risk when convenient',
        'They never invest money into any business',
        'They rely solely on luck rather than planning',
      ],
      answer: 1,
      explanation: 'Di-Masi (2010) explains that entrepreneurs take calculated risks and avoid or transfer risk where convenient.',
      source: 'Ch. 1: Risk Bearing Ability',
    },
    {
      id: 'ent-a-m1-05',
      moduleId: 'm1',
      type: 'concept',
      question: 'According to Rockstar (2019), entrepreneurship is characterized as:',
      options: [
        'A static, purposeless routine with zero uncertainty',
        'A creative activity, dynamic process, purposeful activity, and risk-involving venture',
        'A purely theoretical exercise with no market focus',
        'A government-only administrative duty',
      ],
      answer: 1,
      explanation: 'Rockstar (2019) characterizes entrepreneurship as a creative activity, dynamic process, purposeful activity, and risky venture.',
      source: 'Ch. 1: Characteristics of Entrepreneurs',
    },

    // ==================== CH 2 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m2-01',
      moduleId: 'm2',
      type: 'definition',
      question: 'What distinguishes the Internal Business Environment from the External Business Environment?',
      options: [
        'Internal factors are within the enterprise’s control; external forces and institutions lie outside its control',
        'Internal factors refer only to foreign exchange rates',
        'External factors are controlled directly by company employees',
        'There is no difference between internal and external factors',
      ],
      answer: 0,
      explanation: 'Factors within an enterprise’s control form its internal environment, while forces outside its control constitute the external environment.',
      source: 'Ch. 2: Introduction',
    },
    {
      id: 'ent-a-m2-02',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which two-fold challenge does accessing investment funds present to Nigerian entrepreneurs in Chapter 2?',
      options: [
        'Too many free grants and zero bank paperwork',
        'Bank unwillingness to lend without heavy collateral and high interest rates',
        'Ban on commercial banks nationwide',
        'Guaranteed zero-interest loans for all startups',
      ],
      answer: 1,
      explanation: 'Chapter 2 notes banks’ reluctance to fund startups alongside high borrowing costs.',
      source: 'Ch. 2: Difficulties of Accessing Funds',
    },
    {
      id: 'ent-a-m2-03',
      moduleId: 'm2',
      type: 'example',
      question: 'Which Nigerian agencies are cited in Chapter 2 as sources of bureaucratic bottlenecks and high licensing costs for small businesses?',
      options: ['NASA and CERN', 'CAC and NAFDAC', 'FIFA and CAF', 'WHO and UNESCO'],
      answer: 1,
      explanation: 'Chapter 2 specifically highlights double taxation, levies, and bureaucratic bottlenecks at agencies like CAC and NAFDAC.',
      source: 'Ch. 2: Lack of Government Support',
    },
    {
      id: 'ent-a-m2-04',
      moduleId: 'm2',
      type: 'comparison',
      question: 'Among Nigeria, Egypt, Ghana, Kenya, and South Africa in Chapter 2, which country had the most conducive economic environment?',
      options: ['Ghana', 'Kenya', 'South Africa', 'Egypt'],
      answer: 2,
      explanation: 'South Africa led on per-capita demand capacity, lowest inflation/interest rates, domestic private credit, and capital market depth.',
      source: 'Ch. 2: Africa Comparison',
    },
    {
      id: 'ent-a-m2-05',
      moduleId: 'm2',
      type: 'fact',
      question: 'Between 2013 and 2020, which positive business-environment improvement did Nigeria record in Chapter 2?',
      options: [
        'Cost of starting a business (% of income per capita) dropped by about 5.5 percentage points',
        'Inflation dropped permanently to 0%',
        'Power outages were completely eliminated in 2014',
        'All business taxes were abolished',
      ],
      answer: 0,
      explanation: 'Chapter 2 highlights a ~5.5 percentage point drop in the cost of starting a business alongside marginal governance gains.',
      source: 'Ch. 2: 2013–2020 Assessment',
    },

    // ==================== CH 3 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m3-01',
      moduleId: 'm3',
      type: 'definition',
      question: 'What is the primary purpose of a Feasibility Study before launching a venture?',
      options: [
        'To test objectively whether a business idea is technically, financially, and commercially viable before heavy investment',
        'To register trademarks after five years of trading',
        'To replace employee payslips',
        'To advertise discounts on social media',
      ],
      answer: 0,
      explanation: 'A feasibility study evaluates technical, market, legal, and financial viability before committing full capital.',
      source: 'Ch. 3: Feasibility Study',
    },
    {
      id: 'ent-a-m3-02',
      moduleId: 'm3',
      type: 'contrast',
      question: 'What distinguishes Primary Research from Secondary Research in Chapter 3?',
      options: [
        'Primary research is collected directly by the analyst/entrepreneur; secondary research uses already published data',
        'Primary research is always copied from Wikipedia; secondary research uses field interviews',
        'Secondary research is illegal in Nigeria',
        'Both terms refer strictly to bank loans',
      ],
      answer: 0,
      explanation: 'Primary research is gathered firsthand by the researcher (surveys/interviews); secondary research relies on existing published sources.',
      source: 'Ch. 3: Market Research',
    },
    {
      id: 'ent-a-m3-03',
      moduleId: 'm3',
      type: 'concept',
      question: 'Which aspect of a feasibility study examines startup capital, cash-flow projections, break-even, NPV, and payback period?',
      options: ['Financial Feasibility', 'Historical Feasibility', 'Cultural Feasibility', 'Aesthetic Feasibility'],
      answer: 0,
      explanation: 'Financial feasibility tests capital needs, profitability, break-even, NPV, IRR, and payback.',
      source: 'Ch. 3: Financial Feasibility',
    },
    {
      id: 'ent-a-m3-04',
      moduleId: 'm3',
      type: 'contrast',
      question: 'Which comes FIRST in the entrepreneurial process: a Feasibility Study or a Business Plan?',
      options: [
        'Feasibility Study — to prove viability before writing the Business Plan for execution and funding',
        'Business Plan — written before knowing if any customer exists',
        'Neither is needed for startups',
        'Both are written only after closing the business',
      ],
      answer: 0,
      explanation: 'Feasibility comes first to decide IF the idea works; the Business Plan follows to map HOW to build and fund it.',
      source: 'Ch. 3: Feasibility vs Business Plan',
    },
    {
      id: 'ent-a-m3-05',
      moduleId: 'm3',
      type: 'concept',
      question: 'Technical feasibility in a feasibility report primarily assesses:',
      options: [
        'Machinery, production process, raw materials, plant location, utilities, and capacity',
        'Only employee birthday parties',
        'Newspaper editorial opinions',
        'Stock exchange dividends from unrelated banks',
      ],
      answer: 0,
      explanation: 'Technical/operational feasibility evaluates equipment, location, raw materials, technology, and operational capacity.',
      source: 'Ch. 3: Technical Feasibility',
    },

    // ==================== CH 4 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m4-01',
      moduleId: 'm4',
      type: 'concept',
      question: 'Why does Chapter 4 argue that Nigeria needs economic diversification through innovation?',
      options: [
        'Because heavy reliance on oil & gas exposes revenue and graduate employment to global oil-price shocks',
        'Because agriculture and technology cannot generate jobs',
        'Because Nigeria has zero youth population',
        'Because all graduates already have civil service jobs',
      ],
      answer: 0,
      explanation: 'Volatility in global oil prices makes diversification into agriculture, manufacturing, tech, and services essential for job creation.',
      source: 'Ch. 4: Introduction',
    },
    {
      id: 'ent-a-m4-02',
      moduleId: 'm4',
      type: 'concept',
      question: 'Which sectors are highlighted in Chapter 4 as prime targets for innovation-led graduate employment?',
      options: [
        'Agriculture, manufacturing, technology, and services',
        'Only oil-rig drilling',
        'Manual typewriting only',
        'Unproductive rent-seeking only',
      ],
      answer: 0,
      explanation: 'Chapter 4 points to agriculture, manufacturing, technology, and services as key non-oil job engines.',
      source: 'Ch. 4: Economic Diversification',
    },
    {
      id: 'ent-a-m4-03',
      moduleId: 'm4',
      type: 'contrast',
      question: 'In Chapter 4, how do productive ventures compare with unproductive ventures?',
      options: [
        'Productive ventures create real goods, jobs, and long-term economic value, whereas unproductive ventures are counterproductive to society',
        'Unproductive ventures build more factories',
        'Both create equal social benefits',
        'Productive ventures avoid innovation entirely',
      ],
      answer: 0,
      explanation: 'Chapter 4 concludes productive entrepreneurial ventures offer far greater medium- and long-term benefits to economy and society.',
      source: 'Ch. 4: Productive Entrepreneurship',
    },
    {
      id: 'ent-a-m4-04',
      moduleId: 'm4',
      type: 'concept',
      question: 'How does technological and digital innovation improve Nigerian graduate employability?',
      options: [
        'By lowering startup barriers and equipping youths for digital entrepreneurship and high-demand tech roles',
        'By banning graduates from using smartphones',
        'By eliminating all remote work opportunities',
        'By replacing practical skills with memorization alone',
      ],
      answer: 0,
      explanation: 'Digital skills and tech innovation empower graduates to build scalable ventures or secure modern employment.',
      source: 'Ch. 4: Innovation & Employability',
    },
    {
      id: 'ent-a-m4-05',
      moduleId: 'm4',
      type: 'concept',
      question: 'What role do University Technical & Entrepreneurship Centres (like Unilorin TEC) play in graduate employability?',
      options: [
        'Bridging academic theory with practical enterprise skills, incubation, and venture creation',
        'Discouraging students from starting small businesses',
        'Only issuing library cards',
        'Canceling all skill acquisition programs',
      ],
      answer: 0,
      explanation: 'TEC programs build practical entrepreneurial capability alongside degree studies to reduce graduate unemployment.',
      source: 'Ch. 4 & Preface',
    },

    // ==================== CH 5 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m5-01',
      moduleId: 'm5',
      type: 'definition',
      question: 'Under the Central Bank of Nigeria (CBN, 2013) definition adopted in Chapter 5, an SME has base capital (excluding land) and staff strength of:',
      options: [
        '₦5 million to ₦500 million, and 11 to 200 staff',
        '₦10,000 to ₦50,000, and 1 to 2 staff',
        'Over ₦50 billion, and 10,000+ staff',
        '₦100,000 to ₦500,000, and 500 staff',
      ],
      answer: 0,
      explanation: 'CBN (2013) defines SMEs in Nigeria as enterprises with base capital between ₦5M and ₦500M (excluding land) and 11–200 employees.',
      source: 'Ch. 5: SME Marketing',
    },
    {
      id: 'ent-a-m5-02',
      moduleId: 'm5',
      type: 'concept',
      question: 'In matching the 4Ps of Marketing to the 4Cs (Lauterborn, 1990), "Promotion" corresponds to:',
      options: ['Customer Solution', 'Cost to Consumer', 'Communication', 'Convenience'],
      answer: 2,
      explanation: 'Product = Customer solution; Price = Cost; Promotion = Communication; Place = Convenience.',
      source: 'Ch. 5: 4Ps and 4Cs',
    },
    {
      id: 'ent-a-m5-03',
      moduleId: 'm5',
      type: 'concept',
      question: 'Why is Idea Validation critical before launching a new product into the market?',
      options: [
        'Because having a creative idea alone does not guarantee commercial demand or customer willingness to pay',
        'Because all ideas automatically succeed without market checks',
        'To avoid talking to potential customers',
        'To spend the entire budget before testing demand',
      ],
      answer: 0,
      explanation: 'Chapter 5 emphasizes testing commercial tendencies and risks early because any unvalidated idea can fail regardless of effort.',
      source: 'Ch. 5: Introduction & Idea Validation',
    },
    {
      id: 'ent-a-m5-04',
      moduleId: 'm5',
      type: 'concept',
      question: 'In the 4Ps vs. 4Cs mapping, which "P" represents "Convenience / Accessibility" of the product to consumers?',
      options: ['Product', 'Price', 'Place', 'Promotion'],
      answer: 2,
      explanation: 'Place offers convenience and accessibility so customers can easily reach and buy the product.',
      source: 'Ch. 5: 4Ps and 4Cs',
    },
    {
      id: 'ent-a-m5-05',
      moduleId: 'm5',
      type: 'fact',
      question: 'According to Udechukwu (2003) cited in Chapter 5, what are the two commonest ownership forms of SMEs?',
      options: [
        'Sole proprietorships or partnerships',
        'Multinational conglomerates and central banks',
        'State monopolies and ministries',
        'Public stock exchanges only',
      ],
      answer: 0,
      explanation: 'Udechukwu (2003) notes the commonest feature of SMEs is that they are sole proprietorships or partnerships.',
      source: 'Ch. 5: SME Marketing',
    },

    // ==================== CH 6 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m6-01',
      moduleId: 'm6',
      type: 'definition',
      question: 'In Chapter 6 (Prof. A. S. Kasum), what is Planning fundamentally defined as?',
      options: [
        'Deciding what to do and how to do it, including setting objectives and selecting strategies and actions',
        'Reacting randomly after a business fails',
        'Hiring staff without setting targets',
        'Spending capital before estimating expenses',
      ],
      answer: 0,
      explanation: 'Planning is establishing objectives and formulating/selecting policies, strategies, tactics, and actions beforehand.',
      source: 'Ch. 6: Introduction',
    },
    {
      id: 'ent-a-m6-02',
      moduleId: 'm6',
      type: 'concept',
      question: 'Which two broad types of planning are distinguished by Shapiro (2001) in Chapter 6?',
      options: [
        'Strategic planning (big picture) and Operational/Action planning (day-to-day execution)',
        'Past planning and Unplanned guessing',
        'Tax evasion and Cash hoarding',
        'Hardware planning and Thermal planning',
      ],
      answer: 0,
      explanation: 'Shapiro (2001) distinguishes Strategic planning (framework/big picture) from Business/Action/Operational planning.',
      source: 'Ch. 6: Types of Planning',
    },
    {
      id: 'ent-a-m6-03',
      moduleId: 'm6',
      type: 'concept',
      question: 'Under Litman’s (2013) Planning Principles, what does "Integrated" mean?',
      options: [
        'Individual short-term decisions support long-term strategic goals',
        'Only the CEO sees the plan in secret',
        'No costs or timelines are estimated',
        'Steps are ordered randomly',
      ],
      answer: 0,
      explanation: 'Litman’s Integrated principle ensures short-term operational decisions align with strategic long-term goals.',
      source: 'Ch. 6: Planning Principles',
    },
    {
      id: 'ent-a-m6-04',
      moduleId: 'm6',
      type: 'concept',
      question: 'Under the "Personnel for Running the Business" section of a business plan (Ch. 6), what must an entrepreneur include alongside names, positions, and salaries?',
      options: [
        'A contingency plan in case key personnel cannot work due to illness or injury',
        'Personal family recipes',
        'Competitors’ private bank PINs',
        'Only past secondary school grades',
      ],
      answer: 0,
      explanation: 'Chapter 6 specifically requires stating key personnel, future team needs, AND a contingency plan for illness or injury.',
      source: 'Ch. 6: Business Plan Sections',
    },
    {
      id: 'ent-a-m6-05',
      moduleId: 'm6',
      type: 'concept',
      question: 'According to Shapiro (2001), why does planning help when resources are limited?',
      options: [
        'It allows the firm to focus scarce resources on actions that yield the greatest benefit',
        'It duplicates spending across every department',
        'It hides intentions from team members',
        'It eliminates the need for goals',
      ],
      answer: 0,
      explanation: 'Planning guides prioritization so limited capital and time target the highest-impact business activities.',
      source: 'Ch. 6: Importance of Planning',
    },

    // ==================== CH 7 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m7-01',
      moduleId: 'm7',
      type: 'definition',
      question: 'When is a business considered profitable according to Basic Accounting Records in Chapter 7?',
      options: [
        'When its income exceeds its expenses',
        'When its expenses exceed its income',
        'When it borrows maximum bank overdrafts',
        'When it keeps zero books of account',
      ],
      answer: 0,
      explanation: 'A business reports profit when income exceeds expenses, and a loss when expenses outgrow income.',
      source: 'Ch. 7: Basic Accounting Records',
    },
    {
      id: 'ent-a-m7-02',
      moduleId: 'm7',
      type: 'concept',
      question: 'Which global framework guides financial statement preparation for worldwide comparability in Chapter 7?',
      options: [
        'International Financial Reporting Standards (IFRS)',
        'Hypertext Transfer Protocol (HTTP)',
        'Domain Name System (DNS)',
        'Simple Mail Transfer Protocol (SMTP)',
      ],
      answer: 0,
      explanation: 'International Financial Reporting Standards (IFRS) ensure financial statements follow globally comparable rules.',
      source: 'Ch. 7: Basic Accounting Records',
    },
    {
      id: 'ent-a-m7-03',
      moduleId: 'm7',
      type: 'concept',
      question: 'What is "Debt Factoring" in Chapter 7?',
      options: [
        'Turning over responsibility for collecting trade debts to a specialist agent (factor) who may also insure bad debts and advance cash',
        'Writing off every customer invoice without collecting',
        'Selling company machinery at scrap value',
        'Registering a business name at CAC',
      ],
      answer: 0,
      explanation: 'Debt factoring transfers debt collection/sales-ledger management to a factor for a fee and optional early cash advance.',
      source: 'Ch. 7: Factoring of Debt',
    },
    {
      id: 'ent-a-m7-04',
      moduleId: 'm7',
      type: 'contrast',
      question: 'Which financial statement is prepared specifically by firms that PRODUCE the goods they sell, rather than pure buy-and-sell traders?',
      options: [
        'Statement of manufacturing, profit or loss and other comprehensive income',
        'Petty cash voucher only',
        'Personal bank deposit slip',
        'Attendance register',
      ],
      answer: 0,
      explanation: 'Manufacturing enterprises prepare the Statement of manufacturing, profit or loss and other comprehensive income.',
      source: 'Ch. 7: Financial Statements',
    },
    {
      id: 'ent-a-m7-05',
      moduleId: 'm7',
      type: 'concept',
      question: 'Which institutions are designated in Chapter 7 to provide LONG-TERM business borrowings rather than short-term overdrafts?',
      options: ['Development banks', 'Corner grocery shops', 'Social media influencers', 'Primary schools'],
      answer: 0,
      explanation: 'Chapter 7 notes commercial banks handle short/medium term while development banks provide long-term borrowings.',
      source: 'Ch. 7: Sources of Finance',
    },

    // ==================== CH 8 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m8-01',
      moduleId: 'm8',
      type: 'contrast',
      question: 'What is the core difference between Recruitment and Selection in HRM?',
      options: [
        'Recruitment attracts a pool of qualified applicants; Selection screens and picks the best candidate for the job',
        'Selection happens before anyone applies',
        'Recruitment is firing unproductive workers',
        'Both terms mean paying monthly salaries',
      ],
      answer: 0,
      explanation: 'Recruitment generates applicants, while Selection evaluates and chooses the candidate matching job standards.',
      source: 'Ch. 8: Recruitment & Selection',
    },
    {
      id: 'ent-a-m8-02',
      moduleId: 'm8',
      type: 'concept',
      question: 'Why is Background Investigation important before making a final job offer?',
      options: [
        'To confirm the applicant’s work record, references, and educational claims and protect the business from fraud/losses',
        'To delay hiring without any reason',
        'To replace all interviews permanently',
        'To avoid signing an employment letter',
      ],
      answer: 0,
      explanation: 'Background checks verify past employment, references, and academic credentials to safeguard the enterprise from losses.',
      source: 'Ch. 8: Background Investigation',
    },
    {
      id: 'ent-a-m8-03',
      moduleId: 'm8',
      type: 'concept',
      question: 'Why are candidates sent for a Physical / Medical Examination before a final job offer in Chapter 8?',
      options: [
        'To verify physical fitness, health status, and alignment with the job’s physical requirements',
        'To test accounting knowledge',
        'To collect bank BVN numbers',
        'To replace technical skills tests',
      ],
      answer: 0,
      explanation: 'Pre-offer physical examinations verify fitness, health status, and compatibility with job requirements.',
      source: 'Ch. 8: Physical Examination',
    },
    {
      id: 'ent-a-m8-04',
      moduleId: 'm8',
      type: 'concept',
      question: 'According to Sudha (2009) in Chapter 8, what are the TWO key characteristics of an effective Performance Appraisal?',
      options: ['Systematic and Objective', 'Random and Biased', 'Secret and Punitive', 'Annual-only and Unrecorded'],
      answer: 0,
      explanation: 'Sudha (2009) explains appraisals must be Systematic (uniform, scheduled) and Objective (precise, free of bias).',
      source: 'Ch. 8: Performance Appraisal',
    },
    {
      id: 'ent-a-m8-05',
      moduleId: 'm8',
      type: 'concept',
      question: 'How should workplace discipline and penalties be applied according to Prof. Umar Gunu in Chapter 8?',
      options: [
        'Rules and penalties must be clearly spelt out beforehand and applied uniformly to all staff without favoritism',
        'Penalties should be invented privately for junior staff only',
        'Senior staff should be exempt from all rules',
        'Rules should be kept secret until someone is fired',
      ],
      answer: 0,
      explanation: 'Boundaries and sanctions must be clear to every worker and applied uniformly ("not different strokes for different folks").',
      source: 'Ch. 8: Workplace Discipline',
    },

    // ==================== CH 9 (5 Qs — SET A) ====================
    {
      id: 'ent-a-m9-01',
      moduleId: 'm9',
      type: 'definition',
      question: 'How is Electronic Commerce (e-commerce) defined in Chapter 9?',
      options: [
        'Trading of goods and services over the Internet using information technology infrastructures',
        'Selling items exclusively inside physical markets with cash only',
        'Printing paper catalogs without any network',
        'Manufacturing electrical wires offline',
      ],
      answer: 0,
      explanation: 'E-commerce is trading goods and services over the Internet using IT infrastructure.',
      source: 'Ch. 9: Introduction',
    },
    {
      id: 'ent-a-m9-02',
      moduleId: 'm9',
      type: 'classification',
      question: 'Which e-commerce model allows individual consumers to post items (like used cars or phones) for other consumers to buy?',
      options: ['B2B (Business-to-Business)', 'C2C (Consumer-to-Consumer)', 'G2B (Government-to-Business)', 'B2G (Business-to-Government)'],
      answer: 1,
      explanation: 'Consumer-to-Consumer (C2C) lets consumers trade assets and products directly with other consumers on a platform.',
      source: 'Ch. 9: Section 9.3.4',
    },
    {
      id: 'ent-a-m9-03',
      moduleId: 'm9',
      type: 'classification',
      question: 'Using an online government portal to obtain passports, business registration, or birth certificates is an example of:',
      options: ['G2C (Government-to-Citizen)', 'C2C', 'B2B', 'B2C'],
      answer: 0,
      explanation: 'G2C (Government-to-Citizen) delivers public services like business registration, passports, and certificates online.',
      source: 'Ch. 9: Section 9.3.7',
    },
    {
      id: 'ent-a-m9-04',
      moduleId: 'm9',
      type: 'concept',
      question: 'In e-commerce security (Section 9.6), which requirement verifies the true identity of a communicating user or system?',
      options: ['Authentication', 'Availability', 'Advertising', 'Discounting'],
      answer: 0,
      explanation: 'Authentication verifies the claimed identity of users or systems so imposters cannot gain unauthorized access.',
      source: 'Ch. 9: Security Requirements',
    },
    {
      id: 'ent-a-m9-05',
      moduleId: 'm9',
      type: 'technology',
      question: 'In Asymmetric (Public-Key) Cryptography, if data is encrypted using the receiver’s PUBLIC key, which key decrypts it?',
      options: [
        'The receiver’s corresponding secret PRIVATE key',
        'Anyone’s email address',
        'The same public key on any stranger’s phone',
        'No key is needed',
      ],
      answer: 0,
      explanation: 'Data encrypted with a public key can only be decrypted using the owner’s corresponding secret private key (e.g., RSA, ECC, ElGamal).',
      source: 'Ch. 9: Asymmetric Cryptography',
    },
  ],
};

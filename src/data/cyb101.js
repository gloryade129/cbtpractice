export const cyb101Course = {
  id: 'cyb101',
  code: 'CYB 101',
  title: 'Fundamentals of Computer Security',
  lecturers: 'Prof. Oluwakemi C. Abikoye (Modules 1–3 Detailed Exam Pack)',
  driveUrl: '',
  driveLabel: 'CYB 101 Full Handout PDF (Built-in Reader)',
  mockCount: 45,
  mockMinutes: 25,
  masteryThreshold: 85,
  questionSetLabels: {
    a: 'Set A — Foundational (Easy)',
    aShort: 'Set A (Easy)',
    b: 'Set B — Intermediate / German Precision',
    bShort: 'Set B (German / Med)',
    c: 'Set C — Hard / Exam Scenarios & Traps',
    cShort: 'Set C (Hard)',
  },
  modules: [
    {
      id: 'm1',
      number: 1,
      shortTitle: 'Information Security',
      title: 'Module 1: Fundamentals of Information Security',
      subtitle:
        'Information as an asset, WW1/WW2 & Alan Turing, CIA Triad, 6 importance pillars, and 6 security domains.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Core Definition:</strong> Generally, <strong>information</strong> is the result of mental activity transmitted through media. In ICT, information is the result of processing, manipulating, and organizing raw <strong>data</strong> (a collection of facts). In <strong>Information Security</strong>, information is treated as an <strong>“asset”</strong> — something of value that must be protected. Broadly, Information Security protects information and its critical elements (including the systems and hardware that store, process, and transmit it — whether physical or digital) from unauthorized access, use, disclosure, disruption, modification, inspection, recording, or destruction to guarantee <strong>Confidentiality, Integrity, and Availability</strong>.
        </div>

        <h3>1. Historical Roots &amp; The Three Pillars</h3>
        <ul>
          <li><strong>WW1 &amp; WW2 Classification:</strong> During the <strong>First World War</strong>, a multi-tier Classification System was created based on information sensitivity. At the start of the <strong>Second World War</strong>, this system was formally aligned.</li>
          <li><strong>Alan Turing &amp; Enigma:</strong> <strong>Alan Turing</strong> successfully decrypted the <strong>Enigma Machine</strong> used by Germany to encrypt wartime communications — showing early on how cryptography underpins information security.</li>
          <li><strong>Three Organizational Pillars:</strong> Effective information security is multidisciplinary, balancing <strong>People</strong> (training, skills, resources), <strong>Processes</strong> (policies, governance, IT audits), and <strong>Technology</strong> (tools/controls supporting people and processes) without blocking organizational productivity.</li>
          <li><strong>Scope Across Research Fields:</strong> Covers physical records, social media profiles, mobile phone data, biometrics, Cryptography, Mobile Computing, Cyber Forensics, and Online Social Media.</li>
        </ul>

        <div class="svg-diagram-box">
          <svg viewBox="0 0 680 215" width="100%" style="max-width:660px;display:block;margin:0 auto;">
            <rect x="20" y="18" width="200" height="178" rx="14" fill="#eef2ff" stroke="#4f46e5" stroke-width="2"/>
            <text x="120" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#3730a3">CONFIDENTIALITY</text>
            <text x="120" y="72" text-anchor="middle" font-size="11.5" fill="#334155">Prevent unauthorized reading</text>
            <text x="120" y="90" text-anchor="middle" font-size="11.5" fill="#334155">or copying of data.</text>
            <text x="120" y="122" text-anchor="middle" font-size="11" font-weight="700" fill="#4338ca">Key Examples:</text>
            <text x="120" y="140" text-anchor="middle" font-size="11" fill="#475569">Banks, medical &amp; tax records,</text>
            <text x="120" y="156" text-anchor="middle" font-size="11" fill="#475569">research data, credit cards.</text>
            <text x="120" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#dc2626">Breach = Loss of Confidentiality</text>

            <rect x="240" y="18" width="200" height="178" rx="14" fill="#ecfeff" stroke="#0f766e" stroke-width="2"/>
            <text x="340" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#115e59">INTEGRITY</text>
            <text x="340" y="72" text-anchor="middle" font-size="11.5" fill="#334155">Prevent unexpected or</text>
            <text x="340" y="90" text-anchor="middle" font-size="11.5" fill="#334155">unauthorized modification.</text>
            <text x="340" y="122" text-anchor="middle" font-size="11" font-weight="700" fill="#0f766e">Key Examples:</text>
            <text x="340" y="140" text-anchor="middle" font-size="11" fill="#475569">EFT bank transfers, air traffic</text>
            <text x="340" y="156" text-anchor="middle" font-size="11" fill="#475569">control, financial accounting.</text>
            <text x="340" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#dc2626">Tamper/Error = Loss of Integrity</text>

            <rect x="460" y="18" width="200" height="178" rx="14" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/>
            <text x="560" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#9a3412">AVAILABILITY</text>
            <text x="560" y="72" text-anchor="middle" font-size="11.5" fill="#334155">Ensure authorized users get</text>
            <text x="560" y="90" text-anchor="middle" font-size="11.5" fill="#334155">timely, uninterrupted access.</text>
            <text x="560" y="122" text-anchor="middle" font-size="11" font-weight="700" fill="#c2410c">Key Examples:</text>
            <text x="560" y="140" text-anchor="middle" font-size="11" fill="#475569">Airline flight schedules,</text>
            <text x="560" y="156" text-anchor="middle" font-size="11" fill="#475569">online inventory &amp; portals.</text>
            <text x="560" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#dc2626">Outage/Erase = Loss of Availability</text>
          </svg>
          <div class="svg-caption">The CIA Triad — the three foundational attributes balanced by effective Information Security policy.</div>
        </div>

        <h3>2. Six Reasons Information Security Is Important</h3>
        <ol>
          <li><strong>Improved Security:</strong> Classifying sensitive data helps organizations protect critical assets from unauthorized disclosure.</li>
          <li><strong>Regulatory Compliance:</strong> Standards such as <strong>HIPAA</strong> (healthcare) and <strong>PCI-DSS</strong> (payment cards) legally mandate classification and data protection.</li>
          <li><strong>Improved Efficiency:</strong> Labeling data lets staff quickly apply the right handling and access rules without guesswork.</li>
          <li><strong>Better Risk Management:</strong> Knowing breach impacts allows focused resource allocation and stronger incident response planning.</li>
          <li><strong>Cost Savings:</strong> Applying strict controls only where needed prevents overspending on low-sensitivity data.</li>
          <li><strong>Improved Incident Response:</strong> Clear asset criticality speeds up containment and recovery when incidents strike.</li>
        </ol>

        <h3>3. Six Types / Layers of Information Security (Units 1.4 &amp; 2)</h3>
        <table class="study-table">
          <thead><tr><th>Security Type</th><th>Primary Focus</th><th>Key Controls / Tools</th></tr></thead>
          <tbody>
            <tr><td><strong>1. Physical Security</strong></td><td>Physical hardware, data centers, facilities, storage media from theft, fire, forced entry.</td><td>Locks, CCTV surveillance, security guards, facility access controls.</td></tr>
            <tr><td><strong>2. Network Security</strong></td><td>Protecting computer networks &amp; traffic from unsanctioned access, misuse, or DoS.</td><td>Firewalls, Intrusion Detection Systems (IDS), VPNs, encryption protocols.</td></tr>
            <tr><td><strong>3. Application Security</strong></td><td>Securing apps &amp; software across SDLC (design, build, deploy, maintain).</td><td>Code review, penetration testing, security testing, secure coding.</td></tr>
            <tr><td><strong>4. Endpoint / Computer Security</strong></td><td>Protecting user devices (PCs, laptops, phones) from malware &amp; breaches.</td><td>Antivirus, Endpoint Detection &amp; Response (EDR), MDM, endpoint encryption.</td></tr>
            <tr><td><strong>5. Cloud Security</strong></td><td>Securing data, apps &amp; infra on AWS, Azure, Google Cloud under <em>shared responsibility</em>.</td><td>Strong authentication, encryption, access control, cloud monitoring.</td></tr>
            <tr><td><strong>6. Data Security</strong></td><td>Protecting data directly (in transit &amp; at rest) regardless of location; GDPR / EU Cybersecurity Act.</td><td>Encryption, access controls, data masking, Data Loss Prevention (DLP).</td></tr>
          </tbody>
        </table>

        <div class="handwritten-alert">
          <strong>Key Exam Contrast — Data Security vs. Information Security:</strong><br/>
          1. <strong>Scope:</strong> <em>Information Security</em> protects information in all forms (digital, physical paper, spoken) along with the systems housing it; <em>Data Security</em> focuses specifically on digital/stored data files in transit or at rest.<br/>
          2. <strong>Core Controls:</strong> <em>Data Security</em> centers on encryption, data masking, and DLP; <em>Information Security</em> combines People, Processes, and Technology (classification policies, physical security, audits).<br/>
          3. <strong>Goal Orientation:</strong> <em>Information Security</em> aligns security with overall organizational asset value &amp; mission; <em>Data Security</em> ensures strict CIA &amp; privacy compliance (GDPR/HIPAA) on every data store.
        </div>

        <div class="note-callout">
          <strong>Full Semester Syllabus Map (Modules 1–9):</strong> Modules 1–3 cover Week 1–5 (InfoSec, Computer Security &amp; Threats, Cyber Security &amp; Attacks — covered in full below for your test). Later modules (4–9) expand into Access Control, Security Models, Cryptography (Substitution/Transposition), Steganography, E-mail &amp; Web Security, Biometrics, Firewalls &amp; IPsec.
        </div>
      `,
    },
    {
      id: 'm2',
      number: 2,
      shortTitle: 'Computer Security & Risk',
      title: 'Module 2: Computer Security Basics, Threats, Vulnerabilities & Risk',
      subtitle:
        'Automated information systems, 5 essentials, 4 core types (TPM), 3-2-1 backup, Threat/Vulnerability/Exploit/Risk formula.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Core Definition:</strong> <strong>Computer Security</strong> is the process of preventing or detecting unauthorized use of a computer — formally defined as the protection afforded to an <strong>automated information system</strong> (covering <em>hardware, software, firmware, information/data, and telecommunications</em>) to preserve Integrity, Availability, and Confidentiality.
        </div>

        <h3>1. Computer Security vs. Information Security &amp; Internet Privacy</h3>
        <ul>
          <li><strong>Scope Boundary:</strong> <strong>Computer Security</strong> operates within the boundary of physical/digital machines, devices, and their software networks against digital attacks; <strong>Information Security</strong> is broader, protecting information in <em>any</em> format (digital, paper, spoken).</li>
          <li><strong>Internet Privacy Reality:</strong> Once you use the Internet (signing up for accounts, online shopping, or social media), activities are rarely private. Registration data is often saved and can be legally or illegally sold to marketing firms; HTTPS banking helps prevent identity theft, yet no system is foolproof.</li>
        </ul>

        <h3>2. Essentials of Computer Security &amp; Core Defense Layers</h3>
        <ol>
          <li><strong>Supports the Mission:</strong> Security is a <em>means to an end</em>, not an end in itself — in a private firm it supports profit; in a public agency it supports citizen service.</li>
          <li><strong>Cost-Effective:</strong> Controls must be proportionate — their cost should not exceed expected benefits/asset value.</li>
          <li><strong>Explicit Responsibilities &amp; Accountability:</strong> Owners, providers, and users must have written accountability (though public dissemination systems without user login cannot track individuals).</li>
          <li><strong>Integral Element of Sound Management:</strong> Managers must actively weigh residual risk and control costs like any other business asset.</li>
        </ol>

        <table class="study-table">
          <thead><tr><th>4 Core Computer Security Types</th><th>How Each Layer Defends the System</th></tr></thead>
          <tbody>
            <tr><td><strong>Hardware Security</strong></td><td>Protects physical components from tampering or theft; uses motherboard chips like <strong>TPM (Trusted Platform Module)</strong> to store cryptographic keys &amp; verify boot integrity. Without hardware security, attackers with physical access bypass software controls.</td></tr>
            <tr><td><strong>Software &amp; App Security</strong></td><td>Eliminates coding bugs, logic flaws, and outdated dependencies across apps/OS via <strong>static &amp; dynamic testing</strong> throughout the SDLC.</td></tr>
            <tr><td><strong>Network &amp; Comm Security</strong></td><td>Protects data in transit via <strong>VPNs</strong>, segmented internal subnets, and port monitoring to stop interception &amp; lateral movement.</td></tr>
            <tr><td><strong>Cloud &amp; Info Security</strong></td><td>Applies strong encryption (e.g., AES) to remote cloud storage under the <strong>Shared Responsibility Model</strong> (provider secures infrastructure; customer configures access &amp; protects data).</td></tr>
          </tbody>
        </table>

        <h3>3. Protection Methods &amp; The 3-2-1 Backup Strategy (Weeks 2–3)</h3>
        <ul>
          <li><strong>Four Protection Methods:</strong> (1) <em>Patch &amp; Update OS/Software automatically</em> to close known exploit windows, (2) <em>Modern Antivirus / EDR</em> using behavioral monitoring &amp; cloud intelligence to catch unknown malware, (3) <em>Strong Passwords + MFA</em> (hardware tokens or mobile codes), (4) <em>Firewalls &amp; Network Boundaries</em> blocking unsafe ports.</li>
          <li><strong>3-2-1 Backup Strategy (Disaster &amp; Ransomware Recovery):</strong> Keep <strong>3 copies</strong> of critical data (1 primary + 2 backups), on <strong>2 different media types</strong> (e.g., local server drive + external tape/disk), with <strong>1 copy stored offsite</strong> (remote or air-gapped cloud).</li>
          <li><strong>Physical &amp; Awareness Habits:</strong> Lock server rooms with CCTV/badges/biometrics, bolt workstations, block unauthorized USB ports, and run regular phishing/awareness training.</li>
        </ul>

        <h3>4. The Security Assessment Chain: Threat, Vulnerability, Exploit &amp; Risk (Unit 4)</h3>
        <div class="svg-diagram-box">
          <svg viewBox="0 0 680 155" width="100%" style="max-width:660px;display:block;margin:0 auto;">
            <rect x="14" y="28" width="142" height="94" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
            <text x="85" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#991b1b">THREAT</text>
            <text x="85" y="76" text-anchor="middle" font-size="11" fill="#334155">Potential cause of harm</text>
            <text x="85" y="92" text-anchor="middle" font-size="11" fill="#334155">(hacker, fire, insider,</text>
            <text x="85" y="108" text-anchor="middle" font-size="11" fill="#334155">malware, phishing)</text>

            <text x="169" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#475569">×</text>

            <rect x="184" y="28" width="146" height="94" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
            <text x="257" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#92400e">VULNERABILITY</text>
            <text x="257" y="76" text-anchor="middle" font-size="11" fill="#334155">Flaw or weakness</text>
            <text x="257" y="92" text-anchor="middle" font-size="11" fill="#334155">(unpatched RCE, SQLi,</text>
            <text x="257" y="108" text-anchor="middle" font-size="11" fill="#334155">weak password, defaults)</text>

            <text x="343" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#475569">→</text>

            <rect x="358" y="28" width="142" height="94" rx="12" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
            <text x="429" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#5b21b6">EXPLOIT</text>
            <text x="429" y="76" text-anchor="middle" font-size="11" fill="#334155">Code/method that triggers</text>
            <text x="429" y="92" text-anchor="middle" font-size="11" fill="#334155">flaw (Remote, Local,</text>
            <text x="429" y="108" text-anchor="middle" font-size="11" fill="#334155">PrivEsc, Web, Memory)</text>

            <text x="513" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#475569">=</text>

            <rect x="528" y="28" width="138" height="94" rx="12" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
            <text x="597" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#166534">RISK</text>
            <text x="597" y="76" text-anchor="middle" font-size="11" fill="#334155">Likelihood × Impact on</text>
            <text x="597" y="92" text-anchor="middle" font-size="11" fill="#334155">Asset Value (Low, Med,</text>
            <text x="597" y="108" text-anchor="middle" font-size="11" fill="#334155">High, Critical)</text>
          </svg>
          <div class="svg-caption">Core Risk Formula from Unit 4.1.3: Risk = Threat × Vulnerability × Asset Value (verified by ethical hackers using controlled exploits).</div>
        </div>

        <table class="study-table">
          <thead><tr><th>Concept</th><th>Subtypes / Examples in CYB 101</th></tr></thead>
          <tbody>
            <tr><td><strong>5 Threat Types</strong></td><td><strong>Malware</strong> (ransomware, trojans, worms, spyware, rootkits); <strong>Network-Based</strong> (DDoS, ARP spoofing, DNS poisoning, sniffing, session hijacking); <strong>Phishing</strong>; <strong>Insider</strong> (privilege misuse, credential sharing); <strong>Physical</strong> (theft, fire, flood, power outage, sabotage).</td></tr>
            <tr><td><strong>4 Vulnerability Sources</strong></td><td><strong>Software</strong> (buffer overflow, SQLi, XSS, RCE, integer overflow); <strong>Configuration</strong> (default creds, open admin ports, unrestricted file permissions); <strong>OS</strong> (missing updates, unsupported OS, kernel flaws); <strong>Network</strong> (unencrypted protocols, weak Wi-Fi encryption, exposed admin UI).</td></tr>
            <tr><td><strong>5 Exploit Types</strong></td><td><strong>Remote</strong> (over network, no physical access); <strong>Local</strong> (needs existing account/access); <strong>Privilege Escalation</strong> (gain higher rights); <strong>Web App</strong> (SQLi, XSS, command injection, directory traversal); <strong>Memory Corruption</strong> (buffer overflow, heap corruption, use-after-free).</td></tr>
            <tr><td><strong>Real-World Worked Cases</strong></td><td><strong>1. Unpatched Server:</strong> Scanner (Threat) → Old server w/ RCE bug (Vulnerability) → Crafted payload (Exploit) → Full server takeover/defacement (Risk).<br/><strong>2. Employee Account:</strong> Brute-force/password-spraying (Threat) → Weak password like <code>Welcome123</code> w/ no MFA (Vulnerability) → Automated guessing succeeds (Exploit) → Exposed emails &amp; internal systems (Risk).</td></tr>
          </tbody>
        </table>
      `,
    },
    {
      id: 'm3',
      number: 3,
      shortTitle: 'Cybersecurity & Attacks',
      title: 'Module 3: Cyber Security Concepts, Services & Cyber Attacks',
      subtitle:
        'Passive vs. Active attacks, 5 Security Services, 15 Cyber Attacks & defenses, Computer Security vs. Cybersecurity, and WannaCry/Equifax/Facebook.',
      summaryHtml: `
        <div class="note-callout">
          <strong>Cybersecurity Meaning:</strong> The Internet comprises three basic entities: <strong>computers, users, and networks</strong>. The word <strong>“cyber”</strong> denotes networks with infrastructure information systems (“virtual reality”). <strong>Cybersecurity</strong> safeguards virtual life, networks, connected devices (smartphones, smart TVs, IoT), programs, critical infrastructure, AND human/organizational behavior (policies, governance, third-party risk).
        </div>

        <h3>1. Passive vs. Active Security Attacks (X.800 Model)</h3>
        <p><strong>Passive Attacks</strong> involve eavesdropping or monitoring transmissions to steal information <em>without modifying data</em>. Because traffic flows normally, they are very hard to detect — so defense prioritizes <strong>prevention via encryption</strong>. Conversely, <strong>Active Attacks</strong> modify the data stream or create false streams. Because total prevention is difficult across software/network flaws, defense emphasizes <strong>detection and recovery</strong> (which also deters attackers):</p>

        <div class="svg-diagram-box">
          <svg viewBox="0 0 680 185" width="100%" style="max-width:660px;display:block;margin:0 auto;">
            <rect x="14" y="16" width="154" height="150" rx="12" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/>
            <text x="91" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e40af">(a) MASQUERADE</text>
            <text x="91" y="66" text-anchor="middle" font-size="11" fill="#334155">Darth pretends to be</text>
            <text x="91" y="82" text-anchor="middle" font-size="11" fill="#334155">Bob when messaging</text>
            <text x="91" y="98" text-anchor="middle" font-size="11" fill="#334155">Alice (spoofed identity).</text>
            <text x="91" y="132" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1d4ed8">Fails Authentication</text>

            <rect x="180" y="16" width="154" height="150" rx="12" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/>
            <text x="257" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="#5b21b6">(b) REPLAY</text>
            <text x="257" y="66" text-anchor="middle" font-size="11" fill="#334155">Darth passively captures</text>
            <text x="257" y="82" text-anchor="middle" font-size="11" fill="#334155">Bob&apos;s valid data unit</text>
            <text x="257" y="98" text-anchor="middle" font-size="11" fill="#334155">and retransmits it later.</text>
            <text x="257" y="132" text-anchor="middle" font-size="10.5" font-weight="700" fill="#6d28d9">Breaks Fresh Integrity</text>

            <rect x="346" y="16" width="154" height="150" rx="12" fill="#fffbeb" stroke="#d97706" stroke-width="2"/>
            <text x="423" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400e">(c) MODIFICATION</text>
            <text x="423" y="66" text-anchor="middle" font-size="11" fill="#334155">Darth alters, delays,</text>
            <text x="423" y="82" text-anchor="middle" font-size="11" fill="#334155">or reorders legitimate</text>
            <text x="423" y="98" text-anchor="middle" font-size="11" fill="#334155">packets mid-flight.</text>
            <text x="423" y="132" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b45309">Breaks Data Integrity</text>

            <rect x="512" y="16" width="154" height="150" rx="12" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/>
            <text x="589" y="42" text-anchor="middle" font-size="12.5" font-weight="800" fill="#991b1b">(d) DENIAL OF SERVICE</text>
            <text x="589" y="66" text-anchor="middle" font-size="11" fill="#334155">Darth disrupts server</text>
            <text x="589" y="82" text-anchor="middle" font-size="11" fill="#334155">or suppresses traffic to</text>
            <text x="589" y="98" text-anchor="middle" font-size="11" fill="#334155">a target destination.</text>
            <text x="589" y="132" text-anchor="middle" font-size="10.5" font-weight="700" fill="#dc2626">Breaks Availability</text>
          </svg>
          <div class="svg-caption">Four Active Attack Subcategories in Module 3.1.2 (Masquerade, Replay, Modification of Messages, Denial of Service).</div>
        </div>

        <h3>2. Five Security Services &amp; Two Mechanism Forms (Week 4)</h3>
        <ul>
          <li><strong>1. Authentication:</strong> Assures a single message is truly from its claimed source; in an <em>ongoing connection</em>, assures BOTH (a) authentic identity at initiation AND (b) no third-party interference/masquerade during session.</li>
          <li><strong>2. Access Control:</strong> Limits access to hosts/apps over links after authenticating the entity and tailoring access rights.</li>
          <li><strong>3. Data Confidentiality:</strong> Protects transmitted data from passive eavesdropping attacks.</li>
          <li><strong>4. Data Integrity:</strong> <em>Connection-oriented integrity</em> protects a message stream against duplication, insertion, modification, reordering, replay, AND destruction (DoS). <em>Connectionless integrity</em> protects individual messages primarily against modification.</li>
          <li><strong>5. Nonrepudiation:</strong> Prevents either sender or receiver from denying a transmitted message (receiver proves sender sent it; sender proves receiver received it).</li>
          <li><strong>Security Mechanisms:</strong> Controls enforcing policy (passwords, locked server cabinet, encryption) fall into two classes: <strong>Prevention</strong> (blocks policy violation, e.g., encryption, memory bounds check) and <strong>Detection</strong> (spots violation after/when it occurs, e.g., virus scanner).</li>
        </ul>

        <h3>3. Fifteen Cyber Security Attacks &amp; Countermeasures (Unit 2.3)</h3>
        <table class="study-table">
          <thead><tr><th>Attack Type</th><th>How It Works</th><th>Key Defense in Lecture Pack</th></tr></thead>
          <tbody>
            <tr><td><strong>1. DoS &amp; DDoS</strong></td><td>Overwhelms target resources; DDoS uses compromised <strong>botnets</strong>. Interrupts service rather than escalating access (e.g., <em>AWS Feb 2020</em>).</td><td>Firewalls filtering bogus requests &amp; resilient network architectures.</td></tr>
            <tr><td><strong>2. MITM</strong></td><td>Attacker sits secretly between two parties to spy or alter traffic undetected.</td><td>Strong AP encryption &amp; <strong>VPNs</strong>.</td></tr>
            <tr><td><strong>3. Phishing</strong></td><td>Trusted-looking bait emails stealing logins or dropping malware.</td><td>Inspect email headers, verify <code>Reply-to</code> &amp; <code>Return-path</code> match sender domain.</td></tr>
            <tr><td><strong>4. Whale-Phishing</strong></td><td>Targets organizational “big fish” (C-suite executives with valuable IP/ransom leverage).</td><td>Strict email, attachment &amp; destination scrutiny.</td></tr>
            <tr><td><strong>5. Spear-Phishing</strong></td><td>Researched, personalized attack using fake <code>From</code> spoofing &amp; cloned websites.</td><td>Verify all email header fields &amp; destination links before clicking.</td></tr>
            <tr><td><strong>6. Ransomware</strong></td><td>Encrypts workstations/servers for ransom; can spread silently via <strong>AUTORUN</strong> on LAN/USB for days before mass detonation.</td><td>Vigilant browsing, 3-2-1 backups &amp; <strong>Next-Gen Firewalls (NGFW) with AI</strong> deep packet inspection.</td></tr>
            <tr><td><strong>7. Password Attacks</strong></td><td>Sticky notes, sniffing unencrypted links, default <code>1234567</code>, <strong>brute-force</strong> (personal social media facts), or <strong>dictionary</strong> wordlists.</td><td><strong>Account lockout policies</strong> &amp; random non-personal passwords.</td></tr>
            <tr><td><strong>8. SQL Injection (SQLi)</strong></td><td>Inserts SQL queries into login/input fields to read/modify/drop DB or shut down server.</td><td><strong>Least-privileged architecture</strong> (even the CEO is blocked if job doesn&apos;t need DB access).</td></tr>
            <tr><td><strong>9. URL Interpretation</strong></td><td>Also called <strong>URL poisoning</strong> — guessing admin/hidden URL syntax (e.g. <code>/admin</code>) with default creds.</td><td>Strong MFA &amp; random non-guessable credentials protecting admin routes.</td></tr>
            <tr><td><strong>10. DNS Spoofing</strong></td><td>Alters DNS records so victims hit a fake site pretending to be a real company.</td><td>Keep DNS server software patched &amp; updated.</td></tr>
            <tr><td><strong>11. Brute-Force (Bot)</strong></td><td>Automated bots hammer credential combinations continuously until access succeeds.</td><td>Account freeze/lockout policies (cross-IP) &amp; random 10+ char passwords.</td></tr>
            <tr><td><strong>12. Web Attacks</strong></td><td>Targets web app requests: SQLi, XSS, <strong>CSRF</strong> (tricking victim into changing logins) &amp; <strong>Parameter Tampering</strong>.</td><td><strong>Anti-CSRF tokens</strong> &amp; cookie <strong>SameSite flags</strong>.</td></tr>
            <tr><td><strong>13. Insider Threats</strong></td><td>Disgruntled employees or contractors abusing legitimate admin rights &amp; internal knowledge.</td><td>Least-access restriction + <strong>MFA</strong> (creates small suspect pool as deterrent).</td></tr>
            <tr><td><strong>14. Trojan Horses</strong></td><td>Malware hidden inside a benign-looking program creating a backdoor (named after Greek Troy).</td><td>Install only verified software &amp; inspect packets via NGFWs.</td></tr>
            <tr><td><strong>15. Malware Attack</strong></td><td>Umbrella term (malicious software) requiring user install action (clicking bad attachments/links).</td><td>Firewalls + user security education on links, software &amp; attachments.</td></tr>
          </tbody>
        </table>

        <h3>4. Cybersecurity vs. Computer Security &amp; Major Breaches (Week 5)</h3>
        <div class="handwritten-alert">
          <strong>Key Exam Principle:</strong> <em>“All computer security is part of cybersecurity, but cybersecurity is not limited to computer security.”</em><br/>
          • <strong>Computer Security</strong> = narrower, technical focus on individual endpoints (desktops/laptops/OS/apps/patching).<br/>
          • <strong>Cybersecurity</strong> = broader scope spanning networks, IoT, critical infrastructure, AND <strong>human/organizational governance</strong> (policy, incident response, third-party risk, social engineering defense). Targeted sectors include <strong>Government, Healthcare, Manufacturing, Finance, and Energy/Utilities</strong>.
        </div>

        <ul>
          <li><strong>WannaCry Ransomware (2017):</strong> Exploited unpatched Windows SMB flaw <strong>“EternalBlue”</strong> across <strong>200,000+ computers in 150+ countries</strong>; crippled UK NHS hospitals (canceled surgeries) and demanded Bitcoin. <em>Lesson: timely OS patching + endpoint defense.</em></li>
          <li><strong>Equifax Breach (2017):</strong> Exploited an unpatched <strong>Apache Struts</strong> web flaw, exposing SSNs/birth dates/credit cards of <strong>147 million</strong> people &rarr; <strong>$700M settlement</strong> &amp; executive resignations. <em>Lesson: continuous vulnerability management.</em></li>
          <li><strong>Facebook Data Leak (2019):</strong> Flaw in Facebook&apos;s contact importer tool scraped phones/names/emails of <strong>500 million+ users</strong> onto unsecured databases. <em>Lesson: audit data exposure &amp; lock down privacy settings.</em></li>
        </ul>
      `,
    },
  ],
  questions: [
    // ======================== MODULE 1 — SET A (EASY / FOUNDATIONAL, 15 Qs) ========================
    {
      id: 'cyb-a-m1-01',
      moduleId: 'm1',
      type: 'definition',
      question: 'In Information Security, how is "information" fundamentally defined as something needing protection?',
      options: ['An unstructured byte stream', 'An "asset" that has value', 'A hardware peripheral', 'A temporary cache entry'],
      answer: 1,
      explanation: 'In Information Security, information is defined as an "asset"—something that has value and must therefore be protected.',
      source: 'Module 1, Unit 1.1',
    },
    {
      id: 'cyb-a-m1-02',
      moduleId: 'm1',
      type: 'history',
      question: 'Who successfully decrypted the Enigma Machine used by Germany during the Second World War?',
      options: ['Whitfield Diffie', 'Alan Turing', 'Vinton Cerf', 'Tim Berners-Lee'],
      answer: 1,
      explanation: 'Alan Turing decrypted the Enigma Machine used by Germany to encrypt warfare data during WWII.',
      source: 'Module 1, Unit 1.1',
    },
    {
      id: 'cyb-a-m1-03',
      moduleId: 'm1',
      type: 'concept',
      question: 'What are the three components of the classic CIA Triad in Information Security?',
      options: [
        'Control, Inspection, Auditing',
        'Confidentiality, Integrity, Availability',
        'Compliance, Identity, Authorization',
        'Cryptography, Internet, Antivirus',
      ],
      answer: 1,
      explanation: 'The CIA Triad stands for Confidentiality, Integrity, and Availability.',
      source: 'Module 1, Unit 1.2',
    },
    {
      id: 'cyb-a-m1-04',
      moduleId: 'm1',
      type: 'definition',
      question: 'When information is read or copied by someone not authorized to see it, what has occurred?',
      options: ['Loss of availability', 'Loss of confidentiality', 'Loss of integrity', 'Nonrepudiation'],
      answer: 1,
      explanation: 'Unauthorized reading or copying of sensitive information results in loss of confidentiality.',
      source: 'Module 1, Unit 1.2a',
    },
    {
      id: 'cyb-a-m1-05',
      moduleId: 'm1',
      type: 'definition',
      question: 'When data is unexpectedly modified by human error or intentional tampering, the result is:',
      options: ['Loss of availability', 'Loss of confidentiality', 'Loss of integrity', 'Network segmentation'],
      answer: 2,
      explanation: 'Unexpected or unauthorized modification of information causes a loss of integrity.',
      source: 'Module 1, Unit 1.2b',
    },
    {
      id: 'cyb-a-m1-06',
      moduleId: 'm1',
      type: 'example',
      question: 'For airline flight schedules and online inventory systems, which CIA attribute is typically MOST critical?',
      options: ['Availability', 'Confidentiality', 'Data masking', 'Classification'],
      answer: 0,
      explanation: 'Service-oriented systems like airline schedules and online inventory rely first on Availability so authorized users can access data immediately.',
      source: 'Module 1, Unit 1.2c',
    },
    {
      id: 'cyb-a-m1-07',
      moduleId: 'm1',
      type: 'concept',
      question: 'According to Prof. Abikoye’s notes, effective information security involves which three organizational pillars?',
      options: [
        'People, Processes, and Technology',
        'Routers, Switches, and Cables',
        'Hackers, Vendors, and Regulators',
        'Hardware, Printers, and Monitors',
      ],
      answer: 0,
      explanation: 'Information security takes a multidisciplinary approach combining People, Processes, and Technology.',
      source: 'Module 1, Unit 1.1 & Instructional Resources',
    },
    {
      id: 'cyb-a-m1-08',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which pair of regulations is cited in Module 1 as requiring data protection and information classification?',
      options: ['OSHA and ISO 9001', 'HIPAA and PCI-DSS', 'HTTP and FTP', 'ASCII and UTF-8'],
      answer: 1,
      explanation: 'Module 1.3 explicitly highlights HIPAA (health) and PCI-DSS (payment cards) under Compliance.',
      source: 'Module 1, Unit 1.3',
    },
    {
      id: 'cyb-a-m1-09',
      moduleId: 'm1',
      type: 'classification',
      question: 'Locks, CCTV surveillance, and security guards protecting data centers and storage media belong to:',
      options: ['Application Security', 'Cloud Security', 'Physical Security', 'Data Masking'],
      answer: 2,
      explanation: 'Physical Security protects tangible facilities, data centers, hardware, and storage media using locks, surveillance, and guards.',
      source: 'Module 1, Unit 1.4',
    },
    {
      id: 'cyb-a-m1-10',
      moduleId: 'm1',
      type: 'classification',
      question: 'Which security type deploys firewalls, Intrusion Detection Systems (IDS), and VPNs to protect traffic?',
      options: ['Physical Security', 'Network Security', 'Application Security', 'Data Masking'],
      answer: 1,
      explanation: 'Network Security protects network infrastructure and traffic using firewalls, IDS, VPNs, and encryption protocols.',
      source: 'Module 1, Unit 1.4',
    },
    {
      id: 'cyb-a-m1-11',
      moduleId: 'm1',
      type: 'classification',
      question: 'Code review, penetration testing, and secure coding across software design and maintenance belong to:',
      options: ['Application Security', 'Physical Security', 'Internet Classification', 'Endpoint Disposal'],
      answer: 0,
      explanation: 'Application Security protects software applications across their full lifecycle using code reviews, pentesting, and secure coding.',
      source: 'Module 1, Unit 1.4',
    },
    {
      id: 'cyb-a-m1-12',
      moduleId: 'm1',
      type: 'classification',
      question: 'Securing laptops, smartphones, and desktops with Antivirus, EDR, and MDM is known as:',
      options: ['Endpoint / Computer Security', 'Physical Security', 'Civil Security', 'BIOS Security'],
      answer: 0,
      explanation: 'Endpoint / Computer Security secures end-user devices using antivirus, EDR, MDM, and endpoint encryption.',
      source: 'Module 1, Unit 1.4',
    },
    {
      id: 'cyb-a-m1-13',
      moduleId: 'm1',
      type: 'concept',
      question: 'Which regulatory frameworks are highlighted specifically under Data Security in Module 1?',
      options: [
        'GDPR and the EU Cybersecurity Act',
        'DNS and TCP/IP',
        'SQL and HTML5',
        'WORA and JVM',
      ],
      answer: 0,
      explanation: 'Data Security ensures data protection at rest/in transit and compliance with GDPR and the EU Cybersecurity Act.',
      source: 'Module 1, Unit 1.4 & 2.6',
    },
    {
      id: 'cyb-a-m1-14',
      moduleId: 'm1',
      type: 'concept',
      question: 'How does proper information classification help an organization save costs (Module 1.3)?',
      options: [
        'By removing all firewalls permanently',
        'By avoiding expensive controls on less sensitive data',
        'By turning off data backups',
        'By replacing all staff with software',
      ],
      answer: 1,
      explanation: 'Classifying data lets companies match security spending to actual sensitivity instead of over-securing low-risk files.',
      source: 'Module 1, Unit 1.3',
    },
    {
      id: 'cyb-a-m1-15',
      moduleId: 'm1',
      type: 'history',
      question: 'When was the Multi-tier Classification System initially developed according to Module 1 notes?',
      options: ['During the Dot-com boom (1999)', 'During the First World War (WWI)', 'In 2017 after WannaCry', 'In 1984'],
      answer: 1,
      explanation: 'A Multi-tier Classification System was developed during the First World War and formally aligned at the start of WWII.',
      source: 'Module 1, Unit 1.1',
    },

    // ======================== MODULE 2 — SET A (EASY / FOUNDATIONAL, 15 Qs) ========================
    {
      id: 'cyb-a-m2-01',
      moduleId: 'm2',
      type: 'definition',
      question: 'What is Computer Security defined as at its simplest level?',
      options: [
        'Upgrading RAM and CPU speeds annually',
        'Preventing or detecting unauthorized use of your computer',
        'Publishing all employee data publicly online',
        'Deleting operating system files daily',
      ],
      answer: 1,
      explanation: 'Simply put, computer security is preventing or detecting unauthorized use of a computer system.',
      source: 'Module 2, Unit 1.1',
    },
    {
      id: 'cyb-a-m2-02',
      moduleId: 'm2',
      type: 'concept',
      question: 'Which five resources does automated information system protection cover in Computer Security?',
      options: [
        'Hardware, software, firmware, information/data, and telecommunications',
        'Keyboards, mice, printers, desks, and chairs',
        'HTML, CSS, SQL, PHP, and Java',
        'Invoices, receipts, contracts, flyers, and banners',
      ],
      answer: 0,
      explanation: 'Module 2 states automated info system protection covers hardware, software, firmware, information/data, and telecommunications.',
      source: 'Module 2, Unit 1.1',
    },
    {
      id: 'cyb-a-m2-03',
      moduleId: 'm2',
      type: 'contrast',
      question: 'Which discipline is broader — safeguarding information in digital, physical, OR spoken form?',
      options: ['Information Security', 'Hardware Security', 'USB Blocking', 'Port Scanning'],
      answer: 0,
      explanation: 'Information Security covers every format (digital, physical, spoken), whereas Computer Security focuses within digital machines and networks.',
      source: 'Module 2, Unit 1.2',
    },
    {
      id: 'cyb-a-m2-04',
      moduleId: 'm2',
      type: 'concept',
      question: 'In Essentials of Computer Security, security rules exist primarily as:',
      options: [
        'An end in themselves to slow down workers',
        'A means to support the organization’s mission',
        'Optional decoration for websites',
        'A replacement for management decisions',
      ],
      answer: 1,
      explanation: 'Computer security supports the organization’s mission — it is a means to an end (e.g., enabling profit or citizen service), not an end in itself.',
      source: 'Module 2, Unit 1.3',
    },
    {
      id: 'cyb-a-m2-05',
      moduleId: 'm2',
      type: 'technology',
      question: 'Which dedicated motherboard chip is highlighted under Hardware Security for storing cryptographic keys and verifying boot integrity?',
      options: ['Trusted Platform Module (TPM)', 'Video Graphics Array (VGA)', 'Simple Mail Transfer Protocol (SMTP)', 'Cascading Style Sheet (CSS)'],
      answer: 0,
      explanation: 'A Trusted Platform Module (TPM) stores cryptographic keys in hardware to verify device identity and boot integrity.',
      source: 'Module 2, Unit 2.1',
    },
    {
      id: 'cyb-a-m2-06',
      moduleId: 'm2',
      type: 'definition',
      question: 'What sub-type of malware encrypts files on a victim’s workstation and demands money to unlock them?',
      options: ['Adware', 'Ransomware', 'Patch Management', 'Compiler'],
      answer: 1,
      explanation: 'Ransomware encrypts target files/workstations and demands a ransom payment before offering decryption instructions.',
      source: 'Module 2, Unit 3.1a',
    },
    {
      id: 'cyb-a-m2-07',
      moduleId: 'm2',
      type: 'concept',
      question: 'Phishing and social engineering campaigns target which component rather than software bugs?',
      options: ['Motherboard capacitors', 'Human psychology and trust', 'Router firmware tables', 'CPU clock frequency'],
      answer: 1,
      explanation: 'Social engineering and phishing exploit human psychology using fake urgent emails, texts, or calls.',
      source: 'Module 2, Unit 3.1b',
    },
    {
      id: 'cyb-a-m2-08',
      moduleId: 'm2',
      type: 'concept',
      question: 'In the 3-2-1 backup strategy recommended for ransomware recovery, what does each number stand for?',
      options: [
        '3 passwords, 2 routers, 1 server',
        '3 copies of data, 2 different media types, 1 copy stored offsite',
        '3 years retention, 2 admins, 1 firewall',
        '3 antivirus apps, 2 browsers, 1 USB key',
      ],
      answer: 1,
      explanation: 'The 3-2-1 backup rule: keep 3 copies of critical data, across 2 media types, with 1 stored offsite.',
      source: 'Module 2, Unit 3.3',
    },
    {
      id: 'cyb-a-m2-09',
      moduleId: 'm2',
      type: 'definition',
      question: 'In Unit 4.1, any entity, event, or condition capable of causing harm to an information system is called a:',
      options: ['Threat', 'Patch', 'Asset', 'Backup'],
      answer: 0,
      explanation: 'A Threat is any entity, event, or condition capable of harming systems, networks, or digital assets.',
      source: 'Module 2, Unit 4.1.1',
    },
    {
      id: 'cyb-a-m2-10',
      moduleId: 'm2',
      type: 'definition',
      question: 'A weakness in software, hardware, OS, or procedures that a threat could misuse is called a:',
      options: ['Vulnerability', 'Checklist', 'Firewall rule', 'Compliance badge'],
      answer: 0,
      explanation: 'A Vulnerability is a flaw or weakness that can allow unauthorized actions when exposed to a threat.',
      source: 'Module 2, Unit 4.1.2',
    },
    {
      id: 'cyb-a-m2-11',
      moduleId: 'm2',
      type: 'formula',
      question: 'Which formula defines Security Risk in Unit 4.1.3 of the CYB 101 notes?',
      options: [
        'Risk = Firewall + Antivirus',
        'Risk = Threat × Vulnerability × Asset Value',
        'Risk = Password Length ÷ Users',
        'Risk = Ransom − Backup',
      ],
      answer: 1,
      explanation: 'Module 2 Unit 4.1.3 explicitly gives the formula: Risk = Threat × Vulnerability × Asset Value.',
      source: 'Module 2, Unit 4.1.3',
    },
    {
      id: 'cyb-a-m2-12',
      moduleId: 'm2',
      type: 'definition',
      question: 'The specific code, script, payload, or technique used to take advantage of a vulnerability is an:',
      options: ['Exploit', 'Audit', 'Outage', 'SLA'],
      answer: 0,
      explanation: 'An Exploit is the code, script, or technique that abuses a vulnerability to execute unauthorized actions.',
      source: 'Module 2, Unit 4.1.4',
    },
    {
      id: 'cyb-a-m2-13',
      moduleId: 'm2',
      type: 'classification',
      question: 'Power failure, fire, flood, and device theft fall under which category of threats?',
      options: ['Physical Threats', 'Web Application Exploits', 'Cloud Threats', 'Software Configuration'],
      answer: 0,
      explanation: 'Device theft, fire, flood, power failure, and sabotage are listed as Physical Threats.',
      source: 'Module 2, Unit 4.1.1(v)',
    },
    {
      id: 'cyb-a-m2-14',
      moduleId: 'm2',
      type: 'technology',
      question: 'What does MFA add beyond a password when logging into an account?',
      options: [
        'A second verification factor such as a hardware token or mobile code',
        'Automatic password sharing on social networks',
        'Disabling all account lockouts',
        'Storing passwords on sticky notes',
      ],
      answer: 0,
      explanation: 'Multi-Factor Authentication (MFA) requires extra identity proof (e.g., mobile app code or hardware token) alongside a password.',
      source: 'Module 2, Unit 3.2(iii)',
    },
    {
      id: 'cyb-a-m2-15',
      moduleId: 'm2',
      type: 'example',
      question: 'Using a weak password such as "Welcome123" without MFA in an employee account illustrates a:',
      options: ['Vulnerability', 'Safe backup policy', 'Physical lock', 'DNS upgrade'],
      answer: 0,
      explanation: 'In Unit 4.6 Example 2, "Welcome123" with no MFA is the Vulnerability that an automated brute-force attack exploits.',
      source: 'Module 2, Unit 4.6 Example 2',
    },

    // ======================== MODULE 3 — SET A (EASY / FOUNDATIONAL, 15 Qs) ========================
    {
      id: 'cyb-a-m3-01',
      moduleId: 'm3',
      type: 'concept',
      question: 'According to Module 3.1.1, the Internet consists of which three basic entities?',
      options: ['Computers, users, and networks', 'Mice, keyboards, and printers', 'Emails, PDFs, and images', 'Passwords, locks, and guards'],
      answer: 0,
      explanation: 'Module 3.1.1 states clearly: "The Internet has three basic entities: computers, users, and networks."',
      source: 'Module 3, Unit 1.1',
    },
    {
      id: 'cyb-a-m3-02',
      moduleId: 'm3',
      type: 'contrast',
      question: 'What is the main goal of a Passive Attack compared to an Active Attack?',
      options: [
        'Passive attacks eavesdrop/monitor transmissions without altering data; active attacks alter data or disrupt service',
        'Passive attacks delete hard drives immediately; active attacks only read files silently',
        'Passive attacks happen physically in server rooms only',
        'Active attacks cannot be detected',
      ],
      answer: 0,
      explanation: 'Passive attacks monitor/eavesdrop without modifying data; active attacks modify streams, masquerade, replay, or cause DoS.',
      source: 'Module 3, Unit 1.2',
    },
    {
      id: 'cyb-a-m3-03',
      moduleId: 'm3',
      type: 'classification',
      question: 'Which of the following is NOT one of the four subcategories of Active Attacks?',
      options: ['Masquerade', 'Replay', 'Modification of messages', 'Disk defragmentation'],
      answer: 3,
      explanation: 'Active attacks are subdivided into Masquerade, Replay, Modification of messages, and Denial of Service.',
      source: 'Module 3, Unit 1.2',
    },
    {
      id: 'cyb-a-m3-04',
      moduleId: 'm3',
      type: 'definition',
      question: 'An attack where one entity pretends to be a different authorized entity is called a:',
      options: ['Masquerade', '3-2-1 Backup', 'Nonrepudiation', 'Compression'],
      answer: 0,
      explanation: 'Masquerade takes place when one entity pretends to be another (Figure a: Darth pretending to be Bob).',
      source: 'Module 3, Unit 1.2',
    },
    {
      id: 'cyb-a-m3-05',
      moduleId: 'm3',
      type: 'definition',
      question: 'Which security service prevents either the sender or the receiver from denying a transmitted message?',
      options: ['Nonrepudiation', 'Availability', 'DNS Spoofing', 'Trojan Horse'],
      answer: 0,
      explanation: 'Nonrepudiation proves both sending and receipt so neither party can deny the communication.',
      source: 'Module 3, Unit 1.3e',
    },
    {
      id: 'cyb-a-m3-06',
      moduleId: 'm3',
      type: 'classification',
      question: 'A virus scanner that alerts when policy is violated is an example of which Security Mechanism class?',
      options: ['Detection mechanism', 'Prevention mechanism', 'Physical barrier', 'Classification tier'],
      answer: 0,
      explanation: 'Virus scanners exemplify Detection mechanisms (detect when policy is violated); passwords/encryption/bounds checks are Prevention.',
      source: 'Module 3, Unit 1.4',
    },
    {
      id: 'cyb-a-m3-07',
      moduleId: 'm3',
      type: 'contrast',
      question: 'What is the difference between a Cyber Threat and a Cyber Attack?',
      options: [
        'A threat is a potential risk; an attack is when a deliberate action actively exploits a vulnerability',
        'A threat is always legal; an attack is accidental',
        'There is zero difference between them',
        'A threat only happens without computers',
      ],
      answer: 0,
      explanation: 'Unit 2.2 distinguishes them clearly: a threat is potential harm, while an attack turns that risk into deliberate exploitation.',
      source: 'Module 3, Unit 2.2',
    },
    {
      id: 'cyb-a-m3-08',
      moduleId: 'm3',
      type: 'definition',
      question: 'How does a DDoS attack differ from a single-source DoS attack?',
      options: [
        'A DDoS uses thousands of malware-infected machines (botnets) to flood the target simultaneously',
        'A DDoS encrypts only Word documents',
        'A DDoS steals passwords via sticky notes',
        'A DoS always requires physical building entry',
      ],
      answer: 0,
      explanation: 'DDoS uses a vast array of compromised hosts (botnets) controlled by the attacker to overwhelm a service.',
      source: 'Module 3, Unit 2.3(1)',
    },
    {
      id: 'cyb-a-m3-09',
      moduleId: 'm3',
      type: 'definition',
      question: 'When an attacker secretly positions themselves between two communicating parties to spy on or alter data, it is called:',
      options: ['Man-in-the-Middle (MITM) attack', 'DNS upgrade', 'System patching', 'Hardware TPM'],
      answer: 0,
      explanation: 'In an MITM attack, the intruder sits between two parties, spying or secretly tampering while communication appears normal.',
      source: 'Module 3, Unit 2.3(2)',
    },
    {
      id: 'cyb-a-m3-10',
      moduleId: 'm3',
      type: 'definition',
      question: 'What distinguishes Whale-Phishing from general Phishing?',
      options: [
        'It specifically targets C-suite executives or senior leaders ("big fish") holding high-value company data',
        'It targets only ocean research centers',
        'It sends SMS jokes with no links',
        'It never uses email',
      ],
      answer: 0,
      explanation: 'Whale-phishing targets the "big fish" (executives / C-suite leaders) because they hold sensitive corporate secrets and may pay ransoms quietly.',
      source: 'Module 3, Unit 2.3(4)',
    },
    {
      id: 'cyb-a-m3-11',
      moduleId: 'm3',
      type: 'definition',
      question: 'A malicious program hidden inside what appears to be a useful, innocent software program is a:',
      options: ['Trojan Horse', 'Firewall', 'VPN', 'TPM chip'],
      answer: 0,
      explanation: 'Like the Greek wooden horse at Troy, a Trojan hides malware inside a seemingly legitimate application to open a backdoor.',
      source: 'Module 3, Unit 2.3(14)',
    },
    {
      id: 'cyb-a-m3-12',
      moduleId: 'm3',
      type: 'definition',
      question: 'Injecting malicious database commands through a login or input box on a web app is known as:',
      options: ['SQL Injection (SQLi)', 'DNS Patching', 'VPN Tunneling', 'Physical Theft'],
      answer: 0,
      explanation: 'SQL Injection inserts an SQL query into an input/data plane where normal text like a login should go, tricking the database server into executing it.',
      source: 'Module 3, Unit 2.3(8)',
    },
    {
      id: 'cyb-a-m3-13',
      moduleId: 'm3',
      type: 'contrast',
      question: 'Which statement accurately describes the relationship between Computer Security and Cybersecurity?',
      options: [
        'All computer security is part of cybersecurity, but cybersecurity extends further to networks, IoT, infrastructure, and humans',
        'Cybersecurity only covers standalone desktop keyboards',
        'Computer security is broader than national cyber policy',
        'They cover completely unrelated fields',
      ],
      answer: 0,
      explanation: 'Unit 3.2 states: "All computer security is part of cybersecurity, but cybersecurity is not limited to computer security."',
      source: 'Module 3, Unit 3.2',
    },
    {
      id: 'cyb-a-m3-14',
      moduleId: 'm3',
      type: 'history',
      question: 'Which 2017 global ransomware attack exploited Windows "EternalBlue" across 200,000+ computers in 150 countries?',
      options: ['WannaCry', 'Equifax', 'Heartbleed', 'ILOVEYOU'],
      answer: 0,
      explanation: 'WannaCry (2017) exploited EternalBlue, infecting over 200,000 systems in 150+ countries including UK NHS hospitals.',
      source: 'Module 3, Unit 3.3(1)',
    },
    {
      id: 'cyb-a-m3-15',
      moduleId: 'm3',
      type: 'history',
      question: 'What flaw caused the 2017 Equifax data breach affecting 147 million people?',
      options: [
        'An unpatched known Apache Struts vulnerability',
        'Stolen paper sticky notes from interns',
        'Broken physical door hinges',
        'Power grid failure in London',
      ],
      answer: 0,
      explanation: 'Equifax failed to patch a known Apache Struts vulnerability, exposing 147M records and resulting in a $700M settlement.',
      source: 'Module 3, Unit 3.3(2)',
    },
  ],
};

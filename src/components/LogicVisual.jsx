import styles from './LogicVisual.module.css';

function GateShape({ type, x, y, label }) {
  if (type === 'AND' || type === 'NAND') {
    const stroke = type === 'AND' ? '#1d4ed8' : '#7c3aed';
    const fill = type === 'AND' ? '#eff6ff' : '#f5f3ff';
    return (
      <g>
        <path
          d={`M${x},${y - 24} L${x + 28},${y - 24} A24,24 0 0,1 ${x + 28},${y + 24} L${x},${y + 24} Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth="2.4"
        />
        {type === 'NAND' && (
          <circle cx={x + 58} cy={y} r="5.5" fill={fill} stroke={stroke} strokeWidth="2.4" />
        )}
        {label && (
          <text x={x + 24} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={stroke}>
            {label}
          </text>
        )}
      </g>
    );
  }

  if (type === 'OR' || type === 'NOR' || type === 'XOR') {
    const isXor = type === 'XOR';
    const stroke = type === 'OR' ? '#15803d' : isXor ? '#b45309' : '#0f766e';
    const fill = type === 'OR' ? '#f0fdf4' : isXor ? '#fffbeb' : '#f0fdfa';
    return (
      <g>
        {isXor && (
          <path
            d={`M${x - 8},${y - 24} Q${x + 6},${y} ${x - 8},${y + 24}`}
            fill="none"
            stroke={stroke}
            strokeWidth="2.4"
          />
        )}
        <path
          d={`M${x},${y - 24} Q${x + 15},${y} ${x},${y + 24} L${x + 26},${y + 24} Q${x + 50},${y + 24} ${x + 62},${y} Q${x + 50},${y - 24} ${x + 26},${y - 24} Z`}
          fill={fill}
          stroke={stroke}
          strokeWidth="2.4"
        />
        {type === 'NOR' && (
          <circle cx={x + 68} cy={y} r="5.5" fill={fill} stroke={stroke} strokeWidth="2.4" />
        )}
        {label && (
          <text x={x + 29} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={stroke}>
            {label}
          </text>
        )}
      </g>
    );
  }

  if (type === 'NOT') {
    return (
      <g>
        <polygon
          points={`${x},${y - 20} ${x},${y + 20} ${x + 40},${y}`}
          fill="#fffbeb"
          stroke="#b45309"
          strokeWidth="2.4"
        />
        <circle cx={x + 46} cy={y} r="5.5" fill="#fffbeb" stroke="#b45309" strokeWidth="2.4" />
        {label && (
          <text x={x + 15} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#b45309">
            {label}
          </text>
        )}
      </g>
    );
  }

  if (type === 'TRISTATE') {
    return (
      <g>
        <polygon
          points={`${x},${y - 22} ${x},${y + 22} ${x + 44},${y}`}
          fill="#f8fafc"
          stroke="#171717"
          strokeWidth="2.4"
        />
        {label && (
          <text x={x + 16} y={y + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#171717">
            {label}
          </text>
        )}
      </g>
    );
  }

  return null;
}

function SwitchContact({ x, y, label, state }) {
  const isClosed = state === 1;
  const isOpen = state === 0;
  const color = isClosed ? '#15803d' : isOpen ? '#dc2626' : '#171717';
  const badge = isClosed ? `${label}=1` : isOpen ? `${label}=0` : label;

  return (
    <g>
      <circle cx={x} cy={y} r="4" fill="#ffffff" stroke={color} strokeWidth="2.2" />
      <circle cx={x + 56} cy={y} r="4" fill="#ffffff" stroke={color} strokeWidth="2.2" />
      {isClosed ? (
        <line x1={x + 4} y1={y} x2={x + 52} y2={y} stroke={color} strokeWidth="3" />
      ) : (
        <line x1={x + 4} y1={y - 2} x2={x + 48} y2={y - 22} stroke={color} strokeWidth="2.6" />
      )}
      <text
        x={x + 28}
        y={y + 18}
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        fill={color}
      >
        {badge}
      </text>
    </g>
  );
}

function renderBitGrid(d) {
  const weights = d.weights || [];
  const bits = d.bits || [];
  const split = d.groupSplit || 0;
  return (
    <div className={styles.bitGridWrap}>
      <div className={styles.bitRow}>
        {bits.map((bit, idx) => {
          const isQuestion = String(bit).includes('?');
          const addGap = split > 0 && idx > 0 && idx % split === 0;
          return (
            <div
              key={idx}
              className={`${styles.bitCell} ${addGap ? styles.bitNibbleGap : ''}`}
            >
              <div className={styles.bitWeight}>{weights[idx] ?? ''}</div>
              <div className={`${styles.bitVal} ${isQuestion ? styles.bitQuestion : ''}`}>
                {bit}
              </div>
            </div>
          );
        })}
      </div>
      {d.note && <div className={styles.bitOverflowNote}>{d.note}</div>}
    </div>
  );
}

function renderRasterVsVector() {
  const pixels = [
    [0, 0, 1, 1, 1, 1],
    [0, 1, 1, 0, 0, 0],
    [1, 1, 0, 0, 0, 0],
    [1, 1, 0, 0, 0, 0],
    [0, 1, 1, 0, 0, 0],
    [0, 0, 1, 1, 1, 1],
  ];
  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 640 175" aria-label="Raster bitmap vs Vector graphic comparison">
        <rect x="20" y="12" width="270" height="150" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="155" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="#171717">
          Format A (Zoomed Grid)
        </text>
        <g transform="translate(107, 46)">
          {pixels.map((row, r) =>
            row.map((val, c) => (
              <rect
                key={`${r}-${c}`}
                x={c * 16}
                y={r * 16}
                width="16"
                height="16"
                fill={val ? '#1d4ed8' : '#ffffff'}
                stroke="#cbd5e1"
                strokeWidth="1"
              />
            ))
          )}
        </g>
        <text x="155" y="154" textAnchor="middle" fontSize="11" fill="#475569">
          Jagged pixel squares when scaled up
        </text>

        <rect x="350" y="12" width="270" height="150" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="485" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="#171717">
          Format B (Math Path)
        </text>
        <path
          d="M525,52 C455,52 440,136 525,136"
          fill="none"
          stroke="#15803d"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="525" cy="52" r="4" fill="#db5a06" />
        <circle cx="525" cy="136" r="4" fill="#db5a06" />
        <text x="485" y="154" textAnchor="middle" fontSize="11" fill="#475569">
          Smooth edges at any zoom level
        </text>
      </svg>
    </div>
  );
}

function renderAudioSample() {
  const samples = [
    [90, 92],
    [130, 56],
    [170, 38],
    [210, 56],
    [250, 92],
    [290, 128],
    [330, 144],
    [370, 128],
    [410, 92],
    [450, 56],
    [490, 38],
    [530, 56],
  ];
  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 640 175" aria-label="Digital audio sampling of sound wave">
        <line x1="60" y1="92" x2="585" y2="92" stroke="#cbd5e1" strokeWidth="1.5" />
        <line x1="60" y1="24" x2="60" y2="154" stroke="#64748b" strokeWidth="2" />
        <path
          d="M90,92 C130,22 210,22 250,92 C290,162 370,162 410,92 C450,22 530,22 570,92"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="2.2"
          strokeDasharray="5,4"
        />
        {samples.map(([sx, sy], i) => (
          <g key={i}>
            <line x1={sx} y1="92" x2={sx} y2={sy} stroke="#1d4ed8" strokeWidth="2.5" />
            <circle cx={sx} cy={sy} r="4.5" fill="#db5a06" />
          </g>
        ))}
        <text x="320" y="166" textAnchor="middle" fontSize="12" fontWeight="700" fill="#171717">
          Continuous Sound Wave → Periodic Numerical Samples (e.g. 44,100 samples/sec)
        </text>
      </svg>
    </div>
  );
}

function renderBitContext() {
  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 640 155" aria-label="Same binary byte interpreted in two different contexts">
        <rect x="28" y="54" width="164" height="48" rx="4" fill="#f8fafc" stroke="#171717" strokeWidth="2.2" />
        <text x="110" y="84" textAnchor="middle" fontSize="18" fontWeight="800" fill="#171717">
          01000001
        </text>
        <polyline points="192,70 270,70 270,40 335,40" fill="none" stroke="#1d4ed8" strokeWidth="2.2" />
        <polyline points="192,86 270,86 270,116 335,116" fill="none" stroke="#15803d" strokeWidth="2.2" />

        <rect x="335" y="16" width="270" height="46" rx="4" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
        <text x="470" y="44" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d4ed8">
          Numeric Interpretation → Integer 65
        </text>

        <rect x="335" y="92" width="270" height="46" rx="4" fill="#f0fdf4" stroke="#15803d" strokeWidth="2" />
        <text x="470" y="120" textAnchor="middle" fontSize="13" fontWeight="700" fill="#15803d">
          Character Interpretation → Letter &apos;A&apos;
        </text>
      </svg>
    </div>
  );
}

function renderSwitches(d) {
  const layout = d.layout || 'series';
  const st = d.states || {};
  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 640 168" aria-label="Electrical switch circuit">
        {/* Supply Battery on Left */}
        <line x1="56" y1="80" x2="56" y2="146" stroke="#171717" strokeWidth="2.4" />
        <line x1="56" y1="146" x2="564" y2="146" stroke="#171717" strokeWidth="2.4" />
        <line x1="564" y1="80" x2="564" y2="146" stroke="#171717" strokeWidth="2.4" />
        <rect x="34" y="64" width="44" height="34" rx="4" fill="#f1f5f9" stroke="#171717" strokeWidth="2" />
        <text x="56" y="86" textAnchor="middle" fontSize="12" fontWeight="800" fill="#171717">
          + V −
        </text>

        {/* Lamp on Right */}
        <circle cx="564" cy="80" r="20" fill="#f8fafc" stroke="#171717" strokeWidth="2.4" />
        <line x1="551" y1="67" x2="577" y2="93" stroke="#171717" strokeWidth="1.8" />
        <line x1="577" y1="67" x2="551" y2="93" stroke="#171717" strokeWidth="1.8" />
        <text x="602" y="85" fontSize="13" fontWeight="800" fill="#171717">
          Lamp L
        </text>

        {layout === 'series' && (
          <g>
            <line x1="78" y1="80" x2="175" y2="80" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={175} y={80} label="A" state={st.A} />
            <line x1="231" y1="80" x2="325" y2="80" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={325} y={80} label="B" state={st.B} />
            <line x1="381" y1="80" x2="544" y2="80" stroke="#171717" strokeWidth="2.4" />
          </g>
        )}

        {layout === 'parallel' && (
          <g>
            <line x1="78" y1="80" x2="180" y2="80" stroke="#171717" strokeWidth="2.4" />
            <circle cx="180" cy="80" r="3.5" fill="#171717" />
            <polyline points="180,80 180,44 265,44" fill="none" stroke="#171717" strokeWidth="2.4" />
            <polyline points="180,80 180,114 265,114" fill="none" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={265} y={44} label="A" state={st.A} />
            <SwitchContact x={265} y={114} label="B" state={st.B} />
            <polyline points="321,44 410,44 410,80" fill="none" stroke="#171717" strokeWidth="2.4" />
            <polyline points="321,114 410,114 410,80" fill="none" stroke="#171717" strokeWidth="2.4" />
            <circle cx="410" cy="80" r="3.5" fill="#171717" />
            <line x1="410" y1="80" x2="544" y2="80" stroke="#171717" strokeWidth="2.4" />
          </g>
        )}

        {layout === 'series_parallel' && (
          <g>
            <line x1="78" y1="80" x2="140" y2="80" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={140} y={80} label="A" state={st.A} />
            <line x1="196" y1="80" x2="265" y2="80" stroke="#171717" strokeWidth="2.4" />
            <circle cx="265" cy="80" r="3.5" fill="#171717" />
            <polyline points="265,80 265,44 330,44" fill="none" stroke="#171717" strokeWidth="2.4" />
            <polyline points="265,80 265,114 330,114" fill="none" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={330} y={44} label="B" state={st.B} />
            <SwitchContact x={330} y={114} label="C" state={st.C} />
            <polyline points="386,44 450,44 450,80" fill="none" stroke="#171717" strokeWidth="2.4" />
            <polyline points="386,114 450,114 450,80" fill="none" stroke="#171717" strokeWidth="2.4" />
            <circle cx="450" cy="80" r="3.5" fill="#171717" />
            <line x1="450" y1="80" x2="544" y2="80" stroke="#171717" strokeWidth="2.4" />
          </g>
        )}

        {layout === 'parallel_series' && (
          <g>
            <line x1="78" y1="80" x2="145" y2="80" stroke="#171717" strokeWidth="2.4" />
            <circle cx="145" cy="80" r="3.5" fill="#171717" />
            <polyline points="145,80 145,44 285,44" fill="none" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={285} y={44} label="A" state={st.A} />
            <line x1="341" y1="44" x2="475" y2="44" stroke="#171717" strokeWidth="2.4" />

            <polyline points="145,80 145,114 210,114" fill="none" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={210} y={114} label="B" state={st.B} />
            <line x1="266" y1="114" x2="345" y2="114" stroke="#171717" strokeWidth="2.4" />
            <SwitchContact x={345} y={114} label="C" state={st.C} />
            <line x1="401" y1="114" x2="475" y2="114" stroke="#171717" strokeWidth="2.4" />

            <line x1="475" y1="44" x2="475" y2="114" stroke="#171717" strokeWidth="2.4" />
            <circle cx="475" cy="80" r="3.5" fill="#171717" />
            <line x1="475" y1="80" x2="544" y2="80" stroke="#171717" strokeWidth="2.4" />
          </g>
        )}
      </svg>
    </div>
  );
}

function renderBlockDiagram(d) {
  if (d.variant === 'compare') {
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 185" aria-label="Comparing two digital system architectures">
          {/* Diagram 1 */}
          <rect x="18" y="14" width="286" height="156" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="161" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#171717">
            Architecture 1
          </text>
          <line x1="36" y1="84" x2="92" y2="84" stroke="#171717" strokeWidth="2.2" />
          <text x="42" y="75" fontSize="11" fill="#475569">Inputs</text>
          <rect x="92" y="58" width="128" height="52" rx="4" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2" />
          <text x="156" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d4ed8">
            Logic Circuit
          </text>
          <line x1="220" y1="84" x2="286" y2="84" stroke="#171717" strokeWidth="2.2" />
          <text x="234" y="75" fontSize="11" fill="#475569">Output</text>

          {/* Diagram 2 */}
          <rect x="336" y="14" width="286" height="156" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="479" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#171717">
            Architecture 2
          </text>
          <line x1="354" y1="74" x2="412" y2="74" stroke="#171717" strokeWidth="2.2" />
          <text x="358" y="65" fontSize="11" fill="#475569">Inputs</text>
          <rect x="412" y="50" width="128" height="48" rx="4" fill="#f0fdf4" stroke="#15803d" strokeWidth="2" />
          <text x="476" y="78" textAnchor="middle" fontSize="12" fontWeight="700" fill="#15803d">
            Logic Circuit
          </text>
          <line x1="540" y1="74" x2="604" y2="74" stroke="#171717" strokeWidth="2.2" />
          <text x="554" y="65" fontSize="11" fill="#475569">Output</text>

          {/* Feedback through Memory */}
          <rect x="430" y="118" width="94" height="34" rx="4" fill="#fffbeb" stroke="#b45309" strokeWidth="2" />
          <text x="477" y="139" textAnchor="middle" fontSize="11" fontWeight="700" fill="#b45309">
            Memory
          </text>
          <polyline points="564,74 564,135 524,135" fill="none" stroke="#db5a06" strokeWidth="2" />
          <polyline points="430,135 384,135 384,88 412,88" fill="none" stroke="#db5a06" strokeWidth="2" />
          <polygon points="405,83 414,88 405,93" fill="#db5a06" />
        </svg>
      </div>
    );
  }

  const hasFeedback = d.variant === 'sequential';
  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 640 165" aria-label="Digital circuit block diagram">
        <line x1="70" y1="68" x2="210" y2="68" stroke="#171717" strokeWidth="2.4" />
        <polygon points="202,63 212,68 202,73" fill="#171717" />
        <text x="115" y="56" fontSize="12" fontWeight="700" fill="#171717">Current Inputs</text>

        <rect x="214" y="40" width="210" height="58" rx="4" fill="#eff6ff" stroke="#1d4ed8" strokeWidth="2.2" />
        <text x="319" y="74" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1d4ed8">
          Logic Gate Network
        </text>

        <line x1="424" y1="68" x2="570" y2="68" stroke="#171717" strokeWidth="2.4" />
        <polygon points="562,63 572,68 562,73" fill="#171717" />
        <text x="488" y="56" fontSize="12" fontWeight="700" fill="#171717">Outputs</text>

        {hasFeedback && (
          <g>
            <rect x="255" y="114" width="130" height="36" rx="4" fill="#fffbeb" stroke="#b45309" strokeWidth="2.2" />
            <text x="320" y="136" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b45309">
              Memory Elements
            </text>
            <polyline points="490,68 490,132 385,132" fill="none" stroke="#db5a06" strokeWidth="2.2" />
            <polyline points="255,132 150,132 150,86 210,86" fill="none" stroke="#db5a06" strokeWidth="2.2" />
            <polygon points="202,81 212,86 202,91" fill="#db5a06" />
            <text x="150" y="150" textAnchor="middle" fontSize="11" fontWeight="600" fill="#b45309">
              Past State Feedback
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

function renderTruthTable(d) {
  const headers = d.headers || [];
  const rows = d.rows || [];
  return (
    <div className={styles.tableWrap}>
      <table className={styles.miniTable}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => {
                const s = String(cell).trim();
                const isMissing = s === '?';
                const isDontCare = s.toLowerCase() === 'x' || s.toLowerCase() === 'd';
                return (
                  <td
                    key={c}
                    className={
                      isMissing ? styles.missingCell : isDontCare ? styles.dontCareCell : ''
                    }
                  >
                    {cell}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderKmap(d) {
  const rowHeaders = d.rowHeaders || ['A=0', 'A=1'];
  const colHeaders = d.colHeaders || ['B=0', 'B=1'];
  const cells = d.cells || [];
  const highlights = new Set((d.highlightCells || []).map(([r, c]) => `${r},${c}`));
  const corner = d.corner || 'A \\ B';

  return (
    <div className={styles.tableWrap}>
      <table className={styles.kmapTable}>
        <thead>
          <tr>
            <th className={styles.kmapCorner}>{corner}</th>
            {colHeaders.map((ch, c) => (
              <th key={c} className={styles.kmapHeader}>
                {ch}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cells.map((row, r) => (
            <tr key={r}>
              <th className={styles.kmapHeader}>{rowHeaders[r]}</th>
              {row.map((val, c) => {
                const isHi = highlights.has(`${r},${c}`);
                const isDc = String(val).toLowerCase() === 'x';
                return (
                  <td
                    key={c}
                    className={`${styles.kmapCell} ${isDc ? styles.kmapDontCare : ''} ${
                      isHi ? styles.kmapHighlight : ''
                    }`}
                  >
                    {val}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderGateSymbol(d) {
  const gate = d.gate || 'AND';
  const inputs = d.inputs || ['A', 'B'];
  const output = d.output || 'F';
  const isSingleInput = gate === 'NOT' || gate === 'TRISTATE';
  const outStart = gate === 'AND' ? 320 : gate === 'OR' || gate === 'XOR' ? 332 : gate === 'NAND' ? 333 : gate === 'NOR' ? 343 : gate === 'NOT' ? 322 : 314;

  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 560 150" aria-label="Logic gate symbol">
        {isSingleInput ? (
          <g>
            <line x1="145" y1="75" x2="270" y2="75" stroke="#171717" strokeWidth="2.4" />
            <text x="132" y="80" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">
              {inputs[0]}
            </text>
            {gate === 'TRISTATE' && (
              <g>
                <line x1="292" y1="22" x2="292" y2="63" stroke="#db5a06" strokeWidth="2.2" />
                <text x="292" y="16" textAnchor="middle" fontSize="12" fontWeight="700" fill="#db5a06">
                  {d.enable !== undefined ? `Enable = ${d.enable}` : 'Enable'}
                </text>
              </g>
            )}
          </g>
        ) : (
          <g>
            <line x1="145" y1="62" x2={gate === 'XOR' ? 267 : gate === 'OR' || gate === 'NOR' ? 276 : 272} y2="62" stroke="#171717" strokeWidth="2.4" />
            <line x1="145" y1="88" x2={gate === 'XOR' ? 267 : gate === 'OR' || gate === 'NOR' ? 276 : 272} y2="88" stroke="#171717" strokeWidth="2.4" />
            <text x="132" y="67" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">
              {inputs[0]}
            </text>
            <text x="132" y="93" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">
              {inputs[1]}
            </text>
          </g>
        )}

        <GateShape type={gate} x={270} y={75} label={d.hideGateName ? '' : gate === 'TRISTATE' ? '' : ''} />

        <line x1={outStart} y1="75" x2="430" y2="75" stroke="#171717" strokeWidth="2.4" />
        <text x="442" y="80" fontSize="15" fontWeight="800" fill="#171717">
          {output}
        </text>
      </svg>
    </div>
  );
}

function renderCircuit(d) {
  const L = d.labels || {};
  const t = d.topology || 'and_or';

  if (t === 'and_or' || t === 'or_and') {
    const first = t === 'and_or' ? 'AND' : 'OR';
    const second = t === 'and_or' ? 'OR' : 'AND';
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 165" aria-label="Two-stage logic circuit schematic">
          <text x="58" y="45" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.A || 'A'}</text>
          <text x="58" y="75" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.B || 'B'}</text>
          <text x="58" y="128" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.C || 'C'}</text>

          <line x1="68" y1="40" x2="175" y2="40" stroke="#171717" strokeWidth="2.2" />
          <line x1="68" y1="70" x2="175" y2="70" stroke="#171717" strokeWidth="2.2" />
          <GateShape type={first} x={170} y={55} />

          <polyline points="228,55 315,55 315,82 365,82" fill="none" stroke="#171717" strokeWidth="2.2" />
          <polyline points="68,123 315,123 315,108 365,108" fill="none" stroke="#171717" strokeWidth="2.2" />

          <GateShape type={second} x={360} y={95} />
          <line x1={second === 'AND' ? 412 : 422} y1="95" x2="535" y2="95" stroke="#171717" strokeWidth="2.2" />
          <text x="546" y="100" fontSize="15" fontWeight="800" fill="#171717">{L.F || 'F'}</text>
        </svg>
      </div>
    );
  }

  if (t === 'not_and' || t === 'not_or') {
    const second = t === 'not_and' ? 'AND' : 'OR';
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 160" aria-label="Inverter plus two-input gate circuit">
          <text x="58" y="55" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.A || 'A'}</text>
          <text x="58" y="118" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.B || 'B'}</text>

          <line x1="68" y1="50" x2="170" y2="50" stroke="#171717" strokeWidth="2.2" />
          <GateShape type="NOT" x={170} y={50} />
          <polyline points="222,50 315,50 315,72 365,72" fill="none" stroke="#171717" strokeWidth="2.2" />
          <polyline points="68,113 315,113 315,98 365,98" fill="none" stroke="#171717" strokeWidth="2.2" />

          <GateShape type={second} x={360} y={85} />
          <line x1={second === 'AND' ? 412 : 422} y1="85" x2="535" y2="85" stroke="#171717" strokeWidth="2.2" />
          <text x="546" y="90" fontSize="15" fontWeight="800" fill="#171717">{L.F || 'F'}</text>
        </svg>
      </div>
    );
  }

  if (t === 'and_not' || t === 'or_not') {
    const first = t === 'and_not' ? 'AND' : 'OR';
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 150" aria-label="Gate followed by inverter">
          <text x="58" y="66" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.A || 'A'}</text>
          <text x="58" y="96" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.B || 'B'}</text>

          <line x1="68" y1="61" x2="175" y2="61" stroke="#171717" strokeWidth="2.2" />
          <line x1="68" y1="91" x2="175" y2="91" stroke="#171717" strokeWidth="2.2" />
          <GateShape type={first} x={170} y={76} />

          <line x1={first === 'AND' ? 222 : 232} y1="76" x2="345" y2="76" stroke="#171717" strokeWidth="2.2" />
          <GateShape type="NOT" x={345} y={76} />
          <line x1="397" y1="76" x2="525" y2="76" stroke="#171717" strokeWidth="2.2" />
          <text x="536" y="81" fontSize="15" fontWeight="800" fill="#171717">{L.F || 'F'}</text>
        </svg>
      </div>
    );
  }

  if (t === 'two_and_or' || t === 'two_or_and') {
    const g1 = t === 'two_and_or' ? 'AND' : 'OR';
    const g2 = t === 'two_and_or' ? 'OR' : 'AND';
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 195" aria-label="Four-input two-level logic circuit">
          <text x="58" y="42" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.A || 'A'}</text>
          <text x="58" y="70" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.B || 'B'}</text>
          <text x="58" y="130" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.C || 'C'}</text>
          <text x="58" y="158" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.D || 'D'}</text>

          <line x1="68" y1="37" x2="175" y2="37" stroke="#171717" strokeWidth="2.2" />
          <line x1="68" y1="65" x2="175" y2="65" stroke="#171717" strokeWidth="2.2" />
          <GateShape type={g1} x={170} y={51} />

          <line x1="68" y1="125" x2="175" y2="125" stroke="#171717" strokeWidth="2.2" />
          <line x1="68" y1="153" x2="175" y2="153" stroke="#171717" strokeWidth="2.2" />
          <GateShape type={g1} x={170} y={139} />

          <polyline points="228,51 315,51 315,84 365,84" fill="none" stroke="#171717" strokeWidth="2.2" />
          <polyline points="228,139 315,139 315,110 365,110" fill="none" stroke="#171717" strokeWidth="2.2" />

          <GateShape type={g2} x={360} y={97} />
          <line x1={g2 === 'AND' ? 412 : 422} y1="97" x2="535" y2="97" stroke="#171717" strokeWidth="2.2" />
          <text x="546" y="102" fontSize="15" fontWeight="800" fill="#171717">{L.F || 'F'}</text>
        </svg>
      </div>
    );
  }

  if (t === 'page12_min') {
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 660 185" aria-label="Simplified 3-gate circuit schematic">
          <text x="52" y="42" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.B || 'B'}</text>
          <text x="52" y="88" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.A || 'A'}</text>
          <text x="52" y="128" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.C || 'C'}</text>
          <text x="52" y="156" textAnchor="end" fontSize="14" fontWeight="700" fill="#171717">{L.D || 'D'}</text>

          <line x1="62" y1="123" x2="155" y2="123" stroke="#171717" strokeWidth="2.2" />
          <line x1="62" y1="151" x2="155" y2="151" stroke="#171717" strokeWidth="2.2" />
          <GateShape type="AND" x={155} y={137} />

          <polyline points="62,83 255,83 255,95 300,95" fill="none" stroke="#171717" strokeWidth="2.2" />
          <polyline points="207,137 255,137 255,121 300,121" fill="none" stroke="#171717" strokeWidth="2.2" />
          <GateShape type="OR" x={295} y={108} />

          <polyline points="62,37 420,37 420,58 455,58" fill="none" stroke="#171717" strokeWidth="2.2" />
          <polyline points="357,108 420,108 420,86 455,86" fill="none" stroke="#171717" strokeWidth="2.2" />
          <GateShape type="AND" x={455} y={72} />

          <line x1="507" y1="72" x2="575" y2="72" stroke="#171717" strokeWidth="2.2" />
          <text x="586" y="77" fontSize="15" fontWeight="800" fill="#171717">{L.F || 'F'}</text>
        </svg>
      </div>
    );
  }

  if (t === 'tristate_bus') {
    const dev1 = d.dev1 || { data: 'Data 1 = 1', en: 'Enable = 1' };
    const dev2 = d.dev2 || { data: 'Data 2 = 0', en: 'Enable = 0' };
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 190" aria-label="Shared bus using two tristate drivers">
          {/* Device 1 */}
          <line x1="155" y1="54" x2="255" y2="54" stroke="#171717" strokeWidth="2.2" />
          <text x="145" y="59" textAnchor="end" fontSize="13" fontWeight="700" fill="#171717">{dev1.data}</text>
          <line x1="277" y1="14" x2="277" y2="43" stroke="#15803d" strokeWidth="2" />
          <text x="277" y="11" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">{dev1.en}</text>
          <GateShape type="TRISTATE" x={255} y={54} />
          <line x1="299" y1="54" x2="420" y2="54" stroke="#171717" strokeWidth="2.2" />

          {/* Device 2 */}
          <line x1="155" y1="138" x2="255" y2="138" stroke="#171717" strokeWidth="2.2" />
          <text x="145" y="143" textAnchor="end" fontSize="13" fontWeight="700" fill="#171717">{dev2.data}</text>
          <line x1="277" y1="98" x2="277" y2="127" stroke="#dc2626" strokeWidth="2" />
          <text x="277" y="95" textAnchor="middle" fontSize="11" fontWeight="700" fill="#dc2626">{dev2.en}</text>
          <GateShape type="TRISTATE" x={255} y={138} />
          <line x1="299" y1="138" x2="420" y2="138" stroke="#171717" strokeWidth="2.2" />

          {/* Common Bus Line */}
          <circle cx="420" cy="54" r="4" fill="#171717" />
          <circle cx="420" cy="138" r="4" fill="#171717" />
          <line x1="420" y1="54" x2="420" y2="138" stroke="#171717" strokeWidth="3" />
          <line x1="420" y1="96" x2="505" y2="96" stroke="#1d4ed8" strokeWidth="3.2" />
          <text x="515" y="101" fontSize="13" fontWeight="800" fill="#1d4ed8">Shared Bus</text>
        </svg>
      </div>
    );
  }

  return null;
}

function renderTiming(d) {
  if (d.variant === 'delay') {
    const arrowLabel = d.arrowLabel || 't_pd';
    return (
      <div className={styles.svgWrap}>
        <svg viewBox="0 0 640 180" aria-label="Logic gate timing diagram showing propagation delay">
          <text x="48" y="54" fontSize="13" fontWeight="700" fill="#171717">Input A</text>
          <polyline
            points="115,62 215,62 215,32 580,32"
            fill="none"
            stroke="#1d4ed8"
            strokeWidth="2.8"
          />

          <text x="42" y="138" fontSize="13" fontWeight="700" fill="#171717">Output F</text>
          <polyline
            points="115,146 335,146 335,116 580,116"
            fill="none"
            stroke="#15803d"
            strokeWidth="2.8"
          />

          <line x1="215" y1="32" x2="215" y2="162" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,4" />
          <line x1="335" y1="88" x2="335" y2="162" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4,4" />

          <line x1="220" y1="92" x2="330" y2="92" stroke="#db5a06" strokeWidth="2.4" />
          <polygon points="224,87 215,92 224,97" fill="#db5a06" />
          <polygon points="326,87 335,92 326,97" fill="#db5a06" />
          <rect x="247" y="72" width="56" height="20" rx="3" fill="#fff7ed" />
          <text x="275" y="86" textAnchor="middle" fontSize="12" fontWeight="800" fill="#c2410c">
            {arrowLabel}
          </text>
        </svg>
      </div>
    );
  }

  // gate_wave: intervals t1..t4
  const waveA = d.waveA || [0, 1, 0, 1];
  const waveB = d.waveB;
  const hi = d.highlightInterval ?? 1;
  const x0 = 115;
  const step = 115;

  const buildPath = (arr, yLow, yHigh) => {
    let pts = [];
    arr.forEach((v, i) => {
      const x1 = x0 + i * step;
      const x2 = x1 + step;
      const y = v ? yHigh : yLow;
      if (i > 0) {
        const prevY = arr[i - 1] ? yHigh : yLow;
        if (prevY !== y) pts.push(`${x1},${prevY}`);
      }
      pts.push(`${x1},${y}`, `${x2},${y}`);
    });
    return pts.join(' ');
  };

  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 640 190" aria-label="Waveform timing diagram for logic gate evaluation">
        <rect
          x={x0 + hi * step}
          y="16"
          width={step}
          height="154"
          fill="rgba(219, 90, 6, 0.1)"
          stroke="#db5a06"
          strokeWidth="1.6"
          strokeDasharray="4,3"
        />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <line
              x1={x0 + i * step}
              y1="20"
              x2={x0 + i * step}
              y2="168"
              stroke="#cbd5e1"
              strokeWidth="1"
            />
            <text
              x={x0 + i * step + step / 2}
              y="26"
              textAnchor="middle"
              fontSize="12"
              fontWeight={i === hi ? '800' : '600'}
              fill={i === hi ? '#c2410c' : '#475569'}
            >
              t{i + 1}
            </text>
          </g>
        ))}

        <text x="64" y="64" fontSize="13" fontWeight="700" fill="#171717">Input A</text>
        <polyline points={buildPath(waveA, 74, 44)} fill="none" stroke="#1d4ed8" strokeWidth="2.8" />

        {waveB && (
          <>
            <text x="64" y="114" fontSize="13" fontWeight="700" fill="#171717">Input B</text>
            <polyline points={buildPath(waveB, 124, 94)} fill="none" stroke="#15803d" strokeWidth="2.8" />
          </>
        )}

        <text x="58" y="156" fontSize="13" fontWeight="800" fill="#c2410c">
          {d.outLabel || 'F'}
        </text>
        <rect x={x0} y="140" width={step * 4} height="22" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
        <text
          x={x0 + hi * step + step / 2}
          y="156"
          textAnchor="middle"
          fontSize="13"
          fontWeight="800"
          fill="#c2410c"
        >
          ?
        </text>
      </svg>
    </div>
  );
}

function renderCodeBlock(d) {
  const lines = String(d.code || '').split('\n');
  return (
    <div className={styles.codeCard}>
      <div className={styles.codeHead}>
        <span>{d.title || 'Code Trace'}</span>
        <span className={styles.codeLang}>{d.lang || 'Code'}</span>
      </div>
      <pre className={styles.codePre}>
        <code>
          {lines.map((line, i) => {
            const lineNum = i + 1;
            const isHi = d.highlightLine === lineNum;
            return (
              <div
                key={i}
                className={`${styles.codeLine} ${isHi ? styles.codeLineHighlight : ''}`}
              >
                <span className={styles.codeNum}>{lineNum}</span>
                <span>{line || ' '}</span>
              </div>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

function renderParadigmTree(d) {
  const blank = d.blankNode || '';
  const boxStyle = (key, defaultBg, defaultStroke, textColor) => {
    const isBlank = blank === key;
    return {
      fill: isBlank ? '#fff7ed' : defaultBg,
      stroke: isBlank ? '#db5a06' : defaultStroke,
      text: isBlank ? '#c2410c' : textColor,
      isBlank,
    };
  };

  const imp = boxStyle('imperative', '#ecfeff', '#0f766e', '#0f766e');
  const dec = boxStyle('declarative', '#eff6ff', '#1d4ed8', '#1d4ed8');
  const impSub = [
    { key: 'procedural', label: 'Procedural' },
    { key: 'scripting', label: 'Scripting languages' },
    { key: 'oop', label: 'Object-Oriented' },
  ];
  const decSub = [
    { key: 'functional', label: 'Functional' },
    { key: 'logic', label: 'Logic' },
    { key: 'query', label: 'Query-Base' },
  ];

  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 660 220" role="img" aria-label="Programming Paradigms Hierarchy Diagram">
        <line x1="176" y1="110" x2="262" y2="56" stroke="#334155" strokeWidth="2.2" />
        <line x1="176" y1="110" x2="262" y2="164" stroke="#334155" strokeWidth="2.2" />
        <line x1="402" y1="56" x2="452" y2="56" stroke="#334155" strokeWidth="2.2" />
        <line x1="402" y1="164" x2="452" y2="164" stroke="#334155" strokeWidth="2.2" />

        <rect x="24" y="80" width="152" height="60" rx="4" fill="#0f172a" stroke="#0f172a" strokeWidth="2" />
        <text x="100" y="106" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
          Programming
        </text>
        <text x="100" y="124" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
          Paradigms
        </text>

        <rect
          x="262"
          y="30"
          width="140"
          height="52"
          rx="4"
          fill={imp.fill}
          stroke={imp.stroke}
          strokeWidth="2.2"
          strokeDasharray={imp.isBlank ? '5,3' : undefined}
        />
        <text x="332" y="61" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={imp.text}>
          {imp.isBlank ? '? (Blank)' : 'Imperative'}
        </text>

        <rect
          x="262"
          y="138"
          width="140"
          height="52"
          rx="4"
          fill={dec.fill}
          stroke={dec.stroke}
          strokeWidth="2.2"
          strokeDasharray={dec.isBlank ? '5,3' : undefined}
        />
        <text x="332" y="169" textAnchor="middle" fontSize="13.5" fontWeight="800" fill={dec.text}>
          {dec.isBlank ? '? (Blank)' : 'Declarative'}
        </text>

        <rect x="452" y="16" width="184" height="82" rx="4" fill="#f8fafc" stroke="#0f766e" strokeWidth="2" />
        {impSub.map((item, idx) => (
          <text
            key={item.key}
            x="468"
            y={40 + idx * 22}
            fontSize="12.5"
            fontWeight="700"
            fill={blank === item.key ? '#c2410c' : '#0f172a'}
          >
            • {blank === item.key ? '? (Missing)' : item.label}
          </text>
        ))}

        <rect x="452" y="124" width="184" height="82" rx="4" fill="#f8fafc" stroke="#1d4ed8" strokeWidth="2" />
        {decSub.map((item, idx) => (
          <text
            key={item.key}
            x="468"
            y={148 + idx * 22}
            fontSize="12.5"
            fontWeight="700"
            fill={blank === item.key ? '#c2410c' : '#0f172a'}
          >
            • {blank === item.key ? '? (Missing)' : item.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function renderClassDiagram(d) {
  const blank = d.blankSection || '';
  const stateItems = d.stateItems || ['Name', 'Age', 'Colour', 'Sex'];
  const behaviourItems = d.behaviourItems || ['Eating()', 'Drinking()', 'Running()'];
  const classTitle = d.className || 'Class';

  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 600 200" role="img" aria-label="OOP Class State and Behaviour Diagram">
        <line x1="168" y1="100" x2="290" y2="54" stroke="#334155" strokeWidth="2.4" />
        <line x1="168" y1="100" x2="290" y2="146" stroke="#334155" strokeWidth="2.4" />
        <polygon points="282,50 294,52 286,62" fill="#334155" />
        <polygon points="286,138 294,148 282,150" fill="#334155" />

        <rect
          x="28"
          y="70"
          width="140"
          height="60"
          rx="4"
          fill={blank === 'class' ? '#fff7ed' : '#ecfeff'}
          stroke={blank === 'class' ? '#db5a06' : '#0f766e'}
          strokeWidth="2.2"
        />
        <text
          x="98"
          y="105"
          textAnchor="middle"
          fontSize="14"
          fontWeight="800"
          fill={blank === 'class' ? '#c2410c' : '#0f766e'}
        >
          {blank === 'class' ? '? (Blueprint)' : classTitle}
        </text>

        <rect
          x="298"
          y="14"
          width="274"
          height="78"
          rx="4"
          fill={blank === 'state' ? '#fff7ed' : '#fefce8'}
          stroke={blank === 'state' ? '#db5a06' : '#b45309'}
          strokeWidth="2"
          strokeDasharray={blank === 'state' ? '5,3' : undefined}
        />
        <text
          x="314"
          y="36"
          fontSize="12.5"
          fontWeight="800"
          fill={blank === 'state' ? '#c2410c' : '#92400e'}
        >
          {blank === 'state' ? '? (Attributes / Data)' : 'State (Attributes)'}
        </text>
        <text x="314" y="60" fontSize="12.5" fontWeight="600" fill="#1e293b">
          {stateItems.join(' • ')}
        </text>

        <rect
          x="298"
          y="108"
          width="274"
          height="78"
          rx="4"
          fill={blank === 'behaviour' ? '#fff7ed' : '#f0fdf4'}
          stroke={blank === 'behaviour' ? '#db5a06' : '#15803d'}
          strokeWidth="2"
          strokeDasharray={blank === 'behaviour' ? '5,3' : undefined}
        />
        <text
          x="314"
          y="130"
          fontSize="12.5"
          fontWeight="800"
          fill={blank === 'behaviour' ? '#c2410c' : '#15803d'}
        >
          {blank === 'behaviour' ? '? (Methods / Actions)' : 'Behaviour (Methods)'}
        </text>
        <text x="314" y="154" fontSize="12.5" fontWeight="600" fill="#1e293b">
          {behaviourItems.join(' • ')}
        </text>
      </svg>
    </div>
  );
}

function renderJavaPipeline(d) {
  const blank = d.blankStep || '';
  const steps = [
    { key: 'source', title: 'Source Code', sub: 'Welcome.java', bg: '#eff6ff', stroke: '#1d4ed8', color: '#1d4ed8' },
    { key: 'compiler', title: 'Compiler', sub: 'javac', bg: '#ecfeff', stroke: '#0f766e', color: '#0f766e' },
    { key: 'bytecode', title: 'Bytecode', sub: 'Welcome.class', bg: '#fffbeb', stroke: '#b45309', color: '#b45309' },
    { key: 'jvm', title: 'JVM Execution', sub: 'java Welcome', bg: '#f0fdf4', stroke: '#15803d', color: '#15803d' },
  ];

  return (
    <div className={styles.svgWrap}>
      <svg viewBox="0 0 680 120" role="img" aria-label="Java Compilation and Execution Pipeline">
        {steps.map((s, idx) => {
          const x = 14 + idx * 168;
          const isBlank = blank === s.key;
          return (
            <g key={s.key}>
              <rect
                x={x}
                y="22"
                width="140"
                height="72"
                rx="4"
                fill={isBlank ? '#fff7ed' : s.bg}
                stroke={isBlank ? '#db5a06' : s.stroke}
                strokeWidth="2.2"
                strokeDasharray={isBlank ? '5,3' : undefined}
              />
              <text
                x={x + 70}
                y="52"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="800"
                fill={isBlank ? '#c2410c' : s.color}
              >
                {isBlank ? '?' : s.title}
              </text>
              <text x={x + 70} y="74" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#334155">
                {isBlank ? 'Missing Stage' : s.sub}
              </text>
              {idx < steps.length - 1 && (
                <>
                  <line x1={x + 140} y1="58" x2={x + 162} y2="58" stroke="#334155" strokeWidth="2.2" />
                  <polygon points={`${x + 160},53 ${x + 168},58 ${x + 160},63`} fill="#334155" />
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function LogicVisual({ diagram }) {
  if (!diagram) return null;

  let content = null;
  switch (diagram.kind) {
    case 'bitgrid':
      content = renderBitGrid(diagram);
      break;
    case 'rasterVsVector':
      content = renderRasterVsVector();
      break;
    case 'audioSample':
      content = renderAudioSample();
      break;
    case 'bitContext':
      content = renderBitContext();
      break;
    case 'switches':
      content = renderSwitches(diagram);
      break;
    case 'blockDiagram':
      content = renderBlockDiagram(diagram);
      break;
    case 'truthTable':
      content = renderTruthTable(diagram);
      break;
    case 'kmap':
      content = renderKmap(diagram);
      break;
    case 'gateSymbol':
      content = renderGateSymbol(diagram);
      break;
    case 'circuit':
      content = renderCircuit(diagram);
      break;
    case 'timing':
      content = renderTiming(diagram);
      break;
    case 'codeBlock':
      content = renderCodeBlock(diagram);
      break;
    case 'paradigmTree':
      content = renderParadigmTree(diagram);
      break;
    case 'classDiagram':
      content = renderClassDiagram(diagram);
      break;
    case 'javaPipeline':
      content = renderJavaPipeline(diagram);
      break;
    default:
      content = null;
  }

  if (!content) return null;

  return (
    <div className={styles.visualCard}>
      {content}
      {diagram.caption && <p className={styles.caption}>{diagram.caption}</p>}
    </div>
  );
}

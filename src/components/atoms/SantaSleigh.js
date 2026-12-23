function Leg({ x, kind, far = false, delay }) {
  return (
    <g transform={`translate(${x} 38)`}>
      <path
        className={kind}
        d="M0 0L1.6 9L0.6 17M-0.6 17.2H2"
        stroke={far ? "#4a2f19" : "#6b4423"}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        style={{ animationDelay: `${delay}s` }}
      />
    </g>
  );
}

function Reindeer({ x, lead = false, delay = 0 }) {
  const farDelay = delay - 0.22;
  return (
    <g>
      <Leg x={x + 11} kind="sl-leg-b" far delay={farDelay} />
      <Leg x={x + 29} kind="sl-leg-f" far delay={farDelay} />
      <ellipse cx={x + 20} cy="36" rx="15" ry="7.5" fill="#8b5a2b" />
      <ellipse cx={x + 21} cy="39.5" rx="11" ry="3.2" fill="#c08a5a" fillOpacity="0.75" />
      <path d={`M${x + 6} 32.5C${x + 2} 30 ${x + 1.5} 35 ${x + 5.5} 35.5Z`} fill="#f5f5f4" />
      <path d={`M${x + 28} 33C${x + 31} 28 ${x + 33} 22 ${x + 35} 18L${x + 40} 19C${x + 38} 25 ${x + 36} 31 ${x + 34} 37Z`} fill="#8b5a2b" />
      <path d={`M${x + 34} 18.5C${x + 36} 14.5 ${x + 41} 14 ${x + 46} 16.8C${x + 48.2} 18.2 ${x + 47.4} 21 ${x + 44.6} 21C${x + 41} 21.2 ${x + 37} 21.8 ${x + 35} 20.8Z`} fill="#8b5a2b" />
      <ellipse cx={x + 36.2} cy="15.6" rx="2.6" ry="1.1" transform={`rotate(-35 ${x + 36.2} 15.6)`} fill="#6b4423" />
      <path
        d={`M${x + 37} 15C${x + 36} 11 ${x + 35} 8 ${x + 32} 5.6M${x + 35.6} 10L${x + 32.4} 9.4M${x + 39.4} 15C${x + 40.4} 11 ${x + 42} 8 ${x + 44.4} 5.8M${x + 41.4} 10L${x + 44} 10.6`}
        stroke="#e7c79a"
        strokeWidth="1.3"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={x + 40.2} cy="17.2" r="0.8" fill="#1c1917" />
      {lead ? (
        <>
          <circle cx={x + 46.8} cy="18.6" r="3.2" fill="#f87171" fillOpacity="0.35" />
          <circle cx={x + 46.8} cy="18.6" r="1.7" fill="#ef4444" />
        </>
      ) : (
        <circle cx={x + 46.8} cy="18.6" r="1.5" fill="#3b2416" />
      )}
      <path d={`M${x + 30} 30.5C${x + 32.5} 33.5 ${x + 35.5} 33.5 ${x + 37} 30`} stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx={x + 33.8} cy="33.8" r="1.4" fill="#fbbf24" />
      <path d={`M${x + 17} 29V43`} stroke="#dc2626" strokeWidth="2.2" />
      <Leg x={x + 14} kind="sl-leg-b" delay={delay} />
      <Leg x={x + 32} kind="sl-leg-f" delay={delay} />
    </g>
  );
}

export default function SantaSleigh() {
  return (
    <div aria-hidden="true" className="festive-sleigh">
      <span className="festive-sleigh-trail" />
      <svg viewBox="0 0 170 62" focusable="false">
        <path d="M60 24C70 28 76 31 86 33M88 33C102 31 116 31 130 33" stroke="#a16207" strokeWidth="0.9" fill="none" />
        <Reindeer x={72} delay={-0.1} />
        <Reindeer x={118} lead />
        <rect x="6" y="17" width="12" height="12" rx="1" fill="#16a34a" />
        <rect x="11" y="17" width="2" height="12" fill="#fde047" />
        <rect x="6" y="22" width="12" height="2" fill="#fde047" />
        <rect x="14" y="9.5" width="10" height="10" rx="1" fill="#2563eb" />
        <rect x="18" y="9.5" width="2" height="10" fill="#fde047" />
        <rect x="14" y="13.5" width="10" height="2" fill="#fde047" />
        <path d="M19 9.5C16.5 6.5 14.6 8.6 18.6 9.6M19.4 9.5C21.8 6.5 23.6 8.6 19.6 9.6" stroke="#fde047" strokeWidth="1.1" strokeLinecap="round" fill="none" />
        <path d="M26 35C25 25 30 18.5 38 18.5C46 18.5 50 25 49 35Z" fill="#dc2626" />
        <rect x="26.6" y="29" width="22" height="3" fill="#111827" />
        <rect x="35.4" y="28.6" width="4" height="3.8" rx="0.6" fill="none" stroke="#fbbf24" strokeWidth="1" />
        <path d="M44 23.5C49 24.5 53 25 57 24.2" stroke="#dc2626" strokeWidth="5" strokeLinecap="round" fill="none" />
        <circle cx="57.4" cy="24.2" r="2.7" fill="#f8fafc" />
        <circle cx="60.2" cy="24.2" r="2.3" fill="#111827" />
        <circle cx="39" cy="14" r="5" fill="#fcd5b5" />
        <path d="M33 13.5C32 21 35 25.5 39 25.5C43 25.5 46 21 45 13.5C43 16.5 35 16.5 33 13.5Z" fill="#f8fafc" />
        <path d="M36 16.2C37.5 15 38.5 15.3 39.2 16C39.8 15.3 40.8 15 42.4 16.2C40.8 17.4 37.6 17.4 36 16.2Z" fill="#e2e8f0" />
        <circle cx="41.4" cy="14.4" r="1" fill="#f59e8b" />
        <circle cx="41.2" cy="12.2" r="0.7" fill="#1f2937" />
        <path d="M34 10C34 4 40 2 44 5C46 7 45.4 9 45 10Z" fill="#dc2626" />
        <path d="M35.5 6C31 3.5 28 5 27 9.2C29 8.2 31.4 8.2 34.4 9.4Z" fill="#dc2626" />
        <circle cx="27" cy="9.6" r="2.1" fill="#f8fafc" />
        <rect x="32.8" y="8.8" width="13" height="3.2" rx="1.6" fill="#f8fafc" />
        <path d="M3 18C1 26 3 38 8 44C11 48 16 50 24 50H52C60 50 64 45 66 38L68 31C61 33 56 35 49 35H28C21 35 15 31 12 25C10 21 7 17 3 18Z" fill="#b91c1c" />
        <path d="M3 18C7 17 10 21 12 25C15 31 21 35 28 35H49C56 35 61 33 68 31" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <path d="M18 43C22 39 29 40 27 44.5M34 44.5C38 40 45 41 43 45" stroke="#fbbf24" strokeWidth="1.1" strokeLinecap="round" fill="none" />
        <path d="M16 50V56M46 50V56" stroke="#fbbf24" strokeWidth="2" />
        <path d="M4 56H58C64 56 69 52 69 47C69 43 65 42 63 45" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}

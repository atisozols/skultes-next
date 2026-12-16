// Ozols Wrapped 2026 — one story card as a 1080×1920 image, drawn with Satori
// (next/og). Satori supports a subset of CSS: every element with more than one
// child needs display:flex, and there is no CSS grid.

const ACC = '#ff2429';
const ALT = '#808080';
const CON = '#1c1c1e';
const DIM = 'rgba(255, 255, 255, 0.1)';

const isOne = (n) => n % 10 === 1 && n % 100 !== 11;

// Big numbers shrink to fit the card's 936px text width. Widths are Inter 900
// advance widths in em; the -0.039em letter spacing matches the big numbers.
const EM = { ',': 0.3, '.': 0.3, ':': 0.3, ' ': 0.26 };
const CONTENT = 936;
const fitSize = (text, max) => {
  const t = String(text);
  const em = [...t].reduce((w, ch) => w + (EM[ch] ?? 0.72), 0) - 0.039 * (t.length - 1);
  return Math.min(max, Math.floor((CONTENT * 0.97) / em));
};

const BigNumber = ({ children, max = 360, color = ACC, mt = 18 }) => {
  const size = fitSize(children, max);
  return (
    <div style={{ display: 'flex', marginTop: mt, fontSize: size, lineHeight: `${Math.round(size * 0.94)}px`, fontWeight: 900, letterSpacing: Math.round(size * -0.039), color }}>
      {children}
    </div>
  );
};

const Eyebrow = ({ children, mt = 150 }) => (
  <div style={{ display: 'flex', marginTop: mt, fontSize: 36, lineHeight: '48px', fontWeight: 600, letterSpacing: 2.5, color: ALT }}>
    {children}
  </div>
);

const Line = ({ children, mt = 42 }) => (
  <div style={{ display: 'flex', marginTop: mt, fontSize: 60, lineHeight: '84px', fontWeight: 300, color: '#ffffff' }}>{children}</div>
);

const Title = ({ children, size = 156 }) => (
  <div style={{ display: 'flex', marginTop: 30, fontFamily: 'Bakbak', fontSize: size, lineHeight: `${Math.round(size * 1.04)}px`, color: '#ffffff' }}>
    {children}
  </div>
);

const Col = ({ children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>{children}</div>
);

const Small = ({ children, color = ALT, weight = 500 }) => (
  <div style={{ display: 'flex', fontSize: 36, lineHeight: '48px', fontWeight: weight, color }}>{children}</div>
);

function Visits({ n, line, days }) {
  // days: 53 weeks × 7 days, Monday first; null = outside the year, 1/true = visit.
  const weeks = [];
  for (let w = 0; w * 7 < days.length; w += 1) weeks.push(days.slice(w * 7, w * 7 + 7));
  return (
    <Col>
      <Eyebrow>APMEKLĒJUMI 2026. GADĀ</Eyebrow>
      <BigNumber>{String(n)}</BigNumber>
      <div style={{ display: 'flex', marginTop: 12, fontSize: 72, lineHeight: '96px', fontWeight: 700 }}>{isOne(n) ? 'apmeklējums' : 'apmeklējumi'}</div>
      <Line>{line}</Line>
      <div style={{ display: 'flex', marginTop: 84, gap: 5 }}>
        {weeks.map((wk, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {wk.map((on, j) => (
              <div key={j} style={{ width: 12, height: 12, borderRadius: 3, background: on === null ? 'transparent' : on ? ACC : DIM }} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: 896, marginTop: 24 }}>
        <Small>Janv.</Small>
        <Small>Jūn.</Small>
        <Small>Dec.</Small>
      </div>
    </Col>
  );
}

function Hour({ hour, count, total, hist }) {
  const max = Math.max(...Object.values(hist));
  const hh = (h) => String(h).padStart(2, '0');
  const bars = [];
  for (let h = 4; h < 24; h += 1) {
    const v = hist[h] || 0;
    bars.push({ h, height: v ? Math.max(9, Math.round((330 * v) / max)) : 9, bg: h === hour ? ACC : v ? 'rgba(255, 255, 255, 0.35)' : DIM });
  }
  const line = total === 1 ? 'Tavs vienīgais apmeklējums sākās šajā stundā.' : `Šajā stundā sākās ${count} no taviem ${total} apmeklējumiem.`;
  return (
    <Col>
      <Eyebrow>TAVA STUNDA</Eyebrow>
      <BigNumber max={312} color="#ffffff">{`${hh(hour)}:00`}</BigNumber>
      <div style={{ display: 'flex', marginTop: 18, fontSize: 48, lineHeight: '72px', fontWeight: 500, color: ACC }}>
        {hh(hour)}:00 – {hh(hour + 1)}:00
      </div>
      <Line>{line}</Line>
      <div style={{ display: 'flex', marginTop: 'auto', alignItems: 'flex-end', gap: 9, height: 336 }}>
        {bars.map((b) => (
          <div key={b.h} style={{ flex: 1, height: b.height, borderRadius: 6, background: b.bg }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, marginBottom: 60 }}>
        {['04', '09', '14', '19', '23'].map((t) => (
          <Small key={t}>{t}</Small>
        ))}
      </div>
    </Col>
  );
}

const ABBR = ['P', 'O', 'T', 'C', 'Pk', 'S', 'Sv'];

function Day({ fav, counts, title, line }) {
  const max = Math.max(...counts);
  const size = title.length <= 9 ? 156 : title.length < 14 ? 132 : 120;
  return (
    <Col>
      <Eyebrow>TAVA DIENA</Eyebrow>
      <Title size={size}>{title}</Title>
      <Line>{line}</Line>
      <div style={{ display: 'flex', marginTop: 'auto', marginBottom: 84, alignItems: 'flex-end', gap: 18, height: 504 }}>
        {counts.map((c, i) => {
          const on = fav.includes(i);
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: 24 }}>
              <Small color={on ? '#ffffff' : ALT} weight={600}>
                {String(c)}
              </Small>
              <div style={{ width: '100%', height: Math.max(12, Math.round((360 * c) / max)), borderRadius: 12, background: on ? ACC : 'rgba(255, 255, 255, 0.2)' }} />
              <Small color={on ? '#ffffff' : ALT} weight={on ? 600 : 500}>
                {ABBR[i]}
              </Small>
            </div>
          );
        })}
      </div>
    </Col>
  );
}

function Club({ total, rows }) {
  return (
    <Col>
      <Eyebrow mt={132}>OZOLA 2026. GADS</Eyebrow>
      <BigNumber max={252}>{total}</BigNumber>
      <div style={{ display: 'flex', marginTop: 12, fontSize: 72, lineHeight: '96px', fontWeight: 700 }}>apmeklējumi kopā</div>
      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 72, background: CON, borderRadius: 36 }}>
        {rows.map(([a, b], i) => (
          <div
            key={a}
            style={{ display: 'flex', justifyContent: 'space-between', padding: '30px 42px', borderTop: i ? '1.5px solid #2c2c2e' : 'none', fontSize: 42, lineHeight: '60px' }}
          >
            <span style={{ color: '#a0a0a0' }}>{a}</span>
            <span style={{ fontWeight: 500 }}>{b}</span>
          </div>
        ))}
      </div>
      <Line mt={66}>Paldies, ka biji daļa no tā.</Line>
    </Col>
  );
}

const MONTH_ABBR = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

function Private({ hours, months }) {
  const max = Math.max(...months, 0.25);
  const top = months.indexOf(Math.max(...months));
  const unit = Number.isInteger(hours) && isOne(hours) ? 'stundu' : 'stundas';
  return (
    <Col>
      <Eyebrow>TAVA PRIVĀTĀ ZĀLE</Eyebrow>
      <Line mt={30}>Pavisam privāti tu pavadīji</Line>
      <BigNumber mt={6}>{String(hours)}</BigNumber>
      <div style={{ display: 'flex', marginTop: 12, fontSize: 72, lineHeight: '96px', fontWeight: 700 }}>{unit}</div>
      <div style={{ display: 'flex', marginTop: 'auto', marginBottom: 84, alignItems: 'flex-end', gap: 12, height: 420 }}>
        {months.map((h, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: 24 }}>
            <div style={{ width: '100%', height: h ? Math.max(12, Math.round((330 * h) / max)) : 12, borderRadius: 9, background: i === top && h ? ACC : h ? 'rgba(255, 255, 255, 0.35)' : DIM }} />
            <Small color={i === top && h ? '#ffffff' : ALT} weight={i === top && h ? 600 : 500}>
              {MONTH_ABBR[i]}
            </Small>
          </div>
        ))}
      </div>
    </Col>
  );
}

const BODIES = { visits: Visits, hour: Hour, day: Day, private: Private, club: Club };

export default function StoryCard({ props, logo }) {
  const Body = BODIES[props.type];
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        display: 'flex',
        flexDirection: 'column',
        padding: '96px 72px 96px',
        background: '#000000',
        color: '#ffffff',
        fontFamily: 'Inter',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src={logo} width={309} height={84} alt="Ozols sporta klubs" />
        <div style={{ display: 'flex', fontSize: 60, lineHeight: '72px', fontWeight: 900, letterSpacing: -1, color: ACC }}>2026</div>
      </div>
      <Body {...props} />
      <div style={{ display: 'flex', marginTop: 'auto' }}>
        <Small color="#ffffff">ozols.club</Small>
      </div>
    </div>
  );
}

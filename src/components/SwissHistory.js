
import React, { useState } from 'react';

const TEAM_NAMES = {
  DD: 'Dad FPS & The Dial-Up kid',
  DA: 'Deadly Alliance',
  SS: 'Shield and Spear',
  MK: 'Missile knows where it isnt',
  FC: 'Fleet CMD',
  FR: 'Fixed or Random',
  '3F': 'ThirdFeather',
  NE: 'NauseousEmoji',
};

const TEAM_ORDER = [
  'DD', 'DA', 'SS', 'MK', 'FC', 'FR', '3F', 'NE'
];

const COLORS = [
  '#ff3f65',
  '#ff6658',
  '#ff9f43',
  '#f4d35e',
  '#77d66b',
  '#28d4b4',
  '#3cbfff',
  '#5174ff'
];

const match = (
  left,
  right,
  leftScore = null,
  rightScore = null,
  label = ''
) => ({
  left,
  right,
  leftScore,
  rightScore,
  label
});

// ============================================================
// TOURNAMENT DATA
// ============================================================

const ROUNDS = [
  [
    match('3F', 'DD', 0, 2),
    match('FC', 'MK', 1, 2),
    match('NE', 'FR', 0, 0),
    match('DA', 'SS', 2, 0)
  ],
  [
    match('DA', 'DD', 0, 2),
    match('SS', 'FC', 2, 0),
    match('3F', 'FR', 0, 2),
    match('MK', 'NE', 2, 0)
  ],
  [
    match('FC', '3F', 2, 0),
    match('DD', 'MK', 2, 0),
    match('FR', 'DA', 0, 2),
    match('SS', 'NE', 2, 0)
  ],
  [
    match('DD', 'SS', 2, 0),
    match('MK', 'DA', 0, 2),
    match('FR', 'FC', 0, 2),
    match('NE', '3F', 0, 2)
  ],
  [
    match('DD', 'DA', null, null, 'Grand Final'),
    match('MK', '3F', null, null, 'Bonus Round'),
    match('FR', 'SS', null, null, 'Bonus Round'),
    match('NE', 'FC', null, null, 'Bonus Round')
  ]
];

const SWISS_ROUNDS = 4;

const finished = m =>
  Number.isFinite(m.leftScore) &&
  Number.isFinite(m.rightScore);

// ============================================================
// CALCULATE STANDINGS
// ============================================================

function calculateStandings(roundCount) {
  const teams = {};

  TEAM_ORDER.forEach(code => {
    teams[code] = {
      code,
      points: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      played: 0,
      opponents: [],
      omw: 0
    };
  });

  ROUNDS
    .slice(0, Math.min(roundCount, SWISS_ROUNDS))
    .forEach(round => {
      round.filter(finished).forEach(m => {
        const a = teams[m.left];
        const b = teams[m.right];

        a.played += 1;
        b.played += 1;

        a.opponents.push(b.code);
        b.opponents.push(a.code);

        if (m.leftScore === m.rightScore) {
          a.draws += 1;
          b.draws += 1;

          a.points += 1;
          b.points += 1;
        } else {
          const winner =
            m.leftScore > m.rightScore ? a : b;

          const loser =
            winner === a ? b : a;

          winner.wins += 1;
          winner.points += 3;

          loser.losses += 1;
        }
      });
    });

  // Calculate OMW with a 33.33% floor.

  TEAM_ORDER.forEach(code => {
    const team = teams[code];

    if (team.opponents.length) {
      team.omw = team.opponents.reduce(
        (sum, opponentCode) => {
          const opponent = teams[opponentCode];

          return sum + Math.max(
            1 / 3,
            opponent.points / (3 * opponent.played)
          );
        },
        0
      ) / team.opponents.length;
    }
  });

  return TEAM_ORDER
    .map(code => teams[code])
    .sort((a, b) =>
      b.points - a.points ||
      Math.round(b.omw * 1e10) -
        Math.round(a.omw * 1e10) ||
      TEAM_ORDER.indexOf(a.code) -
        TEAM_ORDER.indexOf(b.code)
    );
}

const STANDINGS = calculateStandings(SWISS_ROUNDS);

const RANKS = {};

STANDINGS.forEach((team, index) => {
  RANKS[team.code] = index + 1;
});

const teamColor = code => COLORS[RANKS[code] - 1];

const roundHeading =
  'text-xl font-bold text-center ' +
  'border-b border-ionized-blue/50 pb-3 mb-3';

const heading =
  'text-3xl font-bold text-ionized-blue ' +
  'border-b-2 border-ionized-blue pb-2';

// ============================================================
// SORT AND CLASSIFY MATCHUPS
// ============================================================

function sortPairings(pairings) {
  return pairings.slice().sort((a, b) =>
    (RANKS[a.left] + RANKS[a.right]) -
    (RANKS[b.left] + RANKS[b.right]) ||

    Math.min(RANKS[a.left], RANKS[a.right]) -
    Math.min(RANKS[b.left], RANKS[b.right])
  );
}

function matchupLevel(m) {
  const difference = Math.abs(
    RANKS[m.left] - RANKS[m.right]
  );

  if (difference <= 3) {
    return {
      name: 'EVEN',
      color: '#4ade80',
      difference
    };
  }

  if (difference === 4) {
    return {
      name: 'UNEVEN',
      color: '#facc15',
      difference
    };
  }

  return {
    name: 'STOMP',
    color: '#f87171',
    difference
  };
}

// ============================================================
// COLORED TEAM MARKER
// ============================================================

function TeamMark({ code, selected, toggle }) {
  const color = teamColor(code);

  return (
    <button
      type="button"
      title={
        TEAM_NAMES[code] +
        ' — Rank ' +
        RANKS[code]
      }
      aria-pressed={selected === code}
      onClick={() => toggle(code)}
      className="font-bold text-sm rounded px-2 py-1"
      style={{
        color,
        border: '1px solid ' + color,
        backgroundColor:
          selected === code
            ? color + '35'
            : color + '12'
      }}
    >
      {code}
    </button>
  );
}

// ============================================================
// INDIVIDUAL PAIRING
// ============================================================

function Pairing({ pairing, selected, toggle }) {
  const level = matchupLevel(pairing);
  const done = finished(pairing);

  const highlighted =
    selected === pairing.left ||
    selected === pairing.right;

  const scoreColor = (a, b) =>
    a === b
      ? '#ffffff'
      : a > b
      ? '#4ade80'
      : '#f87171';

  return (
    <div
      className="rounded p-2 bg-space-dark/80"
      style={{
        border: '1px solid ' + level.color,

        opacity:
          selected && !highlighted
            ? 0.3
            : 1,

        boxShadow:
          highlighted
            ? '0 0 8px ' + level.color
            : 'none'
      }}
    >
      <div
        className="flex justify-between text-xs font-bold mb-2"
        style={{ color: level.color }}
      >
        <span>{level.name}</span>
        <span>Δ {level.difference}</span>
      </div>

      <div className="flex items-center justify-between gap-1 whitespace-nowrap">

        <TeamMark
          code={pairing.left}
          selected={selected}
          toggle={toggle}
        />

        <span className="font-bold text-sm">
          {done ? (
            <>
              <span
                style={{
                  color: scoreColor(
                    pairing.leftScore,
                    pairing.rightScore
                  )
                }}
              >
                {pairing.leftScore}
              </span>

              {' : '}

              <span
                style={{
                  color: scoreColor(
                    pairing.rightScore,
                    pairing.leftScore
                  )
                }}
              >
                {pairing.rightScore}
              </span>
            </>
          ) : (
            'VS'
          )}
        </span>

        <TeamMark
          code={pairing.right}
          selected={selected}
          toggle={toggle}
        />

      </div>

      {pairing.label && (
        <div className="text-xs text-center text-metallic-grey mt-2">
          {pairing.label}
        </div>
      )}
    </div>
  );
}

// ============================================================
// HORIZONTAL FLOW COLUMN
// Based on the original working implementation.
// ============================================================

function FlowColumn({ title, results, children }) {
  const width = results ? 136 : 190;

  return (
    <div
      className="border border-ionized-blue/60 rounded-lg bg-space-dark/90 p-3"
      style={{
        flex: '1 0 ' + width + 'px',
        minWidth: width,
        boxSizing: 'border-box'
      }}
    >
      <h3 className={roundHeading}>
        {title}
      </h3>

      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

// ============================================================
// INTERMEDIATE ROUND RESULTS
// ============================================================

function RoundResults({ number, selected, toggle }) {
  const groups = {};

  calculateStandings(number).forEach(team => {
    if (!groups[team.points]) {
      groups[team.points] = [];
    }

    groups[team.points].push(team.code);
  });

  return (
    <FlowColumn
      title={'R' + number + ' Results'}
      results
    >
      {Object.keys(groups)
        .map(Number)
        .sort((a, b) => b - a)
        .map(points => {

          const ratio = points / (number * 3);

          const color =
            ratio >= 2 / 3
              ? '#4ade80'
              : ratio < 1 / 3
              ? '#f87171'
              : '#94a3b8';

          return (
            <div
              key={points}
              className="rounded-lg overflow-hidden"
              style={{
                border: '1px solid ' + color
              }}
            >
              <div
                className="text-center font-bold py-1"
                style={{
                  color,
                  backgroundColor: color + '15'
                }}
              >
                {points} {points === 1 ? 'Pt' : 'Pts'}
              </div>

              <div className="flex flex-wrap justify-center gap-1 p-2">
                {groups[points]
                  .slice()
                  .sort((a, b) => RANKS[a] - RANKS[b])
                  .map(code => (
                    <span
                      key={code}
                      style={{
                        opacity:
                          selected && selected !== code
                            ? 0.3
                            : 1
                      }}
                    >
                      <TeamMark
                        code={code}
                        selected={selected}
                        toggle={toggle}
                      />
                    </span>
                  ))}
              </div>
            </div>
          );
        })}
    </FlowColumn>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function SwissHistory() {
  const [selected, setSelected] = useState('');

  const toggle = code =>
    setSelected(previous =>
      previous === code ? '' : code
    );

  const counts = {
    EVEN: 0,
    UNEVEN: 0,
    STOMP: 0
  };

  ROUNDS.forEach(round => {
    round.forEach(m => {
      if (
        selected === m.left ||
        selected === m.right
      ) {
        counts[matchupLevel(m).name] += 1;
      }
    });
  });

  return (
    <section
      className="mb-10 text-starlight-white"
      style={{
        minWidth: 0,
        maxWidth: '100%'
      }}
    >

      {/* ==========================================
          STANDINGS TABLE
          ========================================== */}

      <h2 className={heading}>
        Standings
      </h2>

      <div className="bg-space-dark rounded-lg border border-ionized-blue/60 p-3 mt-4 overflow-x-auto">

        <div className="flex items-center justify-between flex-wrap gap-2 mb-3 text-sm text-metallic-grey">

          <span>
            Select a team to highlight its matches.
          </span>

          <div className="flex items-center gap-2 text-xs">

            <span>STRONG</span>

            <span
              style={{
                width: 120,
                height: 7,
                borderRadius: 4,
                background:
                  'linear-gradient(90deg,' +
                  COLORS.join(',') +
                  ')'
              }}
            />

            <span>WEAK</span>

          </div>
        </div>

        <table
          className="w-full text-left text-sm"
          style={{ minWidth: 490 }}
        >
          <thead className="text-metallic-grey border-b border-metallic-grey">
            <tr>
              <th className="p-2">Rank</th>
              <th className="p-2">Team</th>

              <th className="p-2 text-center">
                W–L–D
              </th>

              <th className="p-2 text-right">
                OMW
              </th>

              <th className="p-2 text-right">
                Points
              </th>
            </tr>
          </thead>

          <tbody>
            {STANDINGS.map(team => (
              <tr
                key={team.code}
                className="border-b border-metallic-grey/30"
                style={{
                  backgroundColor:
                    selected === team.code
                      ? teamColor(team.code) + '20'
                      : 'transparent'
                }}
              >

                <td
                  className="p-2 font-bold"
                  style={{
                    color: teamColor(team.code)
                  }}
                >
                  {RANKS[team.code]}
                </td>

                <td className="p-2">
                  <div className="flex items-center gap-2">

                    <TeamMark
                      code={team.code}
                      selected={selected}
                      toggle={toggle}
                    />

                    <button
                      type="button"
                      className="text-left"
                      onClick={() => toggle(team.code)}
                    >
                      {TEAM_NAMES[team.code]}
                    </button>

                  </div>
                </td>

                <td className="p-2 text-center">
                  {team.wins}–{team.losses}–{team.draws}
                </td>

                <td className="p-2 text-right">
                  {team.played
                    ? (team.omw * 100).toFixed(2) + '%'
                    : '—'}
                </td>

                <td className="p-2 text-right font-bold">
                  {team.points}
                </td>

              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-xs text-metallic-grey mt-3">
          Swiss standings only. OMW floor: 33.33%.
        </p>

      </div>

      {/* ==========================================
          SWISS HISTORY HEADER
          ========================================== */}

      <h2 className={heading + ' mt-8'}>
        Swiss Tournament Progress
      </h2>

      <div className="flex flex-wrap justify-between items-center gap-3 my-4">

        <div className="flex flex-wrap gap-3 text-xs font-bold">

          <span style={{ color: '#4ade80' }}>
            EVEN · Δ 0–3
          </span>

          <span style={{ color: '#facc15' }}>
            UNEVEN · Δ 4
          </span>

          <span style={{ color: '#f87171' }}>
            STOMP · Δ 5+
          </span>

        </div>

        <select
          aria-label="Highlight team"
          value={selected}
          onChange={e => setSelected(e.target.value)}
          className="bg-space-dark text-starlight-white border border-ionized-blue rounded p-2"
        >
          <option value="">
            All teams
          </option>

          {STANDINGS.map(team => (
            <option
              key={team.code}
              value={team.code}
            >
              {TEAM_NAMES[team.code]}
            </option>
          ))}
        </select>

      </div>

      {selected && (
        <div className="text-sm mb-4">
          {TEAM_NAMES[selected]}:
          {' '}{counts.EVEN} Even
          {' · '}{counts.UNEVEN} Uneven
          {' · '}{counts.STOMP} Stomp
          {' '}(including scheduled matches)
        </div>
      )}

      {/* ==========================================
          HORIZONTAL SWISS HISTORY

          Round 1 | Results
          Round 2 | Results
          Round 3 | Results
          Round 4 | Results
          Round 5
          ========================================== */}

      <div
        className="swiss-history-scroll overflow-x-auto pb-4"
        style={{
          width: '100%',
          maxWidth: '100%',
          scrollbarWidth: 'thin',
          scrollbarColor: '#38bdf8 #0f172a'
        }}
      >
        <div
          className="flex gap-3 items-stretch"
          style={{ minWidth: 1590 }}
        >

          {ROUNDS.map((round, index) => (
            <React.Fragment key={index}>

              {/* Pairings column */}

              <FlowColumn
                title={'Round ' + (index + 1)}
              >
                {sortPairings(round).map(pairing => (
                  <Pairing
                    key={
                      pairing.left +
                      '-' +
                      pairing.right
                    }
                    pairing={pairing}
                    selected={selected}
                    toggle={toggle}
                  />
                ))}
              </FlowColumn>

              {/* Intermediate results column */}

              {index < SWISS_ROUNDS && (
                <RoundResults
                  number={index + 1}
                  selected={selected}
                  toggle={toggle}
                />
              )}

            </React.Fragment>
          ))}

        </div>
      </div>

      <p className="text-xs text-metallic-grey mt-3">
        Rank colors and matchup ordering use overall
        Swiss standings. Δ is the rank difference,
        not the match score. Round 5 is not part
        of Swiss qualification.
      </p>

    </section>
  );
}

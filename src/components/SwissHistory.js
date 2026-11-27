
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

const match = (
  left,
  right,
  leftScore = null,
  rightScore = null
) => ({
  left,
  right,
  leftScore,
  rightScore,
});

// Tournament results
const ROUNDS = [
  {
    number: 1,
    pairings: [
      match('3F', 'DD', 0, 2),
      match('FC', 'MK', 1, 2),
      match('NE', 'FR', 0, 0),
      match('DA', 'SS', 2, 0),
    ],
  },
  {
    number: 2,
    pairings: [
      match('DA', 'DD', 0, 2),
      match('SS', 'FC', 2, 0),
      match('3F', 'FR', 0, 2),
      match('MK', 'NE', 2, 0),
    ],
  },
  {
    number: 3,
    pairings: [
      match('FC', '3F', 2, 0),
      match('DD', 'MK', 2, 0),
      match('FR', 'DA', 0, 2),
      match('SS', 'NE', 2, 0),
    ],
  },
  {
    number: 4,
    pairings: [
      match('DD', 'SS', 2, 0),
      match('MK', 'DA', 0, 2),
      match('FR', 'FC', 0, 2),
      match('NE', '3F', 0, 2),
    ],
  },
  {
    number: 5,
    pairings: [
      match('DD', 'DA'),
      match('MK', '3F'),
      match('FR', 'SS'),
      match('NE', 'FC'),
    ],
  },
];

const SWISS_ROUND_COUNT = 4;

const RANK_COLORS = [
  '#ff3f65',
  '#ff6658',
  '#ff9f43',
  '#f4d35e',
  '#77d66b',
  '#28d4b4',
  '#3cbfff',
  '#5174ff',
];

const DISPLAY_ORDER = [
  'DD',
  'DA',
  'SS',
  'MK',
  'FC',
  'FR',
  '3F',
  'NE',
];

const isFinished = (m) =>
  Number.isFinite(m.leftScore) &&
  Number.isFinite(m.rightScore);

// Calculate points, records and OMW
export function calculateStandings(rounds = ROUNDS) {
  const teams = Object.fromEntries(
    DISPLAY_ORDER.map((code) => [
      code,
      {
        code,
        points: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        played: 0,
        opponents: [],
        omw: null,
      },
    ])
  );

  rounds
    .filter((round) => round.number <= SWISS_ROUND_COUNT)
    .forEach((round) => {
      round.pairings.filter(isFinished).forEach((m) => {
        const left = teams[m.left];
        const right = teams[m.right];

        left.played++;
        right.played++;

        left.opponents.push(m.right);
        right.opponents.push(m.left);

        if (m.leftScore === m.rightScore) {
          left.draws++;
          right.draws++;
          left.points++;
          right.points++;
        } else {
          const [winner, loser] =
            m.leftScore > m.rightScore
              ? [left, right]
              : [right, left];

          winner.wins++;
          winner.points += 3;
          loser.losses++;
        }
      });
    });

  Object.values(teams).forEach((team) => {
    const opponents = team.opponents
      .map((code) => teams[code])
      .filter((opponent) => opponent.played > 0);

    if (opponents.length) {
      team.omw =
        opponents.reduce(
          (sum, opponent) =>
            sum +
            Math.max(
              1 / 3,
              opponent.points / (3 * opponent.played)
            ),
          0
        ) / opponents.length;
    }
  });

  return Object.values(teams).sort(
    (a, b) =>
      b.points - a.points ||
      Math.round((b.omw || 0) * 1e10) -
        Math.round((a.omw || 0) * 1e10) ||
      DISPLAY_ORDER.indexOf(a.code) -
        DISPLAY_ORDER.indexOf(b.code)
  );
}

// Classify matches by ranking difference
export function matchupLevel(left, right, ranks) {
  const difference = Math.abs(ranks[left] - ranks[right]);

  if (difference <= 3) {
    return {
      name: 'EVEN',
      difference,
      color: '#4ade80',
      classes: 'border-green-400/60',
    };
  }

  if (difference === 4) {
    return {
      name: 'UNEVEN',
      difference,
      color: '#facc15',
      classes: 'border-yellow-400/60',
    };
  }

  return {
    name: 'STOMP',
    difference,
    color: '#f87171',
    classes: 'border-red-400/60',
  };
}

const percent = (value) =>
  value === null ? '—' : `${(value * 100).toFixed(2)}%`;

// Existing website styling
const heading =
  'text-3xl font-bold text-ionized-blue border-b-2 border-ionized-blue pb-2';

const panel =
  'bg-space-dark p-4 rounded-lg shadow-lg border border-ionized-blue/60';

// Colored team abbreviation
function TeamMark({ code, ranks }) {
  const color = RANK_COLORS[ranks[code] - 1];

  return (
    <span
      className="inline-flex items-center justify-center rounded border font-bold text-sm px-2 py-1 whitespace-nowrap"
      style={{
        color,
        borderColor: color,
        minWidth: '2.75rem',
      }}
    >
      {code}
    </span>
  );
}

// Individual matchup card
function Matchup({ pairing, ranks, selectedTeam, label }) {
  const level = matchupLevel(
    pairing.left,
    pairing.right,
    ranks
  );

  const finished = isFinished(pairing);

  const selected =
    selectedTeam === pairing.left ||
    selectedTeam === pairing.right;

  const scoreColor = (a, b) =>
    a === b
      ? 'text-starlight-white'
      : a > b
      ? 'text-green-400'
      : 'text-red-400';

  return (
    <article
      className={`
        rounded-lg border p-3 bg-space-dark
        text-starlight-white transition-opacity duration-200
        ${level.classes}
        ${selectedTeam && !selected ? 'opacity-30' : ''}
        ${selected ? 'ring-2 ring-ionized-blue' : ''}
      `}
    >
      <div
        className="flex justify-between items-center text-xs font-bold mb-3"
        style={{ color: level.color }}
      >
        <span>
          {level.name}

          {label && (
            <span className="text-metallic-grey font-normal">
              {' · ' + label}
            </span>
          )}
        </span>

        <span>Δ {level.difference}</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-2 items-center">
        {/* Left team */}
        <div className="flex flex-col items-start min-w-0 gap-1">
          <TeamMark code={pairing.left} ranks={ranks} />

          <strong className="text-sm break-words w-full">
            {TEAM_NAMES[pairing.left]}
          </strong>

          <span className="text-xs text-metallic-grey">
            Rank {ranks[pairing.left]}
          </span>
        </div>

        {/* Score */}
        <div className="text-center whitespace-nowrap">
          <div className="text-xl font-bold">
            {finished ? (
              <>
                <span
                  className={scoreColor(
                    pairing.leftScore,
                    pairing.rightScore
                  )}
                >
                  {pairing.leftScore}
                </span>

                <span className="mx-1">:</span>

                <span
                  className={scoreColor(
                    pairing.rightScore,
                    pairing.leftScore
                  )}
                >
                  {pairing.rightScore}
                </span>
              </>
            ) : (
              'VS'
            )}
          </div>

          <div className="text-xs text-metallic-grey">
            {finished ? 'FINAL' : 'UPCOMING'}
          </div>
        </div>

        {/* Right team */}
        <div className="flex flex-col items-end min-w-0 gap-1 text-right">
          <TeamMark code={pairing.right} ranks={ranks} />

          <strong className="text-sm break-words w-full">
            {TEAM_NAMES[pairing.right]}
          </strong>

          <span className="text-xs text-metallic-grey">
            Rank {ranks[pairing.right]}
          </span>
        </div>
      </div>
    </article>
  );
}

function RoundResults({ roundNumber, ranks, selectedTeam }) {
  const roundStandings = calculateStandings(
    ROUNDS.filter(
      (round) => round.number <= roundNumber
    )
  );

  const groups = {};

  roundStandings.forEach((team) => {
    if (!groups[team.points]) {
      groups[team.points] = [];
    }

    groups[team.points].push(team);
  });

  const pointGroups = Object.keys(groups)
    .map(Number)
    .sort((a, b) => b - a);

  return (
    <section className={panel}>
      <header className="border-b border-ionized-blue/50 pb-3 mb-4">
        <h3 className="text-xl font-bold text-ionized-blue">
          Round {roundNumber} Results
        </h3>

        <span className="text-xs text-metallic-grey">
          Cumulative standings
        </span>
      </header>

      <div className="space-y-3">
        {pointGroups.map((points) => {
          const ratio = points / (roundNumber * 3);

          const clusterStyle =
            ratio >= 2 / 3
              ? 'border-green-400 bg-green-950/40'
              : ratio < 1 / 3
              ? 'border-red-400 bg-red-950/40'
              : 'border-starlight-white bg-gray-500/20';

          const pointStyle =
            ratio >= 2 / 3
              ? 'text-green-400'
              : ratio < 1 / 3
              ? 'text-red-400'
              : 'text-starlight-white';

          return (
            <div
              key={points}
              className={`border rounded-lg overflow-hidden ${clusterStyle}`}
            >
              <div
                className={`text-center text-xl font-bold py-2 border-b border-white/20 ${pointStyle}`}
              >
                {points} {points === 1 ? 'Point' : 'Points'}
              </div>

              <div className="p-2 space-y-2">
                {groups[points].map((team) => (
                  <div
                    key={team.code}
                    className={`
                      flex items-center gap-2 p-1 rounded
                      transition-opacity duration-200
                      ${
                        selectedTeam &&
                        selectedTeam !== team.code
                          ? 'opacity-30'
                          : ''
                      }
                      ${
                        selectedTeam === team.code
                          ? 'bg-ionized-blue/20 ring-1 ring-ionized-blue'
                          : ''
                      }
                    `}
                  >
                    <TeamMark
                      code={team.code}
                      ranks={ranks}
                    />

                    <span className="text-xs break-words">
                      {TEAM_NAMES[team.code]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// Main component
export default function SwissHistory() {
  const [selectedTeam, setSelectedTeam] = useState('');

  const standings = calculateStandings();

  const ranks = Object.fromEntries(
    standings.map((team, index) => [
      team.code,
      index + 1,
    ])
  );

  const swissRounds = ROUNDS.filter(
    (round) => round.number <= SWISS_ROUND_COUNT
  );

  const completedRounds = swissRounds.filter(
    (round) => round.pairings.every(isFinished)
  ).length;

  const allMatches = ROUNDS.flatMap(
    (round) => round.pairings
  );

  const completedMatches =
    allMatches.filter(isFinished).length;

  const teamMatches = allMatches.filter(
    (m) =>
      m.left === selectedTeam ||
      m.right === selectedTeam
  );

  const unevenMatches = teamMatches.filter(
    (m) =>
      matchupLevel(m.left, m.right, ranks).difference >= 4
  ).length;

  return (
    <section
      className="text-starlight-white mb-10 space-y-6"
      aria-label="Swiss tournament overview"
    >
      {/* Standings header */}
      <div>
        <h2 className={heading}>Standings</h2>

        <div className="flex flex-wrap items-center justify-between gap-3 mt-3 text-sm text-metallic-grey">
          <span>
            After {completedRounds} of {SWISS_ROUND_COUNT}{' '}
            Swiss rounds · {standings.length} teams
          </span>

          <span>
            {completedMatches} matches complete ·{' '}
            {allMatches.length - completedMatches} pending
          </span>
        </div>

        <div
          className="h-2 rounded-full bg-space-dark border border-ionized-blue/60 mt-3 overflow-hidden"
          role="progressbar"
          aria-label="Swiss round progress"
          aria-valuemin={0}
          aria-valuemax={SWISS_ROUND_COUNT}
          aria-valuenow={completedRounds}
        >
          <div
            className="h-full bg-ionized-blue"
            style={{
              width: `${
                (completedRounds / SWISS_ROUND_COUNT) * 100
              }%`,
            }}
          />
        </div>
      </div>

      {/* Leaderboard */}
      <div className={`${panel} overflow-x-auto`}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="text-sm text-metallic-grey">
            Select a team to highlight its matches below.
          </span>

          <span className="flex items-center gap-2 text-xs text-metallic-grey">
            HOT
            <span
              className="inline-block rounded"
              style={{
                width: 96,
                height: 6,
                background: `linear-gradient(90deg, ${RANK_COLORS.join(
                  ','
                )})`,
              }}
            />
            COLD
          </span>
        </div>

        <table className="w-full text-left text-sm min-w-[540px]">
          <thead className="text-metallic-grey border-b border-metallic-grey">
            <tr>
              <th scope="col" className="p-2">
                Rank / Team
              </th>

              <th scope="col" className="p-2 text-center">
                W–L–D
              </th>

              <th scope="col" className="p-2 text-right">
                OMW
              </th>

              <th scope="col" className="p-2 text-right">
                Points
              </th>
            </tr>
          </thead>

          <tbody>
            {standings.map((team, index) => (
              <tr
                key={team.code}
                className={`
                  border-b border-metallic-grey/30
                  ${
                    selectedTeam === team.code
                      ? 'bg-ionized-blue/20'
                      : ''
                  }
                `}
              >
                <td className="p-2">
                  <button
                    type="button"
                    aria-pressed={selectedTeam === team.code}
                    onClick={() =>
                      setSelectedTeam(
                        selectedTeam === team.code
                          ? ''
                          : team.code
                      )
                    }
                    className="flex items-center gap-2 text-left w-full hover:text-ionized-blue focus-visible:outline focus-visible:outline-ionized-blue rounded"
                  >
                    <span
                      className="font-bold w-6 text-center"
                      style={{ color: RANK_COLORS[index] }}
                    >
                      {index + 1}
                    </span>

                    <TeamMark
                      code={team.code}
                      ranks={ranks}
                    />

                    <span className="font-medium">
                      {TEAM_NAMES[team.code]}
                    </span>
                  </button>
                </td>

                <td className="p-2 text-center whitespace-nowrap">
                  {team.wins}–{team.losses}–{team.draws}
                </td>

                <td className="p-2 text-right whitespace-nowrap">
                  {percent(team.omw)}
                </td>

                <td className="p-2 text-right">
                  <span className="inline-block bg-ionized-blue text-space-dark px-3 py-1 rounded-full font-bold">
                    {team.points}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-xs text-metallic-grey mt-3">
          OMW uses a 33.33% minimum opponent match-win
          percentage. Exact points/OMW ties retain the
          supplied display order.
        </p>
      </div>

      {/* Swiss progress header */}
      <div>
        <h2 className={heading}>
          Swiss Tournament Progress
        </h2>

        <div className="flex flex-wrap items-end justify-between gap-4 mt-4">
          <div>
            <p className="text-sm text-metallic-grey mb-2">
              Matchup analysis by rank after Round{' '}
              {completedRounds}
            </p>

            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <span className="text-green-400">
                EVEN · Δ 0–3
              </span>

              <span className="text-yellow-400">
                UNEVEN · Δ 4
              </span>

              <span className="text-red-400">
                STOMP · Δ 5+
              </span>
            </div>
          </div>

          {/* Team selection */}
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-metallic-grey">
                Highlight team
              </span>

              <select
                value={selectedTeam}
                onChange={(event) =>
                  setSelectedTeam(event.target.value)
                }
                className="bg-space-dark text-starlight-white border border-ionized-blue rounded p-2 max-w-full"
              >
                <option value="">All teams</option>

                {standings.map((team) => (
                  <option
                    value={team.code}
                    key={team.code}
                  >
                    #{ranks[team.code]} ·{' '}
                    {TEAM_NAMES[team.code]}
                  </option>
                ))}
              </select>
            </label>

            {selectedTeam && (
              <div
                className="text-sm text-metallic-grey"
                aria-live="polite"
              >
                <strong className="text-starlight-white">
                  {teamMatches.length}
                </strong>{' '}
                pairings ·{' '}

                <strong className="text-starlight-white">
                  {unevenMatches}
                </strong>{' '}
                uneven / stomp
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-metallic-grey mt-3">
          Δ is the absolute gap between Swiss ranking
          positions, not a prediction or a measure of the
          actual game score. Pending matches are included
          in the highlight totals.
        </p>
      </div>

      {/* Tournament rounds */}
      <div className="swiss-rounds-grid">
        {ROUNDS.map((round) => {
          const completed =
            round.pairings.filter(isFinished).length;

          const postSwiss =
            round.number > SWISS_ROUND_COUNT;

          return (
            <section
              key={round.number}
              className={panel}
            >
              <header className="flex justify-between gap-3 items-center border-b border-ionized-blue/50 pb-3 mb-4">
                <div>
                  <h3 className="text-xl font-bold text-ionized-blue">
                    Round {round.number}
                  </h3>

                  {postSwiss && (
                    <span className="text-xs text-metallic-grey">
                      Grand Final + Bonus Round
                    </span>
                  )}
                </div>

                <div className="text-right text-xs">
                  <div className="font-bold text-starlight-white">
                    {completed === round.pairings.length
                      ? 'COMPLETE'
                      : completed
                      ? 'IN PROGRESS'
                      : 'NEXT UP'}
                  </div>

                  <div className="text-metallic-grey">
                    {completed} / {round.pairings.length}{' '}
                    matches
                  </div>
                </div>
              </header>

              <div className="space-y-3">
                {round.pairings.map((pairing, index) => (
                  <Matchup
                    key={`${pairing.left}-${pairing.right}`}
                    pairing={pairing}
                    ranks={ranks}
                    selectedTeam={selectedTeam}
                    label={
                      postSwiss
                        ? index === 0
                          ? 'Grand Final'
                          : 'Bonus Round'
                        : null
                    }
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

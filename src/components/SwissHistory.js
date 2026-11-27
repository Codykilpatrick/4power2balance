
import React, { useState } from 'react';

// ============================================================
// TEAM DATA
// ============================================================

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

const SWISS_ROUND_COUNT = 4;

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

// ============================================================
// TOURNAMENT RESULTS
// ============================================================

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

// ============================================================
// STYLING
// ============================================================

const heading =
  'text-3xl font-bold text-ionized-blue ' +
  'border-b-2 border-ionized-blue pb-2';

const panel =
  'bg-space-dark rounded-lg shadow-lg ' +
  'border border-ionized-blue/60 p-3';

const roundHeader =
  'border-b border-ionized-blue/50 pb-3 mb-3';

// ============================================================
// TOURNAMENT CALCULATIONS
// ============================================================

const isFinished = (m) =>
  Number.isFinite(m.leftScore) &&
  Number.isFinite(m.rightScore);

const percent = (value) =>
  value == null
    ? '—'
    : `${(value * 100).toFixed(2)}%`;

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
    .filter(
      (round) => round.number <= SWISS_ROUND_COUNT
    )
    .forEach((round) => {
      round.pairings
        .filter(isFinished)
        .forEach((m) => {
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

  // Calculate Opponent Match Win Percentage
  // Each opponent has a minimum MWP of 33.33%.

  Object.values(teams).forEach((team) => {
    const opponents = team.opponents
      .map((code) => teams[code])
      .filter((opponent) => opponent.played > 0);

    if (opponents.length > 0) {
      team.omw =
        opponents.reduce((sum, opponent) => {
          const matchWinPercentage =
            opponent.points /
            (3 * opponent.played);

          return (
            sum +
            Math.max(1 / 3, matchWinPercentage)
          );
        }, 0) / opponents.length;
    }
  });

  // Ranking:
  // 1. Points
  // 2. OMW
  // 3. Display order for exact ties

  return Object.values(teams).sort(
    (a, b) =>
      b.points - a.points ||
      Math.round((b.omw || 0) * 1e10) -
        Math.round((a.omw || 0) * 1e10) ||
      DISPLAY_ORDER.indexOf(a.code) -
        DISPLAY_ORDER.indexOf(b.code)
  );
}

// ============================================================
// MATCHUP CLASSIFICATION
// ============================================================

export function matchupLevel(left, right, ranks) {
  const difference = Math.abs(
    ranks[left] - ranks[right]
  );

  if (difference <= 3) {
    return {
      name: 'EVEN',
      difference,
      color: '#4ade80',
      background: 'rgba(74, 222, 128, 0.06)',
    };
  }

  if (difference === 4) {
    return {
      name: 'UNEVEN',
      difference,
      color: '#facc15',
      background: 'rgba(250, 204, 21, 0.06)',
    };
  }

  return {
    name: 'STOMP',
    difference,
    color: '#f87171',
    background: 'rgba(248, 113, 113, 0.06)',
  };
}

// Sort matches by combined strength of both teams.
// Example: Rank 1 vs Rank 2 has a combined rank of 3.

function sortPairings(pairings, ranks) {
  return [...pairings].sort((a, b) => {
    const combinedA =
      ranks[a.left] + ranks[a.right];

    const combinedB =
      ranks[b.left] + ranks[b.right];

    const bestRankA = Math.min(
      ranks[a.left],
      ranks[a.right]
    );

    const bestRankB = Math.min(
      ranks[b.left],
      ranks[b.right]
    );

    return (
      combinedA - combinedB ||
      bestRankA - bestRankB
    );
  });
}

function isGrandFinal(pairing) {
  return (
    (pairing.left === 'DD' &&
      pairing.right === 'DA') ||
    (pairing.left === 'DA' &&
      pairing.right === 'DD')
  );
}

// ============================================================
// TEAM MARKER
// ============================================================

function TeamMark({
  code,
  ranks,
  onClick,
  selected = false,
}) {
  const color =
    RANK_COLORS[ranks[code] - 1];

  return (
    <button
      type="button"
      title={`${TEAM_NAMES[code]} — Rank ${ranks[code]}`}
      onClick={onClick}
      aria-pressed={selected}
      className="
        inline-flex items-center justify-center
        rounded font-bold text-sm
        transition-all duration-200
      "
      style={{
        color,
        border: `1px solid ${color}`,
        backgroundColor: selected
          ? `${color}35`
          : `${color}12`,
        minWidth: '42px',
        padding: '4px 6px',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {code}
    </button>
  );
}

// ============================================================
// STANDINGS TABLE
// ============================================================

function StandingsTable({
  standings,
  ranks,
  selectedTeam,
  toggleTeam,
}) {
  return (
    <div className={`${panel} overflow-x-auto`}>
      <div className="
        flex flex-wrap items-center
        justify-between gap-3 mb-4
      ">
        <span className="text-sm text-metallic-grey">
          Select a team to highlight its matches.
        </span>

        {/* Strength scale */}

        <div className="
          flex items-center gap-2
          text-xs text-metallic-grey
        ">
          <span>STRONG</span>

          <div
            style={{
              width: '150px',
              height: '8px',
              borderRadius: '4px',
              background: `linear-gradient(
                90deg,
                ${RANK_COLORS.join(',')}
              )`,
            }}
          />

          <span>WEAK</span>
        </div>
      </div>

      <table
        className="w-full text-left text-sm"
        style={{ minWidth: '540px' }}
      >
        <thead className="
          text-metallic-grey
          border-b border-metallic-grey
        ">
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
          {standings.map((team, index) => {
            const color = RANK_COLORS[index];

            const selected =
              selectedTeam === team.code;

            return (
              <tr
                key={team.code}
                onClick={() =>
                  toggleTeam(team.code)
                }
                className="
                  border-b border-metallic-grey/30
                  cursor-pointer
                  transition-all duration-200
                "
                style={{
                  backgroundColor: selected
                    ? `${color}18`
                    : 'transparent',
                }}
              >
                <td
                  className="p-2 font-bold"
                  style={{ color }}
                >
                  {index + 1}
                </td>

                <td className="p-2">
                  <div className="
                    flex items-center gap-3
                  ">
                    <TeamMark
                      code={team.code}
                      ranks={ranks}
                      selected={selected}
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleTeam(team.code);
                      }}
                    />

                    <span className="font-medium">
                      {TEAM_NAMES[team.code]}
                    </span>
                  </div>
                </td>

                <td className="
                  p-2 text-center whitespace-nowrap
                ">
                  {team.wins}–{team.losses}–{team.draws}
                </td>

                <td className="
                  p-2 text-right whitespace-nowrap
                ">
                  {percent(team.omw)}
                </td>

                <td className="p-2 text-right">
                  <span
                    className="
                      inline-block font-bold
                      rounded px-3 py-1
                    "
                    style={{
                      color,
                      backgroundColor: `${color}20`,
                      minWidth: '40px',
                      textAlign: 'center',
                    }}
                  >
                    {team.points}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="
        text-xs text-metallic-grey mt-3
      ">
        OMW uses a minimum opponent match-win
        percentage of 33.33%.
      </p>
    </div>
  );
}

// ============================================================
// INDIVIDUAL MATCHUP
// ============================================================

function Matchup({
  pairing,
  ranks,
  selectedTeam,
  toggleTeam,
  label,
}) {
  const level = matchupLevel(
    pairing.left,
    pairing.right,
    ranks
  );

  const finished = isFinished(pairing);

  const selected =
    selectedTeam === pairing.left ||
    selectedTeam === pairing.right;

  const dimmed =
    selectedTeam && !selected;

  const scoreColor = (a, b) => {
    if (a === b) return '#ffffff';
    return a > b ? '#4ade80' : '#f87171';
  };

  return (
    <article
      className="
        rounded-lg p-3
        transition-all duration-200
      "
      style={{
        border: `1px solid ${level.color}`,
        backgroundColor: level.background,
        opacity: dimmed ? 0.25 : 1,
        boxShadow: selected
          ? `0 0 10px ${level.color}60`
          : 'none',
      }}
    >
      {/* Matchup classification */}

      <div
        className="
          flex items-center justify-between
          text-xs font-bold mb-3
        "
        style={{ color: level.color }}
      >
        <span>{level.name}</span>
        <span>Δ {level.difference}</span>
      </div>

      {/* Teams and score */}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <div className="
          flex flex-col items-center gap-1
        ">
          <TeamMark
            code={pairing.left}
            ranks={ranks}
            selected={
              selectedTeam === pairing.left
            }
            onClick={() =>
              toggleTeam(pairing.left)
            }
          />

          <span className="
            text-xs text-metallic-grey
          ">
            #{ranks[pairing.left]}
          </span>
        </div>

        <div className="
          text-center font-bold
          text-lg whitespace-nowrap
        ">
          {finished ? (
            <>
              <span
                style={{
                  color: scoreColor(
                    pairing.leftScore,
                    pairing.rightScore
                  ),
                }}
              >
                {pairing.leftScore}
              </span>

              <span className="mx-1">:</span>

              <span
                style={{
                  color: scoreColor(
                    pairing.rightScore,
                    pairing.leftScore
                  ),
                }}
              >
                {pairing.rightScore}
              </span>
            </>
          ) : (
            <span className="text-metallic-grey">
              VS
            </span>
          )}
        </div>

        <div className="
          flex flex-col items-center gap-1
        ">
          <TeamMark
            code={pairing.right}
            ranks={ranks}
            selected={
              selectedTeam === pairing.right
            }
            onClick={() =>
              toggleTeam(pairing.right)
            }
          />

          <span className="
            text-xs text-metallic-grey
          ">
            #{ranks[pairing.right]}
          </span>
        </div>
      </div>

      {label && (
        <div className="
          text-center text-xs
          text-metallic-grey mt-2
        ">
          {label}
        </div>
      )}
    </article>
  );
}

// ============================================================
// INTERMEDIATE RESULTS
// ============================================================

function RoundResults({
  roundNumber,
  ranks,
  selectedTeam,
  toggleTeam,
}) {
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
    <section
      className={panel}
      style={{ minWidth: 0 }}
    >
      <header
        className={roundHeader}
        style={{ minHeight: '65px' }}
      >
        <h3 className="
          text-lg font-bold text-ionized-blue
        ">
          Results
        </h3>

        <span className="
          text-xs text-metallic-grey
        ">
          After Round {roundNumber}
        </span>
      </header>

      <div className="space-y-3">
        {pointGroups.map((points) => {
          const ratio =
            points / (roundNumber * 3);

          const color =
            ratio >= 2 / 3
              ? '#4ade80'
              : ratio < 1 / 3
              ? '#f87171'
              : '#94a3b8';

          // Keep the strongest team first
          // within each point group.

          const groupTeams = [...groups[points]]
            .sort(
              (a, b) =>
                ranks[a.code] - ranks[b.code]
            );

          return (
            <div
              key={points}
              className="rounded-lg overflow-hidden"
              style={{
                border: `1px solid ${color}90`,
                backgroundColor: `${color}08`,
              }}
            >
              <div
                className="
                  text-center font-bold py-2
                "
                style={{
                  color,
                  borderBottom:
                    `1px solid ${color}40`,
                  backgroundColor: `${color}10`,
                }}
              >
                {points} {points === 1 ? 'Pt' : 'Pts'}
              </div>

              <div className="
                flex flex-wrap justify-center
                gap-2 p-2
              ">
                {groupTeams.map((team) => (
                  <div
                    key={team.code}
                    className="
                      transition-opacity duration-200
                    "
                    style={{
                      opacity:
                        selectedTeam &&
                        selectedTeam !== team.code
                          ? 0.25
                          : 1,
                    }}
                  >
                    <TeamMark
                      code={team.code}
                      ranks={ranks}
                      selected={
                        selectedTeam === team.code
                      }
                      onClick={() =>
                        toggleTeam(team.code)
                      }
                    />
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

// ============================================================
// ROUND COLUMN
// ============================================================

function RoundColumn({
  round,
  ranks,
  selectedTeam,
  toggleTeam,
}) {
  const completed =
    round.pairings.filter(isFinished).length;

  const postSwiss =
    round.number > SWISS_ROUND_COUNT;

  // Matches are displayed from strongest
  // combined matchup to weakest.

  const sortedPairings = sortPairings(
    round.pairings,
    ranks
  );

  return (
    <section
      className={panel}
      style={{ minWidth: 0 }}
    >
      <header
        className={roundHeader}
        style={{ minHeight: '65px' }}
      >
        <div className="
          flex items-center justify-between gap-2
        ">
          <h3 className="
            text-lg font-bold text-ionized-blue
          ">
            Round {round.number}
          </h3>

          <span className="
            text-xs text-metallic-grey
          ">
            {completed}/{round.pairings.length}
          </span>
        </div>

        <span className="
          text-xs text-metallic-grey
        ">
          {postSwiss
            ? 'Final + Bonus Round'
            : completed === round.pairings.length
            ? 'Complete'
            : completed > 0
            ? 'In Progress'
            : 'Upcoming'}
        </span>
      </header>

      <div className="space-y-3">
        {sortedPairings.map((pairing) => (
          <Matchup
            key={`${pairing.left}-${pairing.right}`}
            pairing={pairing}
            ranks={ranks}
            selectedTeam={selectedTeam}
            toggleTeam={toggleTeam}
            label={
              postSwiss
                ? isGrandFinal(pairing)
                  ? 'Grand Final'
                  : 'Bonus Round'
                : null
            }
          />
        ))}
      </div>
    </section>
  );
}

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function SwissHistory() {
  const [selectedTeam, setSelectedTeam] =
    useState('');

  const standings = calculateStandings();

  const ranks = Object.fromEntries(
    standings.map((team, index) => [
      team.code,
      index + 1,
    ])
  );

  function toggleTeam(code) {
    setSelectedTeam((previous) =>
      previous === code ? '' : code
    );
  }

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

  const teamStatistics = {
    EVEN: 0,
    UNEVEN: 0,
    STOMP: 0,
  };

  teamMatches.forEach((m) => {
    const level = matchupLevel(
      m.left,
      m.right,
      ranks
    );

    teamStatistics[level.name]++;
  });

  return (
    <section
      className="
        text-starlight-white
        mb-10 space-y-6
      "
      style={{ minWidth: 0 }}
    >
      {/* ==========================================
          STANDINGS
          ========================================== */}

      <div>
        <h2 className={heading}>
          Standings
        </h2>

        <div className="
          flex flex-wrap items-center
          justify-between gap-3 mt-3
          text-sm text-metallic-grey
        ">
          <span>
            After {completedRounds} of{' '}
            {SWISS_ROUND_COUNT} Swiss rounds
            · {standings.length} teams
          </span>

          <span>
            {completedMatches} matches complete
            · {allMatches.length - completedMatches} pending
          </span>
        </div>

        {/* Swiss round progress bar */}

        <div className="
          h-2 rounded-full bg-space-dark
          border border-ionized-blue/60
          mt-3 overflow-hidden
        ">
          <div
            className="h-full bg-ionized-blue"
            style={{
              width: `${
                (completedRounds /
                  SWISS_ROUND_COUNT) *
                100
              }%`,
            }}
          />
        </div>
      </div>

      <StandingsTable
        standings={standings}
        ranks={ranks}
        selectedTeam={selectedTeam}
        toggleTeam={toggleTeam}
      />

      {/* ==========================================
          SWISS TOURNAMENT PROGRESS
          ========================================== */}

      <div>
        <h2 className={heading}>
          Swiss Tournament Progress
        </h2>

        <div className="
          flex flex-wrap items-end
          justify-between gap-4 mt-4
        ">
          <div>
            <p className="
              text-sm text-metallic-grey mb-2
            ">
              Matchups ordered by combined team strength
            </p>

            <div className="
              flex flex-wrap gap-4
              text-xs font-bold
            ">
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
          </div>

          {/* Team filter */}

          <div className="
            flex flex-wrap items-center gap-3
          ">
            <select
              value={selectedTeam}
              onChange={(event) =>
                setSelectedTeam(event.target.value)
              }
              className="
                bg-space-dark text-starlight-white
                border border-ionized-blue
                rounded p-2
              "
            >
              <option value="">
                All teams
              </option>

              {standings.map((team) => (
                <option
                  key={team.code}
                  value={team.code}
                >
                  #{ranks[team.code]} ·{' '}
                  {TEAM_NAMES[team.code]}
                </option>
              ))}
            </select>

            {selectedTeam && (
              <button
                type="button"
                onClick={() =>
                  setSelectedTeam('')
                }
                className="
                  border border-ionized-blue
                  text-ionized-blue
                  rounded px-3 py-2
                  text-sm
                "
              >
                Clear selection
              </button>
            )}
          </div>
        </div>

        {/* Selected team statistics */}

        {selectedTeam && (
          <div className="
            bg-space-dark
            border border-ionized-blue/60
            rounded-lg p-3 mt-4
          ">
            <div className="
              flex flex-wrap items-center
              justify-between gap-3
            ">
              <div className="
                flex items-center gap-3
              ">
                <TeamMark
                  code={selectedTeam}
                  ranks={ranks}
                  selected={true}
                  onClick={() =>
                    toggleTeam(selectedTeam)
                  }
                />

                <strong>
                  {TEAM_NAMES[selectedTeam]}
                </strong>
              </div>

              <div className="
                flex flex-wrap gap-4 text-sm
              ">
                <span>
                  {teamMatches.length} Matches
                </span>

                <span style={{ color: '#4ade80' }}>
                  {teamStatistics.EVEN} Even
                </span>

                <span style={{ color: '#facc15' }}>
                  {teamStatistics.UNEVEN} Uneven
                </span>

                <span style={{ color: '#f87171' }}>
                  {teamStatistics.STOMP} Stomp
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==========================================
          HORIZONTAL TOURNAMENT HISTORY

          R1 | Results | R2 | Results | R3 |
          Results | R4 | Results | R5
          ========================================== */}

      <div
        className="swiss-rounds-grid"
        style={{
          display: 'grid',

          gridTemplateColumns:
            'repeat(4, minmax(185px, 1.5fr) ' +
            'minmax(115px, 1fr)) ' +
            'minmax(185px, 1.5fr)',

          gap: '12px',
          alignItems: 'start',
          overflowX: 'auto',
          width: '100%',
          maxWidth: '100%',
          paddingBottom: '16px',
          scrollbarWidth: 'thin',
          scrollbarColor:
            '#38bdf8 rgba(15, 23, 42, 0.75)',
        }}
      >
        {ROUNDS.map((round) => (
          <React.Fragment key={round.number}>
            <RoundColumn
              round={round}
              ranks={ranks}
              selectedTeam={selectedTeam}
              toggleTeam={toggleTeam}
            />

            {round.number <= SWISS_ROUND_COUNT && (
              <RoundResults
                roundNumber={round.number}
                ranks={ranks}
                selectedTeam={selectedTeam}
                toggleTeam={toggleTeam}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Explanation */}

      <p className="
        text-xs text-metallic-grey
      ">
        Team strength is based on the overall Swiss
        standings. Matchups are sorted by the sum of
        both teams' ranks. Δ represents the difference
        between their ranks, not the actual match score.
        Round 5 is excluded from Swiss qualification
        standings.
      </p>
    </section>
  );
}

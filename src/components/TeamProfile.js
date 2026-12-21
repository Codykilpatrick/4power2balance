import React, { useState } from 'react';

import teamData from '../teamData';
import playerData from '../playerData';

import {
  teamProfiles,
  playerProfiles
} from '../teamProfiles';


// ============================================================
// NORMALIZE NAMES
// ============================================================

function normalizeName(name) {
  return String(name || '')
    .normalize('NFC')
    .trim()
    .toLowerCase();
}


// ============================================================
// FIND OPTIONAL PROFILE DATA
// ============================================================

function findProfile(profiles, name) {
  const key = Object.keys(profiles).find(
    profileName =>
      normalizeName(profileName) === normalizeName(name)
  );

  return key ? profiles[key] : {};
}


// ============================================================
// IMAGE WITH AUTOMATIC FALLBACK
// ============================================================

function ProfileImage({ src, alt, children }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return children;
  }

  return (
    <img
      src={src}
      alt={alt}
      className="profile-image"
      onError={() => setFailedSrc(src)}
    />
  );
}


// ============================================================
// TEAM LOGO
// ============================================================

function TeamLogo({ team, profile }) {
  return (
    <div className="profile-logo">

      <ProfileImage
        src={profile.logo}
        alt={team.name}
      >

        <div className="profile-placeholder team-placeholder">

          <div className="placeholder-emblem">
            4P2B
          </div>

          <div className="placeholder-team-name">
            {team.name}
          </div>

        </div>

      </ProfileImage>

    </div>
  );
}


// ============================================================
// TEAM DESCRIPTION
// ============================================================

function TeamDescription({ team, profile }) {
  return (
    <div className="profile-description">

      <h1 className="profile-team-title">
        {team.name}
      </h1>

      <div className="profile-description-divider" />

      <p className="profile-description-text">
        {profile.description?.trim() ||
          'This team has not provided a description yet.'}
      </p>

    </div>
  );
}


// ============================================================
// PLAYER CARD
// ============================================================

function PlayerCard({ player }) {

  if (!player) {
    return (
      <div className="profile-player-card">

        <div className="profile-placeholder empty-player-slot">

          <div className="empty-slot-symbol">
            +
          </div>

          <div className="empty-slot-text">
            Open Slot
          </div>

        </div>

      </div>
    );
  }

  const profile = findProfile(
    playerProfiles,
    player.name
  );

  return (
    <div className="profile-player-card">

      <ProfileImage
        src={profile.card}
        alt={player.name}
      >

        <div className="profile-placeholder player-placeholder">

          <div className="player-placeholder-symbol">
            4P2B
          </div>

          <div className="placeholder-player-name">
            {player.name}
          </div>

        </div>

      </ProfileImage>

    </div>
  );
}


// ============================================================
// MAIN TEAM PROFILE
// ============================================================

export default function TeamProfile({ teamName }) {

  const team = teamData.find(
    entry =>
      normalizeName(entry.name) ===
      normalizeName(teamName)
  );

  const backUrl = new URL(window.location.href);

  backUrl.searchParams.delete('team');

  if (!team) {
    return (
      <div className="profile-page">

        <a
          href={backUrl.href}
          className="profile-back-button"
        >
          ← Back to Tournament
        </a>

        <div className="profile-not-found">
          Team not found.
        </div>

      </div>
    );
  }

  const profile = findProfile(
    teamProfiles,
    team.name
  );

  const players = playerData.filter(
    player =>
      normalizeName(player.currentTeam) ===
      normalizeName(team.name)
  );

  // Always display at least four player slots.
  // Additional players are displayed in another row.

  const slotCount = Math.max(
    4,
    Math.ceil(players.length / 4) * 4
  );

  const playerSlots = Array.from(
    { length: slotCount },
    (_, index) => players[index] || null
  );

  return (
    <main className="profile-page">

      <a
        href={backUrl.href}
        className="profile-back-button"
      >
        ← Back to Tournament
      </a>

      <div className="team-profile-grid">

        {/* TEAM LOGO */}

        <TeamLogo
          team={team}
          profile={profile}
        />

        {/* TEAM DESCRIPTION */}

        <TeamDescription
          team={team}
          profile={profile}
        />

        {/* PLAYER CARDS */}

        {playerSlots.map((player, index) => (

          <PlayerCard
            key={
              player
                ? player.name
                : 'empty-' + index
            }
            player={player}
          />

        ))}

      </div>

    </main>
  );
}

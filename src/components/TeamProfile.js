// src/components/TeamProfile.js

import React, { useState } from 'react';

import teamData from './teamData';
import playerData from './playerData';

import {
  teamProfiles,
  playerProfiles
} from './teamProfiles';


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

      <div className="profile-team-header">

        <h1 className="profile-team-title">
          {team.name}
        </h1>

        <div className="profile-team-ep">
          {team.EP ?? 0} EP
        </div>

      </div>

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
  const [loadedSrc, setLoadedSrc] = useState(null);

  // Empty player slot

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

  // Load optional player profile

  const profile = findProfile(
    playerProfiles,
    player.name
  );

  const imageLoaded =
    Boolean(profile.card) &&
    loadedSrc === profile.card;

  return (
    <div className="profile-player-card">

      {/* Uploaded player artwork */}

      {profile.card && (
        <img
          src={profile.card}
          alt={player.name}
          className="profile-image"
          onLoad={() => setLoadedSrc(profile.card)}
          onError={() => setLoadedSrc(null)}
          style={{
            opacity: imageLoaded ? 1 : 0
          }}
        />
      )}

      {/* Automatic placeholder */}

      {!imageLoaded && (
        <div className="profile-placeholder player-placeholder">

          <div className="player-placeholder-symbol">
            4P2B
          </div>

        </div>
      )}

      {/* Permanent player name and EP overlay */}

      <div
        className="placeholder-player-name"
        style={{
          opacity: imageLoaded ? 0.8 : 1
        }}
      >

        <div className="profile-player-name-text">
          {player.name}
        </div>

        <div className="profile-player-ep">
          {player.EP ?? 0} EP
        </div>

      </div>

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

  // Handle unknown teams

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

  // Find team profile

  const profile = findProfile(
    teamProfiles,
    team.name
  );

  // Find associated players

  const players = playerData.filter(
    player =>
      normalizeName(player.currentTeam) ===
      normalizeName(team.name)
  );

  // Minimum of four player slots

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

        {/* TEAM DESCRIPTION AND EP */}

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

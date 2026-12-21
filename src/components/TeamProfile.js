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

  const defaultDescription = [
    'Favorite Map:',
    'Favorite Unit:',
    'Favorite Cap:'
  ].join('\n');

  const description =
    profile.description?.trim() || defaultDescription;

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
        {description}
      </p>

    </div>
  );
}


// ============================================================
// PLAYER CARD
// ============================================================

function PlayerCard({ player }) {

  const [loadedSrc, setLoadedSrc] = useState(null);

  // ==========================================================
  // EMPTY PLAYER SLOT
  // ==========================================================

  if (!player) {
    return (
      <div className="profile-player-wrapper">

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

      </div>
    );
  }


  // ==========================================================
  // LOAD OPTIONAL PLAYER PROFILE
  // ==========================================================

  const profile = findProfile(
    playerProfiles,
    player.name
  );

  const imageLoaded =
    Boolean(profile.card) &&
    loadedSrc === profile.card;


  // ==========================================================
  // OPTIONAL PLAYER QUOTE
  // ==========================================================

  const quote =
    player.quote?.trim() ||
    profile.quote?.trim() ||
    '';


  // ==========================================================
  // PLAYER CARD AND QUOTE
  // ==========================================================

  return (
    <div className="profile-player-wrapper">

      <div className="profile-player-card">

        {/* UPLOADED PLAYER ARTWORK */}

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

        {/* AUTOMATIC PLAYER PLACEHOLDER */}

        {!imageLoaded && (
          <div className="profile-placeholder player-placeholder">

            <div className="player-placeholder-symbol">
              4P2B
            </div>

          </div>
        )}

        {/* PERMANENT PLAYER NAME AND EP */}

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

      {/* OPTIONAL PLAYER QUOTE */}

      {quote && (
        <blockquote className="profile-player-quote">
          “{quote}”
        </blockquote>
      )}

    </div>
  );
}


// ============================================================
// MAIN TEAM PROFILE
// ============================================================

export default function TeamProfile({ teamName }) {

  // ==========================================================
  // FIND TEAM
  // ==========================================================

  const team = teamData.find(
    entry =>
      normalizeName(entry.name) ===
      normalizeName(teamName)
  );


  // ==========================================================
  // BACK TO TOURNAMENT
  // ==========================================================

  const backUrl = new URL(window.location.href);

  backUrl.searchParams.delete('team');


  // ==========================================================
  // UNKNOWN TEAM
  // ==========================================================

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


  // ==========================================================
  // FIND TEAM PROFILE
  // ==========================================================

  const profile = findProfile(
    teamProfiles,
    team.name
  );


  // ==========================================================
  // FIND ASSOCIATED PLAYERS
  // ==========================================================

  const players = playerData.filter(
    player =>
      normalizeName(player.currentTeam) ===
      normalizeName(team.name)
  );


  // ==========================================================
  // MINIMUM OF FOUR PLAYER SLOTS
  // ==========================================================

  const slotCount = Math.max(
    4,
    Math.ceil(players.length / 4) * 4
  );

  const playerSlots = Array.from(
    { length: slotCount },
    (_, index) => players[index] || null
  );


  // ==========================================================
  // RENDER TEAM PROFILE
  // ==========================================================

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

        {/* TEAM DESCRIPTION AND TEAM EP */}

        <TeamDescription
          team={team}
          profile={profile}
        />

        {/* PLAYER CARDS AND OPTIONAL QUOTES */}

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

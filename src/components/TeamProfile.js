function PlayerCard({ player }) {
  const [imageLoaded, setImageLoaded] = useState(false);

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

      {/* Player card image */}

      {profile.card && (
        <img
          src={profile.card}
          alt={player.name}
          className="profile-image"
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageLoaded(false)}
          style={{
            opacity: imageLoaded ? 1 : 0
          }}
        />
      )}

      {/* Placeholder if no image is available */}

      {!imageLoaded && (
        <div className="profile-placeholder player-placeholder">

          <div className="player-placeholder-symbol">
            4P2B
          </div>

        </div>
      )}

      {/* Permanent player name */}

      <div
        className="placeholder-player-name"
        style={{
          opacity: imageLoaded ? 0.8 : 1
        }}
      >
        {player.name}
      </div>

    </div>
  );
}

// src/App.js

import React from 'react';

import Header from './components/Header';
import RulesSection from './components/RulesSection';
import SwissBracket from './components/Bracket';
import Footer from './components/Footer';
import teamData from './components/teamData';
import Leaderboard from './components/Leaderboard';
import SwissHistory from './components/SwissHistory';
import TeamProfile from './components/TeamProfile';

function App() {

  const selectedTeamName = new URLSearchParams(
    window.location.search
  ).get('team');

  return (
    <div className="flex flex-col min-h-screen bg-image text-starlight-white">

      <Header />

      {selectedTeamName ? (

        <TeamProfile teamName={selectedTeamName} />

      ) : (

        <main className="flex-grow container mx-auto p-4">

          <SwissHistory />

          <div className="Leaderboard">
            <Leaderboard />
          </div>

          <SwissBracket results={teamData} />

          <RulesSection />

        </main>

      )}

      <Footer />

    </div>
  );
}

export default App;

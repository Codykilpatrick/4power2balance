// src/App.js
import React, { useState } from 'react';
import Header from './components/Header';
import RulesSection from './components/RulesSection';
import SwissBracket from './components/Bracket';
import Footer from './components/Footer';
import teamData from './components/teamData'; // 
import Leaderboard from './components/Leaderboard'; 
import SwissHistory from './components/SwissHistory';
import TeamProfile from './components/TeamProfile';

function App() {

  const [results, ] = useState(teamData); 
  const selectedTeamName = new URLSearchParams(
  window.location.search
).get('team');

if (selectedTeamName) {
  return (
    <div className="bg-image min-h-screen">
      <TeamProfile teamName={selectedTeamName} />
    </div>
  );
}
  return (
    <div className="flex flex-col min-h-screen bg-image text-starlight-white">
      <Header />
      <main className="flex-grow container mx-auto p-4 tet">
        
        
        
        <SwissHistory />
        <div className="Leaderboard"> <Leaderboard /> </div>
        <SwissBracket results={results} />
        <RulesSection />
      </main>
      <Footer />
    </div>
  );
}

export default App;

import { useState } from 'react';
import db from './instant';
import Auth from './components/Auth';
import MemeEditor from './components/MemeEditor';
import MemeFeed from './components/MemeFeed';
import './App.css';

function App() {
  const { isLoading, user, error } = db.useAuth();
  const [view, setView] = useState('feed'); // 'feed' or 'create'

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p>Error: {error.message}</p>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">Meme Share</h1>
          <nav className="nav-tabs">
            <button 
              className={`nav-tab ${view === 'feed' ? 'active' : ''}`}
              onClick={() => setView('feed')}
            >
              Feed
            </button>
            <button 
              className={`nav-tab ${view === 'create' ? 'active' : ''}`}
              onClick={() => setView('create')}
            >
              Create
            </button>
          </nav>
          <div className="user-section">
            <span className="user-email">{user.email}</span>
            <button 
              className="btn btn-secondary"
              onClick={() => db.auth.signOut()}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {view === 'feed' ? (
          <MemeFeed user={user} onCreateClick={() => setView('create')} />
        ) : (
          <MemeEditor user={user} onPublish={() => setView('feed')} />
        )}
      </main>
    </div>
  );
}

export default App;


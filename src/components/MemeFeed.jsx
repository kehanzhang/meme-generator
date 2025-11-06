import { useState } from 'react';
import db from '../instant';
import './MemeFeed.css';

function MemeFeed({ user, onCreateClick }) {
  const [sortBy, setSortBy] = useState('newest'); // 'newest' or 'top'

  // Query memes and votes
  const { isLoading, error, data } = db.useQuery({
    memes: {
      $: {
        order: sortBy === 'newest' 
          ? { serverCreatedAt: 'desc' } 
          : { voteCount: 'desc' }
      }
    },
    votes: {}
  });

  if (isLoading) {
    return (
      <div className="feed-loading">
        <div className="spinner"></div>
        <p>Loading memes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="feed-error">
        <p>Error loading memes: {error.message}</p>
      </div>
    );
  }

  const memes = data?.memes || [];
  const votes = data?.votes || [];

  // Create a map of user votes
  const userVotes = new Set(
    votes
      .filter(vote => vote.userId === user.id)
      .map(vote => vote.memeId)
  );

  const handleVote = async (memeId, hasVoted) => {
    try {
      if (hasVoted) {
        // Remove vote
        const vote = votes.find(v => v.memeId === memeId && v.userId === user.id);
        if (vote) {
          const meme = memes.find(m => m.id === memeId);
          await db.transact([
            db.tx.votes[vote.id].delete(),
            db.tx.memes[memeId].update({
              voteCount: Math.max(0, (meme?.voteCount || 0) - 1)
            })
          ]);
        }
      } else {
        // Add vote
        const meme = memes.find(m => m.id === memeId);
        await db.transact([
          db.tx.votes[db.id()].update({
            userId: user.id,
            memeId: memeId,
            createdAt: Date.now()
          }),
          db.tx.memes[memeId].update({
            voteCount: (meme?.voteCount || 0) + 1
          })
        ]);
      }
    } catch (err) {
      console.error('Vote error:', err);
      alert('Failed to vote: ' + err.message);
    }
  };

  const handleDelete = async (memeId) => {
    if (!window.confirm('Are you sure you want to delete this meme?')) {
      return;
    }

    try {
      // Delete all votes for this meme
      const memeVotes = votes.filter(v => v.memeId === memeId);
      const transactions = memeVotes.map(vote => db.tx.votes[vote.id].delete());
      transactions.push(db.tx.memes[memeId].delete());
      
      await db.transact(transactions);
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete meme: ' + err.message);
    }
  };

  return (
    <div className="meme-feed">
      <div className="feed-header">
        <h2 className="feed-title">Meme Feed</h2>
        <div className="feed-controls">
          <div className="sort-controls">
            <button
              className={`sort-btn ${sortBy === 'newest' ? 'active' : ''}`}
              onClick={() => setSortBy('newest')}
            >
              Newest
            </button>
            <button
              className={`sort-btn ${sortBy === 'top' ? 'active' : ''}`}
              onClick={() => setSortBy('top')}
            >
              Top Voted
            </button>
          </div>
        </div>
      </div>

      {memes.length === 0 ? (
        <div className="feed-empty">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
          <h3>No memes yet</h3>
          <p>Be the first to create a meme!</p>
          <button className="btn btn-primary" onClick={onCreateClick}>
            Create Meme
          </button>
        </div>
      ) : (
        <div className="feed-grid">
          {memes.map((meme) => {
            const hasVoted = userVotes.has(meme.id);
            const isOwner = meme.userId === user.id;

            return (
              <div key={meme.id} className="meme-card">
                <div className="meme-image-container">
                  <img 
                    src={meme.imageUrl} 
                    alt={meme.title} 
                    className="meme-image"
                    loading="lazy"
                  />
                </div>
                
                <div className="meme-content">
                  <h3 className="meme-title">{meme.title}</h3>
                  
                  <div className="meme-actions">
                    <button
                      className={`vote-btn ${hasVoted ? 'voted' : ''}`}
                      onClick={() => handleVote(meme.id, hasVoted)}
                      title={hasVoted ? 'Remove vote' : 'Upvote'}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill={hasVoted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
                        <path d="M12 19V6M5 12l7-7 7 7"/>
                      </svg>
                      <span className="vote-count">{meme.voteCount || 0}</span>
                    </button>

                    {isOwner && (
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(meme.id)}
                        title="Delete meme"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MemeFeed;


import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [quests, setQuests] = useState([]);
  const [user, setUser] = useState({ id: 1, username: 'ExplorerOne', xp: 0, level: 1 });

  // New quest form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [xpReward, setXpReward] = useState(50);

  useEffect(() => {
    fetch('http://localhost:8080/api/quests')
      .then((res) => res.json())
      .then((data) => setQuests(data))
      .catch((err) => console.error('Error fetching quests:', err));
  }, []);

  const createQuest = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    fetch('http://localhost:8080/api/quests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        xpReward: Number(xpReward),
      }),
    })
      .then((res) => res.json())
      .then((newQuest) => {
        setQuests([...quests, newQuest]);
        setTitle('');
        setDescription('');
        setXpReward(50);
      });
  };

  const completeQuest = (questId) => {
    fetch(`http://localhost:8080/api/quests/${questId}/complete?userId=${user.id}`, {
      method: 'POST',
    })
      .then((res) => res.json())
      .then((updatedUser) => {
        setUser(updatedUser);
        setQuests(
          quests.map((q) => (q.id === questId ? { ...q, completed: true } : q))
        );
      });
  };

  // Calculate progress toward next level (every 100 XP)
  const xpProgress = user.xp % 100;

  return (
    <div className="app-wrapper">
      {/* Animated Ambient Background Layer */}
      <div className="bg-animated"></div>

      <div className="dashboard">
        {/* Hero / System Status Header */}
        <header className="status-card">
          <div className="avatar-frame">
            <img
              src="/images/avatar-hero.png"
              alt="Character Avatar"
              className="avatar-img"
            />
          </div>

          <div className="status-info">
            <span className="status-tag">• SYSTEM STATUS</span>
            <h1>{user.username || 'ExplorerOne'}</h1>
            <p className="class-label">CLASS: Rank-A Quest Hunter</p>

            <div className="xp-row">
              <div className="xp-track">
                <div
                  className="xp-fill"
                  style={{ width: `${xpProgress}%` }}
                ></div>
              </div>
              <span className="xp-text">{xpProgress} / 100 XP</span>
            </div>
          </div>

          <div className="level-badge">
            <span className="level-label">LEVEL</span>
            <span className="level-number">{user.level}</span>
            <img
              src="/images/chest-reward.png"
              alt="Reward Chest"
              className="chest-icon"
            />
          </div>
        </header>

        {/* Create Quest Form */}
        <form className="quest-form" onSubmit={createQuest}>
          <h3>⚔️ Create New Quest</h3>
          <input
            type="text"
            placeholder="Quest Title (e.g., Solve 3 LeetCode Problems)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Description (e.g., Practice arrays and strings)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="form-row">
            <input
              type="number"
              min="10"
              max="500"
              step="10"
              value={xpReward}
              onChange={(e) => setXpReward(e.target.value)}
              required
            />
            <button type="submit" className="complete-btn">
              + Add Quest
            </button>
          </div>
        </form>

        {/* Quest List */}
        <section className="quests-section">
          <h3>📜 Today's Quests</h3>
          {quests.map((quest) => (
            <div
              key={quest.id}
              className={`quest-card ${quest.completed ? 'quest-done' : ''}`}
            >
              <div className="quest-thumb-wrapper">
                <img
                  src="/images/quest-banner.png"
                  alt="Quest Thumbnail"
                  className="quest-thumb"
                />
              </div>

              <div className="quest-details">
                <h4>{quest.title}</h4>
                <p>{quest.description}</p>
                <span className="xp-reward">+{quest.xpReward} XP</span>
              </div>

              <div className="quest-action">
                {!quest.completed ? (
                  <button
                    className="complete-btn"
                    onClick={() => completeQuest(quest.id)}
                  >
                    Complete
                  </button>
                ) : (
                  <span className="done-badge">Done ✓</span>
                )}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default App;
import React, { useState, useEffect } from 'react';
import './App.css';

const BADGES = [
  { id: 'FIRST_QUEST', icon: '⚔️', name: 'First Blood', desc: 'Complete 1 quest' },
  { id: 'QUEST_HUNTER', icon: '🏹', name: 'Quest Hunter', desc: 'Complete 5 quests' },
  { id: 'STREAK_3', icon: '🔥', name: 'On Fire', desc: '3-day streak' },
  { id: 'STREAK_7', icon: '👑', name: 'Unstoppable', desc: '7-day streak' },
  { id: 'LEVEL_5', icon: '⭐', name: 'Rising Hero', desc: 'Reach Level 5' },
];

const AVATARS = [
  '/images/avatar-hero.png',
  '/images/chest-reward.png',
  '/images/quest-banner.png',
  '/images/bg-hunter.png',
];

function App() {
  const [quests, setQuests] = useState([]);
  const [user, setUser] = useState({
    id: 1,
    username: 'ExplorerOne',
    title: 'Novice Hunter',
    avatarUrl: '/images/avatar-hero.png',
    xp: 0,
    level: 1,
    currentStreak: 0,
    longestStreak: 0,
    badgeList: [],
  });

  // New quest form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [xpReward, setXpReward] = useState(50);
  const [dailyMission, setDailyMission] = useState(false);

  // Profile editor state
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    username: '',
    title: '',
    avatarUrl: '/images/avatar-hero.png',
  });

  useEffect(() => {
    fetch('http://localhost:8080/api/quests')
      .then((res) => res.json())
      .then((data) => setQuests(data))
      .catch((err) => console.error('Error fetching quests:', err));

    fetch('http://localhost:8080/api/users/1')
      .then((res) => res.json())
      .then((data) => {
        setUser(data);
        setProfileForm({
          username: data.username,
          title: data.title,
          avatarUrl: data.avatarUrl || '/images/avatar-hero.png',
        });
      })
      .catch((err) => console.error('Error fetching user:', err));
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
        dailyMission,
      }),
    })
      .then((res) => res.json())
      .then((newQuest) => {
        setQuests([...quests, newQuest]);
        setTitle('');
        setDescription('');
        setXpReward(50);
        setDailyMission(false);
      });
  };

  const completeQuest = (questId) => {
    fetch(`http://localhost:8080/api/quests/${questId}/complete?userId=${user.id}`, {
      method: 'POST',
    })
      .then((res) => res.json())
      .then((updatedUser) => {
        setUser(updatedUser);
        setQuests(quests.map((q) => (q.id === questId ? { ...q, completed: true } : q)));
      });
  };

  const saveProfile = (e) => {
    e.preventDefault();
    fetch(`http://localhost:8080/api/users/${user.id}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileForm),
    })
      .then((res) => res.json())
      .then((updatedUser) => {
        setUser(updatedUser);
        setEditingProfile(false);
      });
  };

  const xpProgress = user.xp % 100;
  const dailyQuests = quests.filter((q) => q.dailyMission);
  const regularQuests = quests.filter((q) => !q.dailyMission);
  const unlocked = user.badgeList || [];

  return (
    <div className="app-wrapper">
      <div className="bg-animated"></div>

      <div className="dashboard">
        {/* System Status Header */}
        <header className="status-card">
          <div className="avatar-frame" onClick={() => setEditingProfile(!editingProfile)} title="Click to customize profile">
            <img
              src={user.avatarUrl || '/images/avatar-hero.png'}
              alt="Character Avatar"
              className="avatar-img"
            />
          </div>

          <div className="status-info">
            <div className="status-top">
              <span className="status-tag">• SYSTEM STATUS</span>
              <button
                className="edit-profile-btn"
                onClick={() => setEditingProfile(!editingProfile)}
              >
                {editingProfile ? 'Close' : 'Edit Profile'}
              </button>
            </div>
            <h1>{user.username}</h1>
            <p className="class-label">CLASS: {user.title}</p>

            <div className="streak-row">
              <span className="streak-pill">🔥 {user.currentStreak} Day Streak</span>
              <span className="streak-best">Best: {user.longestStreak}</span>
            </div>

            <div className="xp-row">
              <div className="xp-track">
                <div className="xp-fill" style={{ width: `${xpProgress}%` }}></div>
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

        {/* Customizable Profile & Avatar Panel */}
        {editingProfile && (
          <form className="quest-form profile-editor" onSubmit={saveProfile}>
            <h3>Customize Profile & Avatar</h3>
            <input
              type="text"
              placeholder="Username"
              value={profileForm.username}
              onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Class Title (e.g., S-Rank Shadow Coder)"
              value={profileForm.title}
              onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
              required
            />
            <div className="avatar-picker">
              {AVATARS.map((url) => (
                <img
                  key={url}
                  src={url}
                  alt="Avatar option"
                  className={`avatar-option ${profileForm.avatarUrl === url ? 'selected' : ''}`}
                  onClick={() => setProfileForm({ ...profileForm, avatarUrl: url })}
                />
              ))}
            </div>
            <button type="submit" className="complete-btn">Save Profile</button>
          </form>
        )}

        {/* Achievement Badges */}
        <section className="badges-section">
          <h3>🏆 Achievement Badges ({unlocked.length}/{BADGES.length})</h3>
          <div className="badges-grid">
            {BADGES.map((badge) => {
              const isUnlocked = unlocked.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`badge-card ${isUnlocked ? 'badge-unlocked' : 'badge-locked'}`}
                >
                  <span className="badge-icon">{badge.icon}</span>
                  <strong>{badge.name}</strong>
                  <small>{badge.desc}</small>
                </div>
              );
            })}
          </div>
        </section>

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
            placeholder="Description"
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
            <label className="daily-checkbox">
              <input
                type="checkbox"
                checked={dailyMission}
                onChange={(e) => setDailyMission(e.target.checked)}
              />
              Daily Mission
            </label>
            <button type="submit" className="complete-btn">
              + Add Quest
            </button>
          </div>
        </form>

        {/* Daily Missions */}
        <section className="quests-section">
          <h3>🔥 Daily Missions (Resets Daily)</h3>
          {dailyQuests.length === 0 && <p className="empty-text">No daily missions yet. Check "Daily Mission" above to create one!</p>}
          {dailyQuests.map((quest) => (
            <div key={quest.id} className={`quest-card ${quest.completed ? 'quest-done' : ''}`}>
              <div className="quest-thumb-wrapper">
                <img src="/images/quest-banner.png" alt="Quest Thumbnail" className="quest-thumb" />
              </div>
              <div className="quest-details">
                <span className="daily-tag">DAILY</span>
                <h4>{quest.title}</h4>
                <p>{quest.description}</p>
                <span className="xp-reward">+{quest.xpReward} XP</span>
              </div>
              <div className="quest-action">
                {!quest.completed ? (
                  <button className="complete-btn" onClick={() => completeQuest(quest.id)}>Complete</button>
                ) : (
                  <span className="done-badge">Done ✓</span>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Regular Quests */}
        <section className="quests-section">
          <h3>📜 Side Quests</h3>
          {regularQuests.map((quest) => (
            <div key={quest.id} className={`quest-card ${quest.completed ? 'quest-done' : ''}`}>
              <div className="quest-thumb-wrapper">
                <img src="/images/quest-banner.png" alt="Quest Thumbnail" className="quest-thumb" />
              </div>
              <div className="quest-details">
                <h4>{quest.title}</h4>
                <p>{quest.description}</p>
                <span className="xp-reward">+{quest.xpReward} XP</span>
              </div>
              <div className="quest-action">
                {!quest.completed ? (
                  <button className="complete-btn" onClick={() => completeQuest(quest.id)}>Complete</button>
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
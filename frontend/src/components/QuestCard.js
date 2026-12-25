import React from 'react';

const QuestCard = ({ quest, onComplete }) => {
    return (
        <div className="quest-card">
            <div>
                <h4>{quest.title}</h4>
                <p style={{color: '#aaa', fontSize: '0.9em'}}>{quest.description}</p>
                <span style={{color: '#ffd700'}}>+{quest.xpReward} XP</span>
            </div>
            {!quest.completed ? (
                <button className="complete-btn" onClick={() => onComplete(quest.id)}>
                    Complete
                </button>
            ) : (
                <span style={{color: '#4caf50', fontWeight: 'bold'}}>Done ✓</span>
            )}
        </div>
    );
};

export default QuestCard;
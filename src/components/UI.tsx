import React from 'react';
import type { Player } from '../utils/logic';
import type { Difficulty } from '../utils/ai';

interface UIProps {
    currentPlayer: Player;
    winner: Player | null;
    onReset: () => void;
    isVsComputer: boolean;
    onToggleMode: () => void;
    difficulty: Difficulty;
    onSetDifficulty: (difficulty: Difficulty) => void;
}

export const UI: React.FC<UIProps> = ({ currentPlayer, winner, onReset, isVsComputer, onToggleMode, difficulty, onSetDifficulty }) => {
    return (
        <div className="ui-overlay">
            <div className="game-panel">
                <div className="panel-header">
                    <span className="title-jp">四目並べ</span>
                    <span className="title-en">Connect Four</span>
                </div>

                <div className="panel-divider" />

                <div className="turn-display">
                    {!winner ? (
                        <>
                            <span className="turn-label">Turn</span>
                            <div className={`stone-indicator ${currentPlayer}`}>
                                <div className="stone-preview" />
                                <span className="stone-name">
                                    {currentPlayer === 'red' ? 'Obsidian' : 'Marble'}
                                </span>
                            </div>
                        </>
                    ) : (
                        <>
                            <span className="turn-label winner-label">Winner</span>
                            <div className={`stone-indicator ${winner}`}>
                                <div className="stone-preview" />
                                <span className="stone-name">
                                    {winner === 'red' ? 'Obsidian' : 'Marble'}
                                </span>
                            </div>
                        </>
                    )}
                </div>

                <div className="panel-divider" />

                <div className="controls">
                    <button onClick={onToggleMode} className="toggle-btn">
                        {isVsComputer ? '対 AI' : '対 人'}
                    </button>

                    {isVsComputer && (
                        <div className="difficulty-row">
                            {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((d) => (
                                <button
                                    key={d}
                                    onClick={() => onSetDifficulty(d)}
                                    className={`diff-btn ${difficulty === d ? 'active' : ''}`}
                                >
                                    {d === 'EASY' ? '易' : d === 'MEDIUM' ? '中' : '難'}
                                </button>
                            ))}
                        </div>
                    )}

                    <button onClick={onReset} className="reset-btn">
                        {winner ? 'New Game' : 'Reset'}
                    </button>
                </div>
            </div>
        </div>
    );
};

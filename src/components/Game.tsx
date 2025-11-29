import React, { useState, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { Physics } from '@react-three/rapier';
import { Board } from './Board';
import { UI } from './UI';
import { createBoard, getNextZ, checkWin } from '../utils/logic';
import type { Player, Board as BoardType } from '../utils/logic';
import { getBestMove } from '../utils/ai';
import type { Difficulty } from '../utils/ai';
import { soundManager } from '../utils/SoundManager';

export const Game: React.FC = () => {
    const [board, setBoard] = useState<BoardType>(createBoard());
    const [currentPlayer, setCurrentPlayer] = useState<Player>('red');
    const [winner, setWinner] = useState<Player | null>(null);
    const [isVsComputer, setIsVsComputer] = useState(false);
    const [isComputerThinking, setIsComputerThinking] = useState(false);
    const [difficulty, setDifficulty] = useState<Difficulty>('HARD');

    const handleColumnClick = useCallback((x: number, y: number) => {
        if (winner || (isVsComputer && currentPlayer === 'yellow') || isComputerThinking) return;

        const z = getNextZ(board, x, y);
        if (z === -1) return; // Column full

        const newBoard = board.map(plane => plane.map(col => [...col]));
        newBoard[x][y][z] = currentPlayer;
        setBoard(newBoard);

        const win = checkWin(newBoard);
        if (win) {
            setWinner(win);
            soundManager.playWinSound();
        } else {
            setCurrentPlayer(prev => prev === 'red' ? 'yellow' : 'red');
        }
    }, [board, currentPlayer, winner, isVsComputer, isComputerThinking]);

    // AI Logic
    React.useEffect(() => {
        if (isVsComputer && currentPlayer === 'yellow' && !winner) {
            setIsComputerThinking(true);
            const timer = setTimeout(() => {
                const bestMove = getBestMove(board, 'yellow', difficulty);

                if (bestMove) {
                    const { x, y } = bestMove;
                    const z = getNextZ(board, x, y);

                    const newBoard = board.map(plane => plane.map(col => [...col]));
                    newBoard[x][y][z] = 'yellow';
                    setBoard(newBoard);

                    const win = checkWin(newBoard);
                    if (win) {
                        setWinner(win);
                        soundManager.playWinSound();
                    } else {
                        setCurrentPlayer('red');
                    }
                }
                setIsComputerThinking(false);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [currentPlayer, isVsComputer, winner, board, difficulty]);

    const handleReset = () => {
        setBoard(createBoard());
        setCurrentPlayer('red');
        setWinner(null);
        setIsComputerThinking(false);
    };

    const toggleMode = () => {
        handleReset();
        setIsVsComputer(prev => !prev);
    };

    return (
        <div className="game-wrapper">
            <UI
                currentPlayer={currentPlayer}
                winner={winner}
                onReset={handleReset}
                isVsComputer={isVsComputer}
                onToggleMode={toggleMode}
                difficulty={difficulty}
                onSetDifficulty={setDifficulty}
            />

            <Canvas 
                shadows 
                camera={{ position: [7, 5, 7], fov: 40, near: 0.1, far: 50 }}
                dpr={[1, 1.5]} // Limit pixel ratio for M1
                gl={{ 
                    antialias: true,
                    powerPreference: 'high-performance',
                    logarithmicDepthBuffer: true, // Helps prevent z-fighting
                }}
            >
                {/* Deep dark background */}
                <color attach="background" args={['#0a0a0a']} />

                {/* Subtle fog for depth */}
                <fog attach="fog" args={['#0a0a0a', 8, 25]} />

                {/* Key Light - Main dramatic light from above-right */}
                <spotLight
                    position={[6, 12, 4]}
                    angle={0.4}
                    penumbra={0.8}
                    intensity={80}
                    castShadow
                    shadow-mapSize={[1024, 1024]}
                    shadow-bias={-0.0001}
                    shadow-normalBias={0.02}
                    color="#fff5e6"
                />

                {/* Fill Light - Soft blue from opposite side */}
                <pointLight 
                    position={[-6, 4, -4]} 
                    intensity={8} 
                    color="#b4c7dc"
                    decay={2}
                />

                {/* Rim Light - Subtle back light for edge definition */}
                <pointLight 
                    position={[0, 3, -8]} 
                    intensity={5} 
                    color="#ffd4a3"
                    decay={2}
                />

                {/* Subtle ambient for shadow fill */}
                <ambientLight intensity={0.15} />

                <Physics gravity={[0, -15, 0]}>
                    <Board
                        board={board}
                        onColumnClick={handleColumnClick}
                        currentPlayer={currentPlayer}
                        winner={winner}
                    />
                </Physics>

                <OrbitControls
                    minPolarAngle={0.3}
                    maxPolarAngle={Math.PI / 2.1}
                    enableZoom={true}
                    enablePan={false}
                    minDistance={6}
                    maxDistance={18}
                />

                {/* Studio environment for realistic reflections - using smaller preset */}
                <Environment preset="city" />

                {/* Minimal, tasteful post-processing */}
                <EffectComposer multisampling={0}>
                    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
                    <Bloom 
                        luminanceThreshold={0.8} 
                        intensity={0.3} 
                        luminanceSmoothing={0.9}
                        mipmapBlur
                    />
                    <Vignette eskil={false} offset={0.2} darkness={0.8} />
                </EffectComposer>
            </Canvas>
        </div>
    );
};

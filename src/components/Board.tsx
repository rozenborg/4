import React, { useState, useMemo } from 'react';
import { RigidBody } from '@react-three/rapier';
import { BOARD_SIZE } from '../utils/logic';
import type { Board as BoardType, Player } from '../utils/logic';
import { Piece } from './Piece';
import { TextureGenerator } from '../utils/TextureGenerator';

interface BoardProps {
    board: BoardType;
    onColumnClick: (x: number, y: number) => void;
    currentPlayer: Player;
    winner: Player | null;
}

export const Board: React.FC<BoardProps> = ({ board, onColumnClick, currentPlayer, winner }) => {
    const [hoveredColumn, setHoveredColumn] = useState<[number, number] | null>(null);

    // Helper to map logic coords to 3D coords
    const getPosition = (lx: number, ly: number, lz: number): [number, number, number] => {
        return [lx - 2, lz + 0.5, ly - 2];
    };

    const handleClick = (lx: number, ly: number) => {
        if (winner) return;
        onColumnClick(lx, ly);
    };

    // Get cached textures
    const slateTexture = useMemo(() => TextureGenerator.generateSlateTexture(), []);
    const normalMap = useMemo(() => TextureGenerator.generateSlateNormalMap(), []);
    const roughnessMap = useMemo(() => TextureGenerator.generateSlateRoughnessMap(), []);

    return (
        <group>
            {/* Base Platform - Polished Slate Slab */}
            <RigidBody type="fixed" colliders="cuboid">
                <mesh position={[0, -0.35, 0]} receiveShadow castShadow>
                    <boxGeometry args={[5.4, 0.7, 5.4]} />
                    <meshPhysicalMaterial
                        map={slateTexture}
                        normalMap={normalMap}
                        normalScale={[0.3, 0.3]}
                        roughnessMap={roughnessMap}
                        roughness={0.6}
                        metalness={0.05}
                        envMapIntensity={0.5}
                        clearcoat={0.2}
                        clearcoatRoughness={0.4}
                    />
                </mesh>
            </RigidBody>

            {/* Grid Lines - Raised metal strips sitting on the board */}
            {Array.from({ length: BOARD_SIZE + 1 }).map((_, i) => (
                <group key={`grid-${i}`}>
                    {/* X-axis lines */}
                    <mesh position={[i - 2.5, 0.012, 0]}>
                        <boxGeometry args={[0.018, 0.024, 5]} />
                        <meshStandardMaterial 
                            color="#8b7355" 
                            roughness={0.3}
                            metalness={0.8}
                            emissive="#332200"
                            emissiveIntensity={0.1}
                        />
                    </mesh>
                    {/* Z-axis lines */}
                    <mesh position={[0, 0.012, i - 2.5]}>
                        <boxGeometry args={[5, 0.024, 0.018]} />
                        <meshStandardMaterial 
                            color="#8b7355" 
                            roughness={0.3}
                            metalness={0.8}
                            emissive="#332200"
                            emissiveIntensity={0.1}
                        />
                    </mesh>
                </group>
            ))}

            {/* Grid intersection dots - small brass studs */}
            {Array.from({ length: BOARD_SIZE + 1 }).map((_, i) =>
                Array.from({ length: BOARD_SIZE + 1 }).map((_, j) => (
                    <mesh 
                        key={`dot-${i}-${j}`} 
                        position={[i - 2.5, 0.03, j - 2.5]} 
                    >
                        <sphereGeometry args={[0.025, 12, 8]} />
                        <meshStandardMaterial 
                            color="#b8956e"
                            roughness={0.25}
                            metalness={0.85}
                        />
                    </mesh>
                ))
            )}

            {/* Grid interaction areas - invisible boxes above the board */}
            {Array.from({ length: BOARD_SIZE }).map((_, lx) =>
                Array.from({ length: BOARD_SIZE }).map((_, ly) => (
                    <group key={`${lx}-${ly}`}>
                        {/* Clickable grid square - invisible box that catches clicks */}
                        <mesh
                            position={[lx - 2, 0.15, ly - 2]}
                            onClick={(e) => {
                                e.stopPropagation();
                                handleClick(lx, ly);
                            }}
                            onPointerOver={(e) => {
                                e.stopPropagation();
                                setHoveredColumn([lx, ly]);
                            }}
                            onPointerOut={(e) => {
                                e.stopPropagation();
                                setHoveredColumn(null);
                            }}
                        >
                            <boxGeometry args={[0.9, 0.3, 0.9]} />
                            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                        </mesh>

                        {/* Hover Indicator - Ghost piece preview */}
                        {hoveredColumn && hoveredColumn[0] === lx && hoveredColumn[1] === ly && !winner && (
                            <mesh position={[lx - 2, 0.18, ly - 2]}>
                                <cylinderGeometry args={[0.38, 0.38, 0.14, 32]} />
                                <meshPhysicalMaterial
                                    color={currentPlayer === 'red' ? '#1a1a1a' : '#f5f0e8'}
                                    opacity={0.35}
                                    transparent
                                    roughness={0.3}
                                    depthWrite={false}
                                />
                            </mesh>
                        )}
                    </group>
                ))
            )}

            {/* Placed Pieces */}
            {board.map((plane, lx) =>
                plane.map((column, ly) =>
                    column.map((cell, lz) => {
                        if (!cell) return null;
                        return (
                            <Piece
                                key={`${lx}-${ly}-${lz}`}
                                position={getPosition(lx, ly, lz)}
                                player={cell}
                                onPieceClick={() => handleClick(lx, ly)}
                            />
                        );
                    })
                )
            )}
        </group>
    );
};

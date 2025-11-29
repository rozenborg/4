import React, { useMemo, useRef, useState } from 'react';
import { RigidBody, RapierRigidBody } from '@react-three/rapier';
import type { Player } from '../utils/logic';
import * as THREE from 'three';
import { soundManager } from '../utils/SoundManager';

interface PieceProps {
    position: [number, number, number];
    player: Player;
    onSettled?: () => void;
    onPieceClick?: () => void;
}

// Create a beautiful beveled stone geometry (like a Go stone or puck)
function createStoneGeometry(): THREE.BufferGeometry {
    const radius = 0.4;
    const height = 0.28;
    const bevelRadius = 0.08;
    const segments = 48;
    const bevelSegments = 8;

    const points: THREE.Vector2[] = [];

    // Bottom flat center
    points.push(new THREE.Vector2(0, -height / 2));
    
    // Bottom edge with bevel
    points.push(new THREE.Vector2(radius - bevelRadius, -height / 2));
    
    // Bottom bevel curve
    for (let i = 0; i <= bevelSegments; i++) {
        const angle = Math.PI / 2 + (i / bevelSegments) * (Math.PI / 2);
        const x = radius - bevelRadius + Math.cos(angle) * bevelRadius;
        const y = -height / 2 + bevelRadius + Math.sin(angle) * bevelRadius;
        points.push(new THREE.Vector2(x, y));
    }

    // Top bevel curve
    for (let i = 0; i <= bevelSegments; i++) {
        const angle = (i / bevelSegments) * (Math.PI / 2);
        const x = radius - bevelRadius + Math.cos(angle) * bevelRadius;
        const y = height / 2 - bevelRadius + Math.sin(angle) * bevelRadius;
        points.push(new THREE.Vector2(x, y));
    }

    // Top edge
    points.push(new THREE.Vector2(radius - bevelRadius, height / 2));
    
    // Top flat center
    points.push(new THREE.Vector2(0, height / 2));

    const geometry = new THREE.LatheGeometry(points, segments);
    geometry.computeVertexNormals();
    
    return geometry;
}

// Cached geometry - created once
const stoneGeometry = createStoneGeometry();

export const Piece: React.FC<PieceProps> = ({ position, player, onSettled, onPieceClick }) => {
    const rigidBodyRef = useRef<RapierRigidBody>(null);
    const [hasPlayedSound, setHasPlayedSound] = useState(false);

    // Obsidian (black) vs Marble (white) materials
    const materialProps = useMemo(() => {
        if (player === 'red') {
            // Obsidian - volcanic glass, very dark with subtle reflections
            return {
                color: new THREE.Color('#0d0d0d'),
                roughness: 0.15,
                metalness: 0.05,
                envMapIntensity: 1.2,
                clearcoat: 0.8,
                clearcoatRoughness: 0.1,
            };
        } else {
            // Marble - creamy white with subtle warmth
            return {
                color: new THREE.Color('#f5f0e8'),
                roughness: 0.25,
                metalness: 0.0,
                envMapIntensity: 0.8,
                clearcoat: 0.3,
                clearcoatRoughness: 0.2,
            };
        }
    }, [player]);

    const rotation = useMemo(() => [
        (Math.random() - 0.5) * 0.15,
        Math.random() * Math.PI * 2,
        (Math.random() - 0.5) * 0.15
    ] as [number, number, number], []);

    // Drop from above
    const dropPosition: [number, number, number] = [position[0], position[1] + 4, position[2]];

    // Detect when piece has settled
    React.useEffect(() => {
        if (!rigidBodyRef.current || !onSettled) return;

        let settleTimer: ReturnType<typeof setTimeout>;
        const checkIfSettled = () => {
            if (!rigidBodyRef.current) return;

            const velocity = rigidBodyRef.current.linvel();
            const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2 + velocity.z ** 2);

            if (speed < 0.01) {
                onSettled();
            } else {
                settleTimer = setTimeout(checkIfSettled, 100);
            }
        };

        settleTimer = setTimeout(checkIfSettled, 500);
        return () => clearTimeout(settleTimer);
    }, [onSettled]);

    return (
        <RigidBody
            ref={rigidBodyRef}
            position={dropPosition}
            rotation={rotation}
            colliders="hull"
            restitution={0.05}
            friction={1.2}
            linearDamping={1.5}
            angularDamping={3}
            enabledRotations={[false, true, false]}
            onCollisionEnter={() => {
                if (!hasPlayedSound) {
                    soundManager.playPlaceSound(player === 'red');
                    setHasPlayedSound(true);
                }
            }}
        >
            <mesh
                geometry={stoneGeometry}
                castShadow
                receiveShadow
                onClick={(e) => {
                    e.stopPropagation();
                    if (onPieceClick) onPieceClick();
                }}
                onPointerOver={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'pointer';
                }}
                onPointerOut={(e) => {
                    e.stopPropagation();
                    document.body.style.cursor = 'default';
                }}
            >
                <meshPhysicalMaterial
                    color={materialProps.color}
                    roughness={materialProps.roughness}
                    metalness={materialProps.metalness}
                    envMapIntensity={materialProps.envMapIntensity}
                    clearcoat={materialProps.clearcoat}
                    clearcoatRoughness={materialProps.clearcoatRoughness}
                />
            </mesh>
        </RigidBody>
    );
};

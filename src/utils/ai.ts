import { getNextZ, checkWin, BOARD_SIZE } from './logic';
import type { Board, Player } from './logic';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const MAX_DEPTH_HARD = 4;
const MAX_DEPTH_MEDIUM = 2;

// Heuristic weights
const SCORES = {
    WIN: 100000,
    THREE_IN_ROW: 100,
    TWO_IN_ROW: 10,
    CENTER_BONUS: 5,
};

export function getBestMove(board: Board, player: Player, difficulty: Difficulty): { x: number, y: number } | null {
    console.log('[AI] getBestMove called with difficulty:', difficulty);
    const startTime = performance.now();

    const validMoves = getValidMoves(board);
    console.log('[AI] Valid moves count:', validMoves.length);

    if (validMoves.length === 0) {
        console.log('[AI] No valid moves available');
        return null;
    }

    if (difficulty === 'EASY') {
        const move = validMoves[Math.floor(Math.random() * validMoves.length)];
        console.log('[AI] Easy mode, random move:', move);
        return move;
    }

    const depth = difficulty === 'HARD' ? MAX_DEPTH_HARD : MAX_DEPTH_MEDIUM;
    console.log('[AI] Using depth:', depth);

    let bestScore = -Infinity;
    let bestMove = validMoves[0];

    // If it's the very first move of the game (or early game), prioritize center
    // This is a simple optimization to avoid thinking too long on empty boards
    if (isEmptyBoard(board)) {
        const centerMove = { x: Math.floor(BOARD_SIZE / 2), y: Math.floor(BOARD_SIZE / 2) };
        console.log('[AI] Empty board, using center move:', centerMove);
        return centerMove;
    }

    for (const move of validMoves) {
        const newBoard = cloneBoard(board);
        const z = getNextZ(newBoard, move.x, move.y);
        newBoard[move.x][move.y][z] = player;

        // Check for immediate win to save time
        if (checkWin(newBoard) === player) {
            console.log('[AI] Found immediate win at:', move);
            return move;
        }

        const score = minimax(newBoard, depth - 1, -Infinity, Infinity, false, player);

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    const endTime = performance.now();
    console.log(`[AI] Calculation took ${(endTime - startTime).toFixed(2)}ms, best move:`, bestMove, 'score:', bestScore);

    return bestMove;
}

function minimax(
    board: Board,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean,
    player: Player
): number {
    const opponent = player === 'red' ? 'yellow' : 'red';
    const winner = checkWin(board);

    if (winner === player) return SCORES.WIN + depth; // Prefer faster wins
    if (winner === opponent) return -(SCORES.WIN + depth); // Prefer slower losses
    if (depth === 0) return evaluateBoard(board, player);

    const validMoves = getValidMoves(board);
    if (validMoves.length === 0) return 0; // Draw

    if (isMaximizing) {
        let maxEval = -Infinity;
        for (const move of validMoves) {
            const newBoard = cloneBoard(board);
            const z = getNextZ(newBoard, move.x, move.y);
            newBoard[move.x][move.y][z] = player;

            const evalScore = minimax(newBoard, depth - 1, alpha, beta, false, player);
            maxEval = Math.max(maxEval, evalScore);
            alpha = Math.max(alpha, evalScore);
            if (beta <= alpha) break;
        }
        return maxEval;
    } else {
        let minEval = Infinity;
        for (const move of validMoves) {
            const newBoard = cloneBoard(board);
            const z = getNextZ(newBoard, move.x, move.y);
            newBoard[move.x][move.y][z] = opponent;

            const evalScore = minimax(newBoard, depth - 1, alpha, beta, true, player);
            minEval = Math.min(minEval, evalScore);
            beta = Math.min(beta, evalScore);
            if (beta <= alpha) break;
        }
        return minEval;
    }
}

function evaluateBoard(board: Board, player: Player): number {
    let score = 0;
    const opponent = player === 'red' ? 'yellow' : 'red';

    // Center control bonus
    const center = Math.floor(BOARD_SIZE / 2);
    for (let z = 0; z < BOARD_SIZE; z++) {
        if (board[center][center][z] === player) score += SCORES.CENTER_BONUS;
        if (board[center][center][z] === opponent) score -= SCORES.CENTER_BONUS;
    }

    // Evaluate lines (similar to checkWin but counting streaks)
    // We can reuse the direction vectors from logic.ts if we export them, 
    // but for now let's redefine or just scan the board.
    // To be efficient, we might just scan for 2s and 3s.
    // For a proper heuristic, we need to check all lines.

    // Simplified heuristic: Check all cells and their neighbors in all directions
    // This is computationally expensive. A better approach for 5x5x5 is to iterate all possible winning lines.
    // There are many lines. Let's stick to a simpler evaluation for now:
    // Just count 2-in-a-rows and 3-in-a-rows that are NOT blocked.

    score += evaluateLines(board, player) - evaluateLines(board, opponent);

    return score;
}

function evaluateLines(board: Board, player: Player): number {
    let score = 0;
    const directions = [
        [1, 0, 0], [0, 1, 0], [0, 0, 1],
        [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1],
        [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1]
    ];

    // This is still heavy. Optimization: Only check lines passing through occupied cells.
    // But we need a total board score.

    // Let's iterate through all cells.
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let z = 0; z < BOARD_SIZE; z++) {
                if (board[x][y][z] !== player) continue;

                for (const [dx, dy, dz] of directions) {
                    // Check forward only to avoid double counting
                    let count = 1;
                    let blocked = false;

                    // Check up to 3 more steps
                    for (let i = 1; i < 4; i++) {
                        const nx = x + dx * i;
                        const ny = y + dy * i;
                        const nz = z + dz * i;

                        if (nx < 0 || nx >= BOARD_SIZE || ny < 0 || ny >= BOARD_SIZE || nz < 0 || nz >= BOARD_SIZE) {
                            // Out of bounds is effectively blocked for a 4-in-a-row if we can't extend
                            // But wait, we just need 4 total. 
                            // If we are at edge, we might not be able to make 4.
                            // Let's keep it simple: count consecutive stones.
                            break;
                        }

                        const cell = board[nx][ny][nz];
                        if (cell === player) {
                            count++;
                        } else if (cell !== null) {
                            blocked = true;
                            break;
                        } else {
                            // Empty cell, potential for growth
                            // We don't break here, we continue to see if we can connect more
                            // But for "consecutive" check, an empty space breaks the streak?
                            // No, Connect 4 allows gaps? No, standard Connect 4 must be consecutive.
                            // So if we hit null, the streak ends.
                            break;
                        }
                    }

                    if (!blocked) {
                        if (count === 3) score += SCORES.THREE_IN_ROW;
                        if (count === 2) score += SCORES.TWO_IN_ROW;
                    }
                }
            }
        }
    }
    return score;
}

function getValidMoves(board: Board): { x: number, y: number }[] {
    const moves = [];
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            if (getNextZ(board, x, y) !== -1) {
                moves.push({ x, y });
            }
        }
    }
    return moves;
}

function cloneBoard(board: Board): Board {
    return board.map(plane => plane.map(col => [...col]));
}

function isEmptyBoard(board: Board): boolean {
    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            if (board[x][y][0] !== null) return false;
        }
    }
    return true;
}

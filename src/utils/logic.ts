export type Player = 'red' | 'yellow';
export type Cell = Player | null;
export type Board = Cell[][][]; // [x][y][z]

export const BOARD_SIZE = 5;

export function createBoard(): Board {
    return Array(BOARD_SIZE).fill(null).map(() =>
        Array(BOARD_SIZE).fill(null).map(() =>
            Array(BOARD_SIZE).fill(null)
        )
    );
}

export function getNextZ(board: Board, x: number, y: number): number {
    const column = board[x][y];
    const z = column.findIndex(cell => cell === null);
    return z; // Returns -1 if column is full
}

export function checkWin(board: Board): Player | null {
    const directions = [
        // Orthogonal
        [1, 0, 0], [0, 1, 0], [0, 0, 1],
        // 2D Diagonals
        [1, 1, 0], [1, -1, 0],
        [1, 0, 1], [1, 0, -1],
        [0, 1, 1], [0, 1, -1],
        // 3D Diagonals
        [1, 1, 1], [1, 1, -1],
        [1, -1, 1], [1, -1, -1]
    ];

    for (let x = 0; x < BOARD_SIZE; x++) {
        for (let y = 0; y < BOARD_SIZE; y++) {
            for (let z = 0; z < BOARD_SIZE; z++) {
                const player = board[x][y][z];
                if (!player) continue;

                for (const [dx, dy, dz] of directions) {
                    if (checkLine(board, x, y, z, dx, dy, dz, player)) {
                        return player;
                    }
                }
            }
        }
    }
    return null;
}

function checkLine(
    board: Board,
    x: number, y: number, z: number,
    dx: number, dy: number, dz: number,
    player: Player
): boolean {
    for (let i = 1; i < 4; i++) {
        const nx = x + dx * i;
        const ny = y + dy * i;
        const nz = z + dz * i;

        if (
            nx < 0 || nx >= BOARD_SIZE ||
            ny < 0 || ny >= BOARD_SIZE ||
            nz < 0 || nz >= BOARD_SIZE ||
            board[nx][ny][nz] !== player
        ) {
            return false;
        }
    }
    return true;
}

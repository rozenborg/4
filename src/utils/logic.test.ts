import { describe, it, expect } from 'vitest';
import { createBoard, checkWin } from './logic';

describe('Game Logic', () => {
    it('should detect horizontal win (x-axis)', () => {
        const board = createBoard();
        board[0][0][0] = 'red';
        board[1][0][0] = 'red';
        board[2][0][0] = 'red';
        board[3][0][0] = 'red';
        expect(checkWin(board)).toBe('red');
    });

    it('should detect vertical win (z-axis)', () => {
        const board = createBoard();
        board[0][0][0] = 'yellow';
        board[0][0][1] = 'yellow';
        board[0][0][2] = 'yellow';
        board[0][0][3] = 'yellow';
        expect(checkWin(board)).toBe('yellow');
    });

    it('should detect diagonal win (xy-plane)', () => {
        const board = createBoard();
        board[0][0][0] = 'red';
        board[1][1][0] = 'red';
        board[2][2][0] = 'red';
        board[3][3][0] = 'red';
        expect(checkWin(board)).toBe('red');
    });

    it('should detect 3D diagonal win', () => {
        const board = createBoard();
        board[0][0][0] = 'yellow';
        board[1][1][1] = 'yellow';
        board[2][2][2] = 'yellow';
        board[3][3][3] = 'yellow';
        expect(checkWin(board)).toBe('yellow');
    });

    it('should return null for no win', () => {
        const board = createBoard();
        board[0][0][0] = 'red';
        board[1][0][0] = 'red';
        board[2][0][0] = 'red';
        expect(checkWin(board)).toBeNull();
    });
});

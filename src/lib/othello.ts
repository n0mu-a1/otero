export type Player = 1 | 2; // 1: Black, 2: White
export type Cell = Player | null;
export type Board = Cell[][];

export const BOARD_SIZE = 8;

export const INITIAL_BOARD: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
INITIAL_BOARD[3][3] = 2;
INITIAL_BOARD[3][4] = 1;
INITIAL_BOARD[4][3] = 1;
INITIAL_BOARD[4][4] = 2;

export const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];

export function isValidMove(board: Board, row: number, col: number, player: Player): boolean {
  if (board[row][col] !== null) return false;

  const opponent = player === 1 ? 2 : 1;

  for (const [dr, dc] of DIRECTIONS) {
    let r = row + dr;
    let c = col + dc;
    let hasOpponentBetween = false;

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      if (board[r][c] === opponent) {
        hasOpponentBetween = true;
      } else if (board[r][c] === player) {
        if (hasOpponentBetween) return true;
        break;
      } else {
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return false;
}

export function getValidMoves(board: Board, player: Player): [number, number][] {
  const moves: [number, number][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (isValidMove(board, r, c, player)) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

export function makeMove(board: Board, row: number, col: number, player: Player): Board {
  const newBoard = board.map(row => [...row]);
  newBoard[row][col] = player;

  const opponent = player === 1 ? 2 : 1;

  for (const [dr, dc] of DIRECTIONS) {
    let r = row + dr;
    let c = col + dc;
    const toFlip: [number, number][] = [];

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      if (newBoard[r][c] === opponent) {
        toFlip.push([r, c]);
      } else if (newBoard[r][c] === player) {
        for (const [fr, fc] of toFlip) {
          newBoard[fr][fc] = player;
        }
        break;
      } else {
        break;
      }
      r += dr;
      c += dc;
    }
  }

  return newBoard;
}

export function countPieces(board: Board) {
  let black = 0;
  let white = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell === 1) black++;
      if (cell === 2) white++;
    }
  }
  return { black, white };
}

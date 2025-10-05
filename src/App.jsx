import { useState } from 'react'
import './App.css'

function Square({ value, onSquareClick, highlight }) {
  return (
    <button
      className={`square ${highlight ? 'highlight' : ''}`}
      onClick={onSquareClick}
    >
      {value}
    </button>
  )
}

function Board({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (calculateWinner(squares) || squares[i]) return
    const nextSquares = squares.slice()
    nextSquares[i] = xIsNext ? 'X' : 'O'
    onPlay(nextSquares, i)
  }

  const result = calculateWinner(squares)
  const winner = result?.winner
  const winningLine = result?.line || []

  let status
  if (winner) {
    status = 'Winner: ' + winner
  } else if (!squares.includes(null)) {
    status = 'Draw!'
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O')
  }

  function renderSquare(i) {
    const highlight = winningLine.includes(i)
    return (
      <Square
        key={i}
        value={squares[i]}
        onSquareClick={() => handleClick(i)}
        highlight={highlight}
      />
    )
  }

  const boardRows = []
  for (let row = 0; row < 3; row++) {
    const rowSquares = []
    for (let col = 0; col < 3; col++) {
      rowSquares.push(renderSquare(row * 3 + col))
    }
    boardRows.push(
      <div key={row} className="board-row">
        {rowSquares}
      </div>
    )
  }

  return (
    <>
      <div className="status">{status}</div>
      {boardRows}
    </>
  )
}

export default function App() {
  const [history, setHistory] = useState([
    { squares: Array(9).fill(null), move: null },
  ])
  const [currentMove, setCurrentMove] = useState(0)
  const [isAscending, setIsAscending] = useState(true)

  const xIsNext = currentMove % 2 === 0
  const currentSquares = history[currentMove].squares

  function handlePlay(nextSquares, index) {
    const nextHistory = [
      ...history.slice(0, currentMove + 1),
      { squares: nextSquares, move: index },
    ]
    setHistory(nextHistory)
    setCurrentMove(nextHistory.length - 1)
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove)
  }

  const moves = history.map((step, move) => {
    if (move === 0) {
      return (
        <li key={move}>
          {move === currentMove ? (
            <span>You are at move #{move}</span>
          ) : (
            <button onClick={() => jumpTo(move)}>Go to game start</button>
          )}
        </li>
      )
    }

    const row = 1 + Math.floor(step.move / 3)
    const col = 1 + (step.move % 3)
    const description = `Go to move #${move} (${row}, ${col})`

    return (
      <li key={move}>
        {move === currentMove ? (
          <span>You are at move #{move}</span>
        ) : (
          <button onClick={() => jumpTo(move)}>{description}</button>
        )}
      </li>
    )
  })

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} />
      </div>
      <div className="game-info">
        <button onClick={() => setIsAscending(!isAscending)}>
          {isAscending ? 'Sort Descending' : 'Sort Ascending'}
        </button>
        <ol>{isAscending ? moves : moves.slice().reverse()}</ol>
      </div>
    </div>
  )
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]
  for (let [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: [a, b, c] }
    }
  }
  return null
}

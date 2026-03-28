import { useState, useEffect, useRef, useCallback } from 'react'

const WORDS = [
  'apple', 'banana', 'cherry', 'dragon', 'elephant',
  'forest', 'galaxy', 'harbor', 'island', 'jungle',
  'kitten', 'lemon', 'market', 'nature', 'orange',
  'planet', 'rabbit', 'sunset', 'tiger', 'umbrella',
  'violet', 'window', 'yellow', 'zebra', 'crystal',
  'breeze', 'candle', 'dance', 'echo', 'flame',
]

const GAME_TIME = 30

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5)
}

export default function App() {
  const [words, setWords] = useState(() => shuffle(WORDS))
  const [currentIndex, setCurrentIndex] = useState(0)
  const [input, setInput] = useState('')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(GAME_TIME)
  const [phase, setPhase] = useState('ready') // ready | playing | result
  const [missed, setMissed] = useState(0)
  const inputRef = useRef(null)
  const timerRef = useRef(null)

  const currentWord = words[currentIndex % words.length]

  const startGame = useCallback(() => {
    setWords(shuffle(WORDS))
    setCurrentIndex(0)
    setInput('')
    setScore(0)
    setMissed(0)
    setTimeLeft(GAME_TIME)
    setPhase('playing')
  }, [])

  useEffect(() => {
    if (phase === 'playing') {
      inputRef.current?.focus()
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current)
            setPhase('result')
            return 0
          }
          return t - 1
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [phase])

  const handleInput = (e) => {
    const val = e.target.value
    if (val.endsWith(' ') || val.endsWith('\n')) {
      const typed = val.trim()
      if (typed === currentWord) {
        setScore(s => s + 1)
      } else {
        setMissed(m => m + 1)
      }
      setCurrentIndex(i => i + 1)
      setInput('')
    } else {
      setInput(val)
    }
  }

  const accuracy = score + missed > 0
    ? Math.round((score / (score + missed)) * 100)
    : 0

  // 入力中の文字ごとに色分け
  const renderWord = () => {
    return currentWord.split('').map((ch, i) => {
      let color = '#888'
      if (i < input.length) {
        color = input[i] === ch ? '#00e5c8' : '#ff6b6b'
      }
      return (
        <span key={i} style={{ color, transition: 'color 0.1s' }}>
          {ch}
        </span>
      )
    })
  }

  const timerPct = (timeLeft / GAME_TIME) * 100
  const timerColor = timeLeft > 10 ? '#00e5c8' : '#ff6b6b'

  return (
    <div className="wrapper">
      {phase === 'ready' && (
        <div className="card">
          <p className="label">// TYPING GAME</p>
          <h1>タイピング<br />チャレンジ</h1>
          <p className="sub">{GAME_TIME}秒間で何単語タイプできるか挑戦しよう</p>
          <button className="btn" onClick={startGame}>スタート</button>
        </div>
      )}

      {phase === 'playing' && (
        <div className="card">
          <div className="hud">
            <div className="hud-item">
              <span className="hud-val" style={{ color: timerColor }}>{timeLeft}</span>
              <span className="hud-label">秒</span>
            </div>
            <div className="hud-item">
              <span className="hud-val" style={{ color: '#00e5c8' }}>{score}</span>
              <span className="hud-label">正解</span>
            </div>
            <div className="hud-item">
              <span className="hud-val" style={{ color: '#ff6b6b' }}>{missed}</span>
              <span className="hud-label">ミス</span>
            </div>
          </div>

          {/* タイマーバー */}
          <div className="timer-bar-bg">
            <div
              className="timer-bar"
              style={{ width: `${timerPct}%`, background: timerColor }}
            />
          </div>

          <div className="word-display">{renderWord()}</div>

          <input
            ref={inputRef}
            className="type-input"
            value={input}
            onChange={handleInput}
            placeholder="ここに入力してスペースで確定"
            autoComplete="off"
            spellCheck="false"
          />

          <p className="hint">スペースキーまたは Enter で次の単語へ</p>
        </div>
      )}

      {phase === 'result' && (
        <div className="card">
          <p className="label">// RESULT</p>
          <div className="result-grid">
            <div className="result-item">
              <div className="result-val" style={{ color: '#00e5c8' }}>{score}</div>
              <div className="result-label">正解数</div>
            </div>
            <div className="result-item">
              <div className="result-val" style={{ color: '#ff6b6b' }}>{missed}</div>
              <div className="result-label">ミス数</div>
            </div>
            <div className="result-item">
              <div className="result-val">{accuracy}%</div>
              <div className="result-label">正確率</div>
            </div>
          </div>
          <p className="sub" style={{ marginBottom: '32px' }}>
            {score >= 20 ? '🏆 すごい！プロ級です' :
             score >= 12 ? '👍 なかなかいい感じ！' :
             score >= 6  ? '💪 もう少し練習しよう' : '😅 ゆっくり焦らずいこう'}
          </p>
          <button className="btn" onClick={startGame}>もう一度</button>
        </div>
      )}
    </div>
  )
}

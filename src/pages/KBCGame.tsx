import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';

interface Question {
  questionNumber: number;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  prizeMoney: number;
  isSafeHaven: boolean;
  category: string;
}

interface Lifeline {
  id: string;
  name: string;
  description: string;
  available: boolean;
  used: boolean;
}

interface GameState {
  currentQuestion: number;
  questions: Question[];
  lifelines: Lifeline[];
  selectedAnswer: string | null;
  gameStarted: boolean;
  gameOver: boolean;
  winnings: number;
  showResult: boolean;
  isCorrect: boolean;
  message: string;
  showLifelineResult: boolean;
  lifelineResult: any;
}

const KBCGame: React.FC = () => {
  const navigate = useNavigate();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [playerName, setPlayerName] = useState('');
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: 0,
    questions: [],
    lifelines: [],
    selectedAnswer: null,
    gameStarted: false,
    gameOver: false,
    winnings: 0,
    showResult: false,
    isCorrect: false,
    message: '',
    showLifelineResult: false,
    lifelineResult: null
  });

  // Audio refs for sound effects
  const correctSoundRef = useRef<HTMLAudioElement | null>(null);
  const wrongSoundRef = useRef<HTMLAudioElement | null>(null);
  const lifelineSoundRef = useRef<HTMLAudioElement | null>(null);
  const backgroundMusicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    // Socket event listeners
    newSocket.on('playerJoined', (data) => {
      console.log('Player joined:', data);
    });

    newSocket.on('gameStarted', () => {
      console.log('Game started');
      setGameState(prev => ({ ...prev, gameStarted: true }));
    });

    newSocket.on('answerSubmitted', (data) => {
      console.log('Answer submitted:', data);
    });

    newSocket.on('lifelineUsed', (data) => {
      console.log('Lifeline used:', data);
    });

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    // Load game questions when component mounts
    loadGameQuestions();
    loadLifelines();
  }, []);

  const loadGameQuestions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/game/questions');
      const data = await response.json();
      if (data.success) {
        setGameState(prev => ({ ...prev, questions: data.data.questions }));
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    }
  };

  const loadLifelines = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/game/lifelines');
      const data = await response.json();
      if (data.success) {
        setGameState(prev => ({ ...prev, lifelines: data.data.lifelines }));
      }
    } catch (error) {
      console.error('Error loading lifelines:', error);
    }
  };

  const startGame = () => {
    if (!playerName.trim()) {
      alert('Please enter your name to start the game!');
      return;
    }

    socket?.emit('joinGame', { playerName });
    socket?.emit('startGame');
    setGameState(prev => ({ ...prev, gameStarted: true }));
    
    // Play background music
    if (backgroundMusicRef.current) {
      backgroundMusicRef.current.play();
    }
  };

  const selectAnswer = (answer: string) => {
    setGameState(prev => ({ ...prev, selectedAnswer: answer }));
  };

  const submitAnswer = async () => {
    if (!gameState.selectedAnswer) {
      alert('Please select an answer!');
      return;
    }

    const currentQ = gameState.questions[gameState.currentQuestion];
    
    try {
      const response = await fetch('http://localhost:5000/api/game/check-answer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionNumber: currentQ.questionNumber,
          selectedAnswer: gameState.selectedAnswer,
          correctAnswer: currentQ.correctAnswer,
          prizeMoney: currentQ.prizeMoney
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        const { isCorrect, winnings, gameOver, message } = data.data;
        
        // Play sound effect
        if (isCorrect) {
          if (correctSoundRef.current) correctSoundRef.current.play();
        } else {
          if (wrongSoundRef.current) wrongSoundRef.current.play();
        }

        setGameState(prev => ({
          ...prev,
          isCorrect,
          winnings,
          gameOver,
          message,
          showResult: true
        }));

        socket?.emit('submitAnswer', {
          questionNumber: currentQ.questionNumber,
          selectedAnswer: gameState.selectedAnswer,
          isCorrect,
          winnings
        });
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const handleLifeline = async (lifelineId: string) => {
    const currentQ = gameState.questions[gameState.currentQuestion];
    
    try {
      let response;
      
      switch (lifelineId) {
        case 'fifty-fifty':
          response = await fetch('http://localhost:5000/api/game/lifelines/fifty-fifty', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              questionId: currentQ.questionNumber,
              options: currentQ.options,
              correctAnswer: currentQ.correctAnswer
            }),
          });
          break;
          
        case 'audience-poll':
          response = await fetch('http://localhost:5000/api/game/lifelines/audience-poll', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              options: currentQ.options,
              correctAnswer: currentQ.correctAnswer
            }),
          });
          break;
          
        case 'phone-a-friend':
          response = await fetch('http://localhost:5000/api/game/lifelines/phone-a-friend', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              options: currentQ.options,
              correctAnswer: currentQ.correctAnswer
            }),
          });
          break;
      }

      if (response) {
        const data = await response.json();
        if (data.success) {
          // Play lifeline sound
          if (lifelineSoundRef.current) lifelineSoundRef.current.play();
          
          setGameState(prev => ({
            ...prev,
            lifelines: prev.lifelines.map(l => 
              l.id === lifelineId ? { ...l, available: false, used: true } : l
            ),
            showLifelineResult: true,
            lifelineResult: data.data
          }));

          socket?.emit('useLifeline', { lifelineId, result: data.data });
        }
      }
    } catch (error) {
      console.error('Error using lifeline:', error);
    }
  };

  const nextQuestion = () => {
    if (gameState.currentQuestion < gameState.questions.length - 1) {
      setGameState(prev => ({
        ...prev,
        currentQuestion: prev.currentQuestion + 1,
        selectedAnswer: null,
        showResult: false,
        showLifelineResult: false,
        lifelineResult: null
      }));
    }
  };

  const restartGame = () => {
    setGameState({
      currentQuestion: 0,
      questions: [],
      lifelines: [],
      selectedAnswer: null,
      gameStarted: false,
      gameOver: false,
      winnings: 0,
      showResult: false,
      isCorrect: false,
      message: '',
      showLifelineResult: false,
      lifelineResult: null
    });
    setPlayerName('');
    loadGameQuestions();
    loadLifelines();
  };

  const currentQuestion = gameState.questions[gameState.currentQuestion];

  if (!gameState.gameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 shadow-2xl max-w-md w-full mx-4">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
            🎯 Kaun Banega Crorepati
          </h1>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={startGame}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105"
            >
              Start Game
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-gray-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-600 transition-all duration-200"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState.gameOver) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 shadow-2xl max-w-md w-full mx-4 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {gameState.winnings > 0 ? '🎉 Congratulations!' : '😔 Game Over'}
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            You've won ₹{gameState.winnings.toLocaleString()}
          </p>
          <div className="space-y-4">
            <button
              onClick={restartGame}
              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-3 px-6 rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all duration-200"
            >
              Play Again
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-gray-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-600 transition-all duration-200"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Audio elements */}
      <audio ref={correctSoundRef} src="/sounds/correct.mp3" preload="auto" />
      <audio ref={wrongSoundRef} src="/sounds/wrong.mp3" preload="auto" />
      <audio ref={lifelineSoundRef} src="/sounds/lifeline.mp3" preload="auto" />
      <audio ref={backgroundMusicRef} src="/sounds/background.mp3" preload="auto" loop />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Player: {playerName}</h1>
              <p className="text-gray-600">Question {gameState.currentQuestion + 1} of 15</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-green-600">
                Prize Money: ₹{currentQuestion?.prizeMoney.toLocaleString()}
              </p>
              {currentQuestion?.isSafeHaven && (
                <p className="text-sm text-blue-600">💰 Safe Haven</p>
              )}
            </div>
          </div>
        </div>

        {/* Question */}
        {currentQuestion && (
          <div className="bg-white rounded-lg p-6 mb-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-800 mb-6">
              {currentQuestion.question}
            </h2>
            
            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => selectAnswer(option)}
                  disabled={gameState.showResult}
                  className={`p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                    gameState.selectedAnswer === option
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  } ${
                    gameState.showResult
                      ? option === currentQuestion.correctAnswer
                        ? 'border-green-500 bg-green-50'
                        : option === gameState.selectedAnswer && option !== currentQuestion.correctAnswer
                        ? 'border-red-500 bg-red-50'
                        : ''
                      : ''
                  }`}
                >
                  <span className="font-semibold text-gray-700">{String.fromCharCode(65 + index)}.</span> {option}
                </button>
              ))}
            </div>

            {/* Action Buttons */}
            {!gameState.showResult && (
              <div className="flex justify-center">
                <button
                  onClick={submitAnswer}
                  disabled={!gameState.selectedAnswer}
                  className="bg-green-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200"
                >
                  Submit Answer
                </button>
              </div>
            )}
          </div>
        )}

        {/* Lifelines */}
        <div className="bg-white rounded-lg p-6 mb-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Lifelines</h3>
          <div className="flex flex-wrap gap-4">
                         {gameState.lifelines.map((lifeline) => (
               <button
                 key={lifeline.id}
                 onClick={() => handleLifeline(lifeline.id)}
                 disabled={!lifeline.available || gameState.showResult}
                 className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                   lifeline.available
                     ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                     : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                 }`}
               >
                 {lifeline.name}
               </button>
             ))}
          </div>
        </div>

        {/* Result */}
        {gameState.showResult && (
          <div className="bg-white rounded-lg p-6 mb-6 shadow-lg">
            <div className={`text-center p-4 rounded-lg ${
              gameState.isCorrect ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <h3 className={`text-xl font-bold ${
                gameState.isCorrect ? 'text-green-800' : 'text-red-800'
              }`}>
                {gameState.message}
              </h3>
              {currentQuestion?.explanation && (
                <p className="mt-2 text-gray-600">{currentQuestion.explanation}</p>
              )}
            </div>
            
            {!gameState.gameOver && (
              <div className="flex justify-center mt-4">
                <button
                  onClick={nextQuestion}
                  className="bg-blue-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-600 transition-all duration-200"
                >
                  Next Question
                </button>
              </div>
            )}
          </div>
        )}

        {/* Lifeline Result */}
        {gameState.showLifelineResult && gameState.lifelineResult && (
          <div className="bg-white rounded-lg p-6 mb-6 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Lifeline Result</h3>
            <div className="bg-yellow-50 p-4 rounded-lg">
              {gameState.lifelineResult.remainingOptions && (
                <div>
                  <p className="font-semibold text-gray-700 mb-2">Remaining options:</p>
                  <div className="flex flex-wrap gap-2">
                    {gameState.lifelineResult.remainingOptions.map((option: string, index: number) => (
                      <span key={index} className="bg-white px-3 py-1 rounded border">
                        {option}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {gameState.lifelineResult.pollResults && (
                <div>
                  <p className="font-semibold text-gray-700 mb-2">Audience Poll Results:</p>
                  <div className="space-y-2">
                    {gameState.lifelineResult.pollResults.map((result: any, index: number) => (
                      <div key={index} className="flex justify-between items-center">
                        <span>{result.option}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full" 
                              style={{ width: `${result.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold">{result.percentage}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {gameState.lifelineResult.friendAdvice && (
                <div>
                  <p className="font-semibold text-gray-700 mb-2">Friend's Advice:</p>
                  <p className="text-gray-600">{gameState.lifelineResult.friendAdvice.message}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Confidence: {gameState.lifelineResult.friendAdvice.confidence}%
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KBCGame;

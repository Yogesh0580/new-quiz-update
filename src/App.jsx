import React, { useState } from "react";
import "tailwindcss/tailwind.css";

const sampleQuestions = [
  {
    question: "Who wrote Ashtadhyayi?",
    options: ["Patanjali", "Kalidasa", "Vishnu Sharma", "Panini"],
    correct_option_id: 3,
  },
  {
    question: "Who is the author of Mahabhashya?",
    options: ["Panini", "Bhas", "Somdev", "Patanjali"],
    correct_option_id: 3,
  },
];

export default function QuizApp() {
  const [questions, setQuestions] = useState(sampleQuestions);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [confetti, setConfetti] = useState([]);
  const [celebration, setCelebration] = useState({ show: false, streak: 0 });

  const currentQuestion = questions[currentQuestionIndex];

  // Play sound effect
  const playSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  };

  // Generate confetti pieces - light sprinkle effect
  const generateConfetti = () => {
    const pieces = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 0.2,
      duration: 1.5 + Math.random() * 0.8,
      size: 4 + Math.random() * 6,
      rotation: Math.random() * 360,
    }));
    setConfetti(pieces);
  };

  const handleOptionClick = (index) => {
    if (showAnswer) return;
    setSelectedOption(index);
    setShowAnswer(true);
    
    if (index === currentQuestion.correct_option_id) {
      const newScore = score + 1;
      setScore(newScore);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowAnswer(false);
    if (currentQuestionIndex + 1 < questions.length) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowResult(true);
      setIsFinished(true);
    }
  };

 const normalizeQuestion = (q) => {
    // Handle different JSON formats
    let options = q.options;
    let correctOptionId = q.correct_option_id;

    // Format 1: options as object with keys A, B, C, D
    if (typeof options === 'object' && !Array.isArray(options)) {
      const keys = Object.keys(options).sort(); // ['A', 'B', 'C', 'D']
      options = keys.map(key => options[key]);
      
      // If correct_option_id is a letter (A, B, C, D), convert to index
      if (typeof correctOptionId === 'string') {
        correctOptionId = keys.indexOf(correctOptionId);
      }
    }

    // Format 2: options as array (already in correct format)
    // correctOptionId should be a number (0, 1, 2, 3)
    
    return {
      ...q,
      options,
      correct_option_id: correctOptionId
    };
  };

  const flattenGroupedQuestions = (data) => {
    // Format 3: Grouped by topics like { "Ramayana": [...], "Mahabharata": [...] }
    const allQuestions = [];
    for (const topic in data) {
      if (Array.isArray(data[topic])) {
        allQuestions.push(...data[topic]);
      }
    }
    return allQuestions;
  };

  const handleFileUpload = (e) => {
    const fileReader = new FileReader();
    fileReader.onload = (event) => {
      try {
        let json = JSON.parse(event.target.result);

        // Detect format: Array vs Grouped Object
        if (!Array.isArray(json)) {
          // Check if it's a grouped format (object with topic keys)
          json = flattenGroupedQuestions(json);
        }

        // Normalize all questions to match app format
        json = json.map(q => {
          const normalized = normalizeQuestion(q);
          const correctAnswer = normalized.options[normalized.correct_option_id];
          const shuffled = [...normalized.options];

          // Shuffle options
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }

          const newCorrectIndex = shuffled.indexOf(correctAnswer);

          return {
            ...normalized,
            options: shuffled,
            correct_option_id: newCorrectIndex
          };
        });

        setQuestions(json);
        setCurrentQuestionIndex(0);
        setScore(0);
        setShowResult(false);
        setSelectedOption(null);
        setIsFinished(false);
        setShowAnswer(false);
      } catch (error) {
        alert("Invalid JSON file or unsupported format");
        console.error(error);
      }
    };
    fileReader.readAsText(e.target.files[0]);
  };


  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowResult(false);
    setSelectedOption(null);
    setIsFinished(false);
    setShowAnswer(false);
  };

  return (
    <div className="p-4 max-w-xl mx-auto relative min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      
      {/* Score Calculator - Top Right */}
      {!showResult && questions.length > 0 && (
        <div className="fixed top-4 right-4 bg-white rounded-lg shadow-lg p-4 z-40">
          <div className="text-sm font-semibold text-gray-600 mb-2">Progress</div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{score}</div>
              <div className="text-xs text-gray-500">Correct</div>
            </div>
            <div className="text-gray-300">/</div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-700">{questions.length}</div>
              <div className="text-xs text-gray-500">Total</div>
            </div>
          </div>
          <div className="mt-3 w-32 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(score / questions.length) * 100}%` }}
            />
          </div>
          <div className="text-xs text-gray-600 text-center mt-2">
            {Math.round((score / questions.length) * 100)}%
          </div>
        </div>
      )}

      <h1 className="text-3xl font-bold mb-2 text-gray-800">📚 Quiz Master</h1>
      <p className="text-gray-600 mb-4">Challenge yourself and boost your knowledge!</p>

      <input
        type="file"
        accept="application/json"
        onChange={handleFileUpload}
        className="mb-4 p-3 border-2 border-dashed border-indigo-300 rounded-lg w-full cursor-pointer hover:border-indigo-500 transition"
      />

      {showResult ? (
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="text-5xl font-bold text-indigo-600 mb-4">
            {Math.round((score / questions.length) * 100)}%
          </div>
          <div className="text-2xl font-semibold text-gray-800 mb-2">
            Your Score: <span className="text-green-600">{score}</span> / {questions.length}
          </div>
          
          {score === questions.length && (
            <div className="text-3xl mt-4 mb-4">Perfect! You're a legend! 🏆</div>
          )}
          {score >= questions.length * 0.8 && score < questions.length && (
            <div className="text-3xl mt-4 mb-4">Excellent! Keep it up! 💯</div>
          )}
          {score < questions.length * 0.8 && (
            <div className="text-3xl mt-4 mb-4">Good effort! Practice more! 💪</div>
          )}

          <div className="mt-6">
            <button
              onClick={handleRestart}
              className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-lg hover:shadow-lg transition transform hover:scale-105"
            >
              Try Again
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="text-lg font-medium mb-2">
            {currentQuestionIndex + 1}. {currentQuestion.question}
          </div>
          <div className="space-y-2">
            {currentQuestion.options.map((option, index) => {
              let base = "w-full text-left px-4 py-2 border rounded-lg ";
              if (!showAnswer) {
                base += selectedOption === index
                  ? "bg-blue-100 border-blue-500"
                  : "bg-white";
              } else {
                if (index === currentQuestion.correct_option_id) {
                  base += "bg-green-100 border-green-500 text-green-700";
                } else if (index === selectedOption) {
                  base += "bg-red-100 border-red-500 text-red-700";
                } else {
                  base += "bg-white";
                }
              }
              return (
                <button
                  key={index}
                  onClick={() => handleOptionClick(index)}
                  className={base}
                  disabled={showAnswer}
                >
                  {option}
                </button>
              );
            })}
          </div>
          {showAnswer && (
            <button
              onClick={handleNext}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg"
            >
              {currentQuestionIndex + 1 === questions.length ? "Finish" : "Next"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

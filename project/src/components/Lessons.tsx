import { useState, useEffect } from 'react';
import { BookOpen, CheckCircle, Circle, ArrowRight, Trophy } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Lesson, Quiz, UserProgress } from '../lib/types';

export function Lessons() {
  const { user, refreshProfile } = useAuth();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgress>>({});
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [showLesson, setShowLesson] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLessons();
    fetchProgress();
  }, [user]);

  const fetchLessons = async () => {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .order('order_index', { ascending: true });

    if (!error && data) {
      setLessons(data);
    }
    setLoading(false);
  };

  const fetchProgress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id);

    if (!error && data) {
      const progressMap = data.reduce((acc, p) => {
        acc[p.lesson_id] = p;
        return acc;
      }, {} as Record<string, UserProgress>);
      setProgress(progressMap);
    }
  };

  const fetchQuizzes = async (lessonId: string) => {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .eq('lesson_id', lessonId)
      .order('order_index', { ascending: true });

    if (!error && data) {
      setQuizzes(data);
    }
  };

  const handleLessonSelect = async (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setShowLesson(true);
    setCurrentQuizIndex(0);
    setQuizScore(0);
    setSelectedAnswer('');
    setShowResult(false);
    await fetchQuizzes(lesson.id);
  };

  const handleStartQuiz = () => {
    setShowLesson(false);
  };

  const handleAnswerSubmit = () => {
    if (!selectedAnswer) return;

    const currentQuiz = quizzes[currentQuizIndex];
    const isCorrect = selectedAnswer === currentQuiz.correct_answer;

    if (isCorrect) {
      setQuizScore(quizScore + currentQuiz.points);
    }

    setShowResult(true);
  };

  const handleNextQuestion = () => {
    if (currentQuizIndex < quizzes.length - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
      setSelectedAnswer('');
      setShowResult(false);
    } else {
      handleQuizComplete();
    }
  };

  const handleQuizComplete = async () => {
    if (!user || !selectedLesson) return;

    const totalPoints = quizScore + selectedLesson.points_reward;

    const existingProgress = progress[selectedLesson.id];

    if (existingProgress) {
      await supabase
        .from('user_progress')
        .update({
          quiz_score: quizScore,
          completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq('id', existingProgress.id);
    } else {
      await supabase.from('user_progress').insert({
        user_id: user.id,
        lesson_id: selectedLesson.id,
        quiz_score: quizScore,
        completed: true,
        completed_at: new Date().toISOString(),
      });

      const { data: profileData } = await supabase
        .from('profiles')
        .select('eco_points, level')
        .eq('id', user.id)
        .single();

      if (profileData) {
        const newPoints = profileData.eco_points + totalPoints;
        const newLevel = Math.floor(newPoints / 100) + 1;

        await supabase
          .from('profiles')
          .update({
            eco_points: newPoints,
            level: newLevel,
          })
          .eq('id', user.id);
      }
    }

    await fetchProgress();
    await refreshProfile();
    setSelectedLesson(null);
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      pollution: 'bg-red-100 text-red-700',
      recycling: 'bg-green-100 text-green-700',
      climate: 'bg-blue-100 text-blue-700',
      sustainability: 'bg-emerald-100 text-emerald-700',
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  if (selectedLesson && showLesson) {
    return (
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => setSelectedLesson(null)}
          className="text-green-600 hover:text-green-700 font-medium mb-6 flex items-center gap-2"
        >
          ← Back to Lessons
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${getCategoryColor(selectedLesson.category)}`}>
                {selectedLesson.category}
              </span>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">{selectedLesson.title}</h2>
              <p className="text-gray-600">{selectedLesson.description}</p>
            </div>
            <div className="bg-green-100 rounded-lg px-4 py-2 text-center">
              <p className="text-sm text-green-700">Reward</p>
              <p className="text-xl font-bold text-green-600">{selectedLesson.points_reward} pts</p>
            </div>
          </div>

          <div className="prose max-w-none mb-8">
            <div className="text-gray-700 leading-relaxed whitespace-pre-line">
              {selectedLesson.content}
            </div>
          </div>

          <button
            onClick={handleStartQuiz}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-green-600/30"
          >
            Start Quiz
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  if (selectedLesson && !showLesson && quizzes.length > 0) {
    const currentQuiz = quizzes[currentQuizIndex];
    const isCorrect = selectedAnswer === currentQuiz.correct_answer;

    if (currentQuizIndex >= quizzes.length) {
      return (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Quiz Complete!</h2>
            <p className="text-xl text-gray-600 mb-2">Your Score: {quizScore} points</p>
            <p className="text-lg text-gray-600 mb-8">
              Lesson Reward: +{selectedLesson.points_reward} points
            </p>
            <button
              onClick={() => setSelectedLesson(null)}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-8 py-3 rounded-xl transition"
            >
              Back to Lessons
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-8">
            <span className="text-sm font-medium text-gray-600">
              Question {currentQuizIndex + 1} of {quizzes.length}
            </span>
            <span className="text-sm font-medium text-green-600">
              Score: {quizScore} pts
            </span>
          </div>

          <div className="mb-8">
            <div className="bg-gray-200 rounded-full h-2 mb-6">
              <div
                className="bg-green-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentQuizIndex + 1) / quizzes.length) * 100}%` }}
              />
            </div>

            <h3 className="text-2xl font-bold text-gray-900 mb-6">{currentQuiz.question}</h3>

            <div className="space-y-3">
              {currentQuiz.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => !showResult && setSelectedAnswer(option)}
                  disabled={showResult}
                  className={`w-full text-left p-4 rounded-xl border-2 transition ${
                    showResult
                      ? option === currentQuiz.correct_answer
                        ? 'border-green-500 bg-green-50'
                        : option === selectedAnswer
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200'
                      : selectedAnswer === option
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <span className="font-medium">{option}</span>
                </button>
              ))}
            </div>
          </div>

          {!showResult ? (
            <button
              onClick={handleAnswerSubmit}
              disabled={!selectedAnswer}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-600/30"
            >
              Submit Answer
            </button>
          ) : (
            <div className="space-y-4">
              <div className={`p-4 rounded-xl ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <p className={`font-semibold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                  {isCorrect ? '✓ Correct!' : '✗ Incorrect'}
                </p>
                {!isCorrect && (
                  <p className="text-sm text-gray-600 mt-1">
                    The correct answer is: {currentQuiz.correct_answer}
                  </p>
                )}
              </div>
              <button
                onClick={handleNextQuestion}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition shadow-lg shadow-green-600/30"
              >
                {currentQuizIndex < quizzes.length - 1 ? 'Next Question' : 'Complete Quiz'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Interactive Lessons</h2>
        <p className="text-gray-600">Learn about environmental topics and test your knowledge</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {lessons.map((lesson) => {
          const isCompleted = progress[lesson.id]?.completed;

          return (
            <div
              key={lesson.id}
              onClick={() => handleLessonSelect(lesson)}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-6 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-2 ${getCategoryColor(lesson.category)}`}>
                    {lesson.category}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-green-600 transition">
                    {lesson.title}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-2">{lesson.description}</p>
                </div>
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                ) : (
                  <Circle className="w-6 h-6 text-gray-300 flex-shrink-0" />
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <BookOpen className="w-4 h-4" />
                  <span className="capitalize">{lesson.difficulty}</span>
                </div>
                <div className="text-sm font-semibold text-green-600">
                  +{lesson.points_reward} points
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

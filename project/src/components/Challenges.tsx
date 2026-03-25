import { useState, useEffect } from 'react';
import { Target, CheckCircle, Circle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Challenge, UserChallenge } from '../lib/types';
import * as Icons from 'lucide-react';

export function Challenges() {
  const { user, refreshProfile } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [userChallenges, setUserChallenges] = useState<Record<string, UserChallenge>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
    fetchUserChallenges();
  }, [user]);

  const fetchChallenges = async () => {
    const { data, error } = await supabase
      .from('challenges')
      .select('*')
      .order('difficulty', { ascending: true });

    if (!error && data) {
      setChallenges(data);
    }
    setLoading(false);
  };

  const fetchUserChallenges = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_challenges')
      .select('*')
      .eq('user_id', user.id);

    if (!error && data) {
      const challengesMap = data.reduce((acc, c) => {
        acc[c.challenge_id] = c;
        return acc;
      }, {} as Record<string, UserChallenge>);
      setUserChallenges(challengesMap);
    }
  };

  const handleCompleteChallenge = async (challenge: Challenge) => {
    if (!user) return;

    const existingChallenge = userChallenges[challenge.id];

    if (existingChallenge) {
      const newCompleted = !existingChallenge.completed;

      await supabase
        .from('user_challenges')
        .update({
          completed: newCompleted,
          completed_at: newCompleted ? new Date().toISOString() : null,
        })
        .eq('id', existingChallenge.id);

      const { data: profileData } = await supabase
        .from('profiles')
        .select('eco_points, level')
        .eq('id', user.id)
        .single();

      if (profileData && newCompleted) {
        const newPoints = profileData.eco_points + challenge.points_reward;
        const newLevel = Math.floor(newPoints / 100) + 1;

        await supabase
          .from('profiles')
          .update({
            eco_points: newPoints,
            level: newLevel,
          })
          .eq('id', user.id);
      } else if (profileData && !newCompleted) {
        const newPoints = Math.max(0, profileData.eco_points - challenge.points_reward);
        const newLevel = Math.floor(newPoints / 100) + 1;

        await supabase
          .from('profiles')
          .update({
            eco_points: newPoints,
            level: newLevel,
          })
          .eq('id', user.id);
      }
    } else {
      await supabase.from('user_challenges').insert({
        user_id: user.id,
        challenge_id: challenge.id,
        completed: true,
        completed_at: new Date().toISOString(),
      });

      const { data: profileData } = await supabase
        .from('profiles')
        .select('eco_points, level')
        .eq('id', user.id)
        .single();

      if (profileData) {
        const newPoints = profileData.eco_points + challenge.points_reward;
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

    await fetchUserChallenges();
    await refreshProfile();
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors = {
      easy: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      hard: 'bg-red-100 text-red-700',
    };
    return colors[difficulty as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const getIcon = (iconName: string) => {
    const Icon = Icons[iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
    return Icon ? <Icon className="w-6 h-6" /> : <Target className="w-6 h-6" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Eco Challenges</h2>
        <p className="text-gray-600">Complete real-world tasks to earn points and make a difference</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {challenges.map((challenge) => {
          const userChallenge = userChallenges[challenge.id];
          const isCompleted = userChallenge?.completed;

          return (
            <div
              key={challenge.id}
              className={`bg-white rounded-xl shadow-md hover:shadow-xl transition p-6 ${
                isCompleted ? 'border-2 border-green-500' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${isCompleted ? 'bg-green-100' : 'bg-gray-100'}`}>
                  <div className={isCompleted ? 'text-green-600' : 'text-gray-600'}>
                    {getIcon(challenge.icon)}
                  </div>
                </div>
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <Circle className="w-6 h-6 text-gray-300" />
                )}
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{challenge.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{challenge.description}</p>

              <div className="flex items-center gap-2 mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(challenge.difficulty)}`}>
                  {challenge.difficulty}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  {challenge.category}
                </span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="text-sm font-semibold text-green-600">
                  +{challenge.points_reward} points
                </div>
                <button
                  onClick={() => handleCompleteChallenge(challenge)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    isCompleted
                      ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {isCompleted ? 'Undo' : 'Complete'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

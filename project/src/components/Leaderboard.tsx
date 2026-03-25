import { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Crown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Profile } from '../lib/types';

export function Leaderboard() {
  const { user } = useAuth();
  const [topUsers, setTopUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('eco_points', { ascending: false })
      .limit(10);

    if (!error && data) {
      setTopUsers(data);
    }
    setLoading(false);
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-600" />;
      default:
        return <Award className="w-5 h-5 text-gray-400" />;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-100 to-yellow-50 border-yellow-300';
      case 2:
        return 'bg-gradient-to-r from-gray-100 to-gray-50 border-gray-300';
      case 3:
        return 'bg-gradient-to-r from-orange-100 to-orange-50 border-orange-300';
      default:
        return 'bg-white border-gray-200';
    }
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
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="w-8 h-8 text-yellow-500" />
          <h2 className="text-3xl font-bold text-gray-900">Leaderboard</h2>
        </div>
        <p className="text-gray-600">Top environmental champions</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-4">
          <div className="grid grid-cols-12 gap-4 text-white font-semibold text-sm">
            <div className="col-span-1">Rank</div>
            <div className="col-span-6">Student</div>
            <div className="col-span-2 text-center">Level</div>
            <div className="col-span-3 text-right">Eco Points</div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {topUsers.map((profile, index) => {
            const rank = index + 1;
            const isCurrentUser = user?.id === profile.id;

            return (
              <div
                key={profile.id}
                className={`grid grid-cols-12 gap-4 px-6 py-4 items-center transition border-l-4 ${
                  getRankColor(rank)
                } ${isCurrentUser ? 'bg-green-50 border-l-green-600' : 'border-l-transparent'}`}
              >
                <div className="col-span-1 flex items-center justify-center">
                  {getRankIcon(rank)}
                </div>

                <div className="col-span-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                      {profile.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className={`font-semibold ${isCurrentUser ? 'text-green-700' : 'text-gray-900'}`}>
                        {profile.full_name} {isCurrentUser && '(You)'}
                      </p>
                      {profile.school && (
                        <p className="text-sm text-gray-600">{profile.school}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-span-2 text-center">
                  <span className="inline-flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-700 rounded-full font-bold">
                    {profile.level}
                  </span>
                </div>

                <div className="col-span-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <span className="text-2xl font-bold text-green-600">{profile.eco_points}</span>
                    <span className="text-sm text-gray-600">pts</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {topUsers.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">No students on the leaderboard yet. Be the first!</p>
        </div>
      )}
    </div>
  );
}

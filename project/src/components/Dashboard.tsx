import { useAuth } from '../contexts/AuthContext';
import { Award, TrendingUp, Star, Trophy } from 'lucide-react';

export function Dashboard() {
  const { profile } = useAuth();

  if (!profile) return null;

  const levelProgress = ((profile.eco_points % 100) / 100) * 100;
  const nextLevelPoints = profile.level * 100;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold mb-2">Welcome back, {profile.full_name}!</h2>
            <p className="text-green-100">Keep up the great work protecting our planet</p>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-full w-20 h-20 flex items-center justify-center">
            <Award className="w-10 h-10" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-400 rounded-lg p-2">
                <Star className="w-6 h-6 text-yellow-900" />
              </div>
              <div>
                <p className="text-green-100 text-sm">Eco Points</p>
                <p className="text-2xl font-bold">{profile.eco_points}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-400 rounded-lg p-2">
                <TrendingUp className="w-6 h-6 text-blue-900" />
              </div>
              <div>
                <p className="text-green-100 text-sm">Current Level</p>
                <p className="text-2xl font-bold">{profile.level}</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="bg-purple-400 rounded-lg p-2">
                <Trophy className="w-6 h-6 text-purple-900" />
              </div>
              <div>
                <p className="text-green-100 text-sm">Next Level</p>
                <p className="text-2xl font-bold">{nextLevelPoints}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-green-100">Level Progress</span>
            <span className="font-semibold">{Math.round(levelProgress)}%</span>
          </div>
          <div className="bg-white/20 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-yellow-400 to-orange-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>
      </div>

      {profile.school && (
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h3 className="font-semibold text-gray-900 mb-2">School Information</h3>
          <p className="text-gray-600">
            {profile.school}
            {profile.grade && ` - Grade ${profile.grade}`}
          </p>
        </div>
      )}
    </div>
  );
}

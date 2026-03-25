import { useState, useEffect } from 'react';
import { Award, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Badge, UserBadge } from '../lib/types';
import * as Icons from 'lucide-react';

export function Badges() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [userBadges, setUserBadges] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBadges();
    fetchUserBadges();
  }, [user]);

  const fetchBadges = async () => {
    const { data, error } = await supabase
      .from('badges')
      .select('*')
      .order('requirement_value', { ascending: true });

    if (!error && data) {
      setBadges(data);
    }
    setLoading(false);
  };

  const fetchUserBadges = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_badges')
      .select('badge_id')
      .eq('user_id', user.id);

    if (!error && data) {
      setUserBadges(new Set(data.map((ub) => ub.badge_id)));
    }
  };

  const getIcon = (iconName: string) => {
    const Icon = Icons[iconName as keyof typeof Icons] as React.ComponentType<{ className?: string }>;
    return Icon ? <Icon className="w-8 h-8" /> : <Award className="w-8 h-8" />;
  };

  const getRequirementText = (badge: Badge) => {
    switch (badge.requirement_type) {
      case 'points':
        return `Earn ${badge.requirement_value} eco points`;
      case 'lessons':
        return `Complete ${badge.requirement_value} lessons`;
      case 'challenges':
        return `Complete ${badge.requirement_value} challenges`;
      default:
        return `Requirement: ${badge.requirement_value}`;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  const earnedBadges = badges.filter((badge) => userBadges.has(badge.id));
  const lockedBadges = badges.filter((badge) => !userBadges.has(badge.id));

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Badges & Achievements</h2>
        <p className="text-gray-600">
          Earned {earnedBadges.length} of {badges.length} badges
        </p>
      </div>

      {earnedBadges.length > 0 && (
        <div className="mb-12">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Earned Badges</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {earnedBadges.map((badge) => (
              <div
                key={badge.id}
                className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-500 rounded-xl shadow-md p-6"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-green-100 rounded-xl text-green-600">
                    {getIcon(badge.icon)}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-900 mb-1">{badge.name}</h4>
                    <p className="text-sm text-gray-600 mb-3">{badge.description}</p>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-700">Unlocked!</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {lockedBadges.length > 0 && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-4">Locked Badges</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="bg-white border-2 border-gray-200 rounded-xl shadow-md p-6 opacity-75"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-gray-100 rounded-xl text-gray-400">
                    {getIcon(badge.icon)}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-gray-900 mb-1">{badge.name}</h4>
                    <p className="text-sm text-gray-600 mb-3">{badge.description}</p>
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-600">
                        {getRequirementText(badge)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {badges.length === 0 && (
        <div className="text-center py-12">
          <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">No badges available yet.</p>
        </div>
      )}
    </div>
  );
}

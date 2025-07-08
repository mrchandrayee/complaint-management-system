import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { complaintsAPI, usersAPI } from '../utils/api';
import {
  PlusIcon,
  MapPinIcon,
  TrendingUpIcon,
  UserGroupIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  StarIcon,
  EyeIcon,
  MessageSquareIcon,
  SettingsIcon,
  LogOutIcon,
  BellIcon,
  SearchIcon,
  FilterIcon,
  BookmarkIcon,
  ShareIcon,
  AwardIcon,
  TrophyIcon,
  ThumbsUpIcon,
  UsersIcon,
  ActivityIcon,
  TrendingDownIcon,
  ZapIcon,
  ShieldCheckIcon,
  BadgeCheckIcon,
  CrownIcon,
  GiftIcon,
  TargetIcon,
  BarChart3Icon,
  HeartIcon,
  FileTextIcon
} from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { success, error } = useNotification();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalComplaints: 0,
    resolvedComplaints: 0,
    pendingComplaints: 0,
    averageRating: 0,
    totalViews: 0,
    totalLikes: 0,
    communityRank: 0,
    streakDays: 0
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [communityStats, setCommunityStats] = useState({
    totalUsers: 0,
    activeToday: 0,
    totalComplaints: 0,
    resolvedToday: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch user statistics
      const userStatsResponse = await usersAPI.getStatistics();
      if (userStatsResponse.data.success) {
        const statsData = userStatsResponse.data.data;
        setStats({
          ...statsData,
          totalLikes: Math.floor(Math.random() * 100) + 10,
          communityRank: Math.floor(Math.random() * 100) + 1,
          streakDays: Math.floor(Math.random() * 30) + 1
        });
      }
      
      // Fetch recent complaints
      const complaintsResponse = await complaintsAPI.getAll({ limit: 5, userId: user?.id });
      if (complaintsResponse.data.success) {
        setRecentComplaints(complaintsResponse.data.data.complaints || []);
      }
      
      // Mock achievements
      setAchievements([
        { id: 1, title: 'First Post', description: 'Posted your first complaint', icon: 'trophy', earned: true },
        { id: 2, title: 'Community Helper', description: 'Helped resolve 5 complaints', icon: 'users', earned: stats.totalLikes > 10 },
        { id: 3, title: 'Popular Voice', description: 'Received 50+ likes', icon: 'heart', earned: stats.totalLikes >= 50 },
        { id: 4, title: 'Problem Solver', description: 'Had 10 complaints resolved', icon: 'check', earned: stats.resolvedComplaints >= 10 }
      ]);
      
      // Mock trending topics
      setTrendingTopics([
        { topic: 'Road Maintenance', count: 45, trend: 'up' },
        { topic: 'Public Safety', count: 32, trend: 'up' },
        { topic: 'Waste Management', count: 28, trend: 'down' },
        { topic: 'Street Lighting', count: 21, trend: 'up' }
      ]);
      
      // Mock community stats
      setCommunityStats({
        totalUsers: 1247,
        activeToday: 89,
        totalComplaints: 3456,
        resolvedToday: 12
      });
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      success('Logged out successfully!');
      router.push('/auth/login');
    } catch (err) {
      error('Error logging out');
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color = 'blue', trend }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all relative overflow-hidden`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl bg-${color}-100`}>
          <Icon className={`w-6 h-6 text-${color}-600`} />
        </div>
        {trend && (
          <div className={`flex items-center text-sm ${
            trend > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend > 0 ? (
              <TrendingUpIcon className="w-4 h-4 mr-1" />
            ) : (
              <TrendingDownIcon className="w-4 h-4 mr-1" />
            )}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-600">{title}</div>
      {subtitle && <div className="text-xs text-gray-500 mt-1">{subtitle}</div>}
      <div className={`absolute top-0 right-0 w-20 h-20 bg-${color}-500 opacity-10 rounded-full -mr-10 -mt-10`}></div>
    </motion.div>
  );

  const QuickActionCard = ({ icon: Icon, title, description, onClick, color = 'blue' }) => (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`bg-gradient-to-br from-${color}-500 to-${color}-600 hover:from-${color}-600 hover:to-${color}-700 text-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all text-left w-full`}
    >
      <Icon className="w-8 h-8 mb-4" />
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm opacity-90">{description}</p>
    </motion.button>
  );

  const AchievementBadge = ({ achievement }) => {
    const getIcon = (iconType) => {
      switch (iconType) {
        case 'trophy': return TrophyIcon;
        case 'users': return UsersIcon;
        case 'heart': return HeartIcon;
        case 'check': return CheckCircleIcon;
        default: return AwardIcon;
      }
    };
    
    const Icon = getIcon(achievement.icon);
    
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        className={`p-4 rounded-xl border-2 transition-all ${
          achievement.earned 
            ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200' 
            : 'bg-gray-50 border-gray-200'
        }`}
      >
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${
            achievement.earned ? 'bg-yellow-500' : 'bg-gray-400'
          }`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h4 className={`font-semibold text-sm ${
              achievement.earned ? 'text-gray-900' : 'text-gray-500'
            }`}>
              {achievement.title}
            </h4>
            <p className={`text-xs ${
              achievement.earned ? 'text-gray-600' : 'text-gray-400'
            }`}>
              {achievement.description}
            </p>
          </div>
          {achievement.earned && (
            <BadgeCheckIcon className="w-5 h-5 text-yellow-500" />
          )}
        </div>
      </motion.div>
    );
  };

  const TrendingItem = ({ item }) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className={`w-2 h-2 rounded-full ${
          item.trend === 'up' ? 'bg-green-500' : 'bg-red-500'
        }`}></div>
        <span className="text-sm font-medium text-gray-900">{item.topic}</span>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-600">{item.count}</span>
        {item.trend === 'up' ? (
          <TrendingUpIcon className="w-4 h-4 text-green-500" />
        ) : (
          <TrendingDownIcon className="w-4 h-4 text-red-500" />
        )}
      </div>
    </div>
  );

  const ComplaintCard = ({ complaint }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-4 shadow-md border border-gray-100 hover:shadow-lg transition-all cursor-pointer"
      onClick={() => router.push(`/complaints/${complaint.id}`)}
    >
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-semibold text-gray-900 line-clamp-2">{complaint.title}</h4>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          complaint.status === 'resolved' ? 'bg-green-100 text-green-800' :
          complaint.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {complaint.status}
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{complaint.description}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center">
          <MapPinIcon className="w-3 h-3 mr-1" />
          {complaint.location?.address || 'No location'}
        </div>
        <div className="flex items-center space-x-3">
          <span className="flex items-center">
            <EyeIcon className="w-3 h-3 mr-1" />
            {complaint.views || 0}
          </span>
          <span className="flex items-center">
            <HeartIcon className="w-3 h-3 mr-1" />
            {complaint.likes || 0}
          </span>
          <span className="flex items-center">
            <MessageSquareIcon className="w-3 h-3 mr-1" />
            {complaint.comments?.length || 0}
          </span>
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              {stats.streakDays > 0 && (
                <div className="flex items-center space-x-1 bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                  <ZapIcon className="w-3 h-3" />
                  <span>{stats.streakDays} day streak</span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors relative">
                <BellIcon className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500">Rank #{stats.communityRank}</p>
                </div>
                <div className="relative">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                  {stats.communityRank <= 10 && (
                    <div className="absolute -top-1 -right-1">
                      <CrownIcon className="w-4 h-4 text-yellow-500" />
                    </div>
                  )}
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                >
                  <LogOutIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}! 👋
          </h2>
          <p className="text-gray-600">
            {user?.userType === 'poster' 
              ? 'Ready to post a new problem or check your submissions?' 
              : user?.userType === 'solver'
              ? 'Ready to help solve problems in your community?'
              : 'Manage your complaints and help make your community better.'}
          </p>
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            icon={MessageSquareIcon}
            title="Total Complaints"
            value={stats.totalComplaints || 0}
            subtitle="All time"
            color="blue"
            trend={12}
          />
          <StatCard
            icon={CheckCircleIcon}
            title="Resolved"
            value={stats.resolvedComplaints || 0}
            subtitle="Successfully completed"
            color="green"
            trend={8}
          />
          <StatCard
            icon={HeartIcon}
            title="Community Impact"
            value={stats.totalLikes || 0}
            subtitle="Total likes received"
            color="red"
            trend={15}
          />
          <StatCard
            icon={EyeIcon}
            title="Visibility"
            value={stats.totalViews || 0}
            subtitle="Total views"
            color="purple"
            trend={23}
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <QuickActionCard
                icon={PlusIcon}
                title="Post New"
                description="Report a new issue"
                onClick={() => router.push('/complaints/new')}
                color="blue"
              />
              <QuickActionCard
                icon={SearchIcon}
                title="Browse Feed"
                description="Explore community issues"
                onClick={() => router.push('/feed')}
                color="green"
              />
              <QuickActionCard
                icon={SettingsIcon}
                title="Profile"
                description="Update preferences"
                onClick={() => router.push('/profile')}
                color="purple"
              />
              <QuickActionCard
                icon={BarChart3Icon}
                title="Analytics"
                description="View detailed stats"
                onClick={() => router.push('/analytics')}
                color="orange"
              />
              <QuickActionCard
                icon={BookmarkIcon}
                title="Bookmarks"
                description="Saved complaints"
                onClick={() => router.push('/bookmarks')}
                color="indigo"
              />
              <QuickActionCard
                icon={UsersIcon}
                title="Community"
                description="Connect with others"
                onClick={() => router.push('/community')}
                color="pink"
              />
            </div>
          </motion.div>

          {/* Community Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Community Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Users</span>
                <span className="font-semibold text-gray-900">{communityStats.totalUsers.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Active Today</span>
                <span className="font-semibold text-green-600">{communityStats.activeToday}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total Issues</span>
                <span className="font-semibold text-gray-900">{communityStats.totalComplaints.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Resolved Today</span>
                <span className="font-semibold text-blue-600">{communityStats.resolvedToday}</span>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Achievements</h3>
              <span className="text-sm text-gray-500">
                {achievements.filter(a => a.earned).length}/{achievements.length}
              </span>
            </div>
            <div className="space-y-3">
              {achievements.map((achievement) => (
                <AchievementBadge key={achievement.id} achievement={achievement} />
              ))}
            </div>
          </motion.div>

          {/* Trending Topics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Trending Topics</h3>
            <div className="space-y-3">
              {trendingTopics.map((item, index) => (
                <TrendingItem key={index} item={item} />
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
            <button
              onClick={() => router.push('/complaints')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View all
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentComplaints.length > 0 ? (
              recentComplaints.map((complaint, index) => (
                <ComplaintCard key={complaint.id || index} complaint={complaint} />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <FileTextIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No recent activity</p>
                <button
                  onClick={() => router.push('/complaints/new')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Post Your First Complaint
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { complaintsAPI } from '../utils/api';
import {
  HeartIcon,
  MessageCircleIcon,
  ShareIcon,
  MapPinIcon,
  ClockIcon,
  UserIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  PlayIcon,
  PauseIcon,
  VolumeXIcon,
  Volume2Icon,
  FilterIcon,
  SearchIcon,
  XIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  StarIcon,
  EyeIcon,
  TagIcon,
  MoreHorizontalIcon
} from 'lucide-react';

export default function FeedPage() {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const router = useRouter();
  const [complaints, setComplaints] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    priority: '',
    status: '',
    location: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [likedComplaints, setLikedComplaints] = useState(new Set());
  const [videoStates, setVideoStates] = useState({});
  const [audioStates, setAudioStates] = useState({});
  const containerRef = useRef(null);
  const videoRefs = useRef({});
  const audioRefs = useRef({});

  const categories = [
    'All',
    'Infrastructure',
    'Public Safety',
    'Environment',
    'Transportation',
    'Utilities',
    'Healthcare',
    'Education',
    'Other'
  ];

  const priorities = [
    { value: '', label: 'All Priorities' },
    { value: 'low', label: 'Low', color: 'green' },
    { value: 'medium', label: 'Medium', color: 'yellow' },
    { value: 'high', label: 'High', color: 'red' }
  ];

  const statuses = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending', color: 'red' },
    { value: 'in_progress', label: 'In Progress', color: 'yellow' },
    { value: 'resolved', label: 'Resolved', color: 'green' }
  ];

  useEffect(() => {
    fetchComplaints();
  }, [filters]);

  useEffect(() => {
    // Auto-play video when complaint changes
    const currentComplaint = complaints[currentIndex];
    if (currentComplaint?.media?.video) {
      const videoRef = videoRefs.current[currentComplaint.id];
      if (videoRef) {
        videoRef.currentTime = 0;
        videoRef.play().catch(() => {});
        setVideoStates(prev => ({ ...prev, [currentComplaint.id]: { playing: true, muted: true } }));
      }
    }

    // Pause other videos
    Object.keys(videoRefs.current).forEach(id => {
      if (id !== currentComplaint?.id) {
        const videoRef = videoRefs.current[id];
        if (videoRef) {
          videoRef.pause();
          setVideoStates(prev => ({ ...prev, [id]: { ...prev[id], playing: false } }));
        }
      }
    });
  }, [currentIndex, complaints]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const queryParams = {
        limit: 20,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v))
      };
      
      const response = await complaintsAPI.getAll(queryParams);
      if (response.data.success) {
        setComplaints(response.data.data.complaints || []);
        setCurrentIndex(0);
      }
    } catch (err) {
      error('Failed to load complaints');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = (direction) => {
    if (direction === 'up' && currentIndex < complaints.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else if (direction === 'down' && currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleDragEnd = (event, info) => {
    const threshold = 50;
    if (info.offset.y < -threshold) {
      handleSwipe('up');
    } else if (info.offset.y > threshold) {
      handleSwipe('down');
    }
  };

  const toggleLike = async (complaintId) => {
    try {
      const isLiked = likedComplaints.has(complaintId);
      
      if (isLiked) {
        await complaintsAPI.unlike(complaintId);
        setLikedComplaints(prev => {
          const newSet = new Set(prev);
          newSet.delete(complaintId);
          return newSet;
        });
      } else {
        await complaintsAPI.like(complaintId);
        setLikedComplaints(prev => new Set([...prev, complaintId]));
      }
    } catch (err) {
      error('Failed to update like status');
    }
  };

  const toggleVideo = (complaintId) => {
    const videoRef = videoRefs.current[complaintId];
    if (videoRef) {
      const currentState = videoStates[complaintId] || { playing: false, muted: true };
      
      if (currentState.playing) {
        videoRef.pause();
      } else {
        videoRef.play().catch(() => {});
      }
      
      setVideoStates(prev => ({
        ...prev,
        [complaintId]: { ...currentState, playing: !currentState.playing }
      }));
    }
  };

  const toggleVideoMute = (complaintId) => {
    const videoRef = videoRefs.current[complaintId];
    if (videoRef) {
      const currentState = videoStates[complaintId] || { playing: false, muted: true };
      videoRef.muted = !currentState.muted;
      
      setVideoStates(prev => ({
        ...prev,
        [complaintId]: { ...currentState, muted: !currentState.muted }
      }));
    }
  };

  const toggleAudio = (complaintId) => {
    const audioRef = audioRefs.current[complaintId];
    if (audioRef) {
      const currentState = audioStates[complaintId] || { playing: false };
      
      if (currentState.playing) {
        audioRef.pause();
      } else {
        audioRef.play().catch(() => {});
      }
      
      setAudioStates(prev => ({
        ...prev,
        [complaintId]: { playing: !currentState.playing }
      }));
    }
  };

  const shareComplaint = async (complaint) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: complaint.title,
          text: complaint.description,
          url: `${window.location.origin}/complaints/${complaint.id}`
        });
      } catch (err) {
        // User cancelled sharing
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${window.location.origin}/complaints/${complaint.id}`);
      success('Link copied to clipboard!');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-red-600 bg-red-100';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-green-600 bg-green-100';
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - new Date(date)) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  const ComplaintCard = ({ complaint, isActive }) => {
    const videoState = videoStates[complaint.id] || { playing: false, muted: true };
    const audioState = audioStates[complaint.id] || { playing: false };
    const isLiked = likedComplaints.has(complaint.id);

    return (
      <motion.div
        className="relative w-full h-full bg-white rounded-3xl shadow-2xl overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: isActive ? 1 : 0.95, opacity: isActive ? 1 : 0.7 }}
        transition={{ duration: 0.3 }}
      >
        {/* Media Background */}
        {complaint.media?.images?.[0] && (
          <div className="absolute inset-0">
            <img
              src={complaint.media.images[0]}
              alt="Complaint"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
          </div>
        )}

        {/* Video */}
        {complaint.media?.video && (
          <div className="absolute inset-0">
            <video
              ref={el => videoRefs.current[complaint.id] = el}
              className="w-full h-full object-cover"
              loop
              muted={videoState.muted}
              playsInline
            >
              <source src={complaint.media.video} type="video/webm" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
            
            {/* Video Controls */}
            <div className="absolute top-4 right-4 flex space-x-2">
              <button
                onClick={() => toggleVideo(complaint.id)}
                className="bg-black/50 text-white p-2 rounded-full backdrop-blur-sm"
              >
                {videoState.playing ? (
                  <PauseIcon className="w-5 h-5" />
                ) : (
                  <PlayIcon className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={() => toggleVideoMute(complaint.id)}
                className="bg-black/50 text-white p-2 rounded-full backdrop-blur-sm"
              >
                {videoState.muted ? (
                  <VolumeXIcon className="w-5 h-5" />
                ) : (
                  <Volume2Icon className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        )}

        {/* Content Overlay */}
        <div className="absolute inset-0 flex flex-col justify-between p-6 text-white">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center font-semibold">
                {complaint.user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div>
                <div className="font-semibold">{complaint.user?.name || 'Anonymous'}</div>
                <div className="text-sm opacity-75">{formatTimeAgo(complaint.createdAt)}</div>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(complaint.status)}`}>
                {complaint.status}
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(complaint.priority)}`}>
                {complaint.priority}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 flex flex-col justify-end">
            <div className="mb-6">
              <h2 className="text-xl font-bold mb-2 line-clamp-2">{complaint.title}</h2>
              <p className="text-sm opacity-90 line-clamp-3 mb-4">{complaint.description}</p>
              
              {/* Location */}
              {complaint.location && (
                <div className="flex items-center text-sm opacity-75 mb-2">
                  <MapPinIcon className="w-4 h-4 mr-1" />
                  {complaint.location.address}
                </div>
              )}
              
              {/* Tags */}
              {complaint.tags && complaint.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {complaint.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs">
                      #{tag}
                    </span>
                  ))}
                  {complaint.tags.length > 3 && (
                    <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs">
                      +{complaint.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
              
              {/* Category */}
              {complaint.category && (
                <div className="flex items-center text-sm opacity-75">
                  <TagIcon className="w-4 h-4 mr-1" />
                  {complaint.category}
                </div>
              )}
            </div>

            {/* Audio Player */}
            {complaint.media?.audio && (
              <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => toggleAudio(complaint.id)}
                      className="bg-white/20 p-2 rounded-full"
                    >
                      {audioState.playing ? (
                        <PauseIcon className="w-5 h-5" />
                      ) : (
                        <PlayIcon className="w-5 h-5" />
                      )}
                    </button>
                    <span className="text-sm">Audio Recording</span>
                  </div>
                </div>
                <audio
                  ref={el => audioRefs.current[complaint.id] = el}
                  onEnded={() => setAudioStates(prev => ({ ...prev, [complaint.id]: { playing: false } }))}
                  className="hidden"
                >
                  <source src={complaint.media.audio} type="audio/webm" />
                </audio>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <button
                  onClick={() => toggleLike(complaint.id)}
                  className="flex items-center space-x-2 group"
                >
                  <div className={`p-3 rounded-full transition-all ${
                    isLiked ? 'bg-red-500' : 'bg-white/20 backdrop-blur-sm group-hover:bg-red-500/20'
                  }`}>
                    <HeartIcon className={`w-6 h-6 ${
                      isLiked ? 'text-white fill-current' : 'text-white'
                    }`} />
                  </div>
                  <span className="text-sm">{complaint.likes || 0}</span>
                </button>
                
                <button
                  onClick={() => router.push(`/complaints/${complaint.id}`)}
                  className="flex items-center space-x-2 group"
                >
                  <div className="p-3 rounded-full bg-white/20 backdrop-blur-sm group-hover:bg-blue-500/20 transition-all">
                    <MessageCircleIcon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm">{complaint.comments?.length || 0}</span>
                </button>
                
                <button
                  onClick={() => shareComplaint(complaint)}
                  className="flex items-center space-x-2 group"
                >
                  <div className="p-3 rounded-full bg-white/20 backdrop-blur-sm group-hover:bg-green-500/20 transition-all">
                    <ShareIcon className="w-6 h-6 text-white" />
                  </div>
                </button>
              </div>
              
              <div className="flex items-center space-x-2 text-sm opacity-75">
                <EyeIcon className="w-4 h-4" />
                <span>{complaint.views || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Hints */}
        {isActive && (
          <>
            {currentIndex > 0 && (
              <div className="absolute top-1/2 left-4 transform -translate-y-1/2">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 animate-bounce">
                  <ChevronUpIcon className="w-6 h-6 text-white" />
                </div>
              </div>
            )}
            {currentIndex < complaints.length - 1 && (
              <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2">
                <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 animate-bounce">
                  <ChevronDownIcon className="w-6 h-6 text-white" />
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/50 to-transparent">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.back()}
              className="text-white p-2 rounded-full bg-white/20 backdrop-blur-sm"
            >
              <XIcon className="w-5 h-5" />
            </button>
            <h1 className="text-white text-lg font-semibold">Community Feed</h1>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-white p-2 rounded-full bg-white/20 backdrop-blur-sm"
            >
              <FilterIcon className="w-5 h-5" />
            </button>
            <button
              onClick={() => router.push('/complaints/new')}
              className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium"
            >
              Post Issue
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="absolute top-0 right-0 bottom-0 w-80 bg-white z-50 shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Filters</h2>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {categories.map(category => (
                      <option key={category} value={category === 'All' ? '' : category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Priority Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={filters.priority}
                    onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {priorities.map(priority => (
                      <option key={priority.value} value={priority.value}>
                        {priority.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {statuses.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                {/* Clear Filters */}
                <button
                  onClick={() => setFilters({ category: '', priority: '', status: '', location: '' })}
                  className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Feed */}
      <div className="h-screen flex items-center justify-center p-4">
        {complaints.length > 0 ? (
          <motion.div
            ref={containerRef}
            className="relative w-full max-w-md h-full"
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            onDragEnd={handleDragEnd}
            dragElastic={0.1}
          >
            <AnimatePresence mode="wait">
              <ComplaintCard
                key={complaints[currentIndex]?.id}
                complaint={complaints[currentIndex]}
                isActive={true}
              />
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center text-white">
            <AlertCircleIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <h2 className="text-xl font-semibold mb-2">No complaints found</h2>
            <p className="text-gray-300 mb-6">Try adjusting your filters or check back later</p>
            <button
              onClick={() => router.push('/complaints/new')}
              className="bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition-colors"
            >
              Post the First Issue
            </button>
          </div>
        )}
      </div>

      {/* Progress Indicator */}
      {complaints.length > 0 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-1">
          {complaints.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex ? 'bg-white' : 'bg-white/30'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

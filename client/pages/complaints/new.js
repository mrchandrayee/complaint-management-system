import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { complaintsAPI } from '../../utils/api';
import {
  CameraIcon,
  MicIcon,
  VideoIcon,
  MapPinIcon,
  ImageIcon,
  XIcon,
  PlusIcon,
  SendIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  LoaderIcon,
  TagIcon,
  FileTextIcon,
  ClockIcon
} from 'lucide-react';

export default function NewComplaintPage() {
  const { user } = useAuth();
  const { success, error } = useNotification();
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    location: null,
    tags: []
  });
  const [media, setMedia] = useState({
    images: [],
    audio: null,
    video: null
  });
  const [isRecording, setIsRecording] = useState(false);
  const [recordingType, setRecordingType] = useState(null); // 'audio' or 'video'
  const [recordingTime, setRecordingTime] = useState(0);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [tagInput, setTagInput] = useState('');
  
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const videoPreviewRef = useRef(null);
  const intervalRef = useRef(null);

  const categories = [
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
    { value: 'low', label: 'Low', color: 'green' },
    { value: 'medium', label: 'Medium', color: 'yellow' },
    { value: 'high', label: 'High', color: 'red' }
  ];

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Resize image to max 800px width while maintaining aspect ratio
            const maxWidth = 800;
            const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
            canvas.width = img.width * ratio;
            canvas.height = img.height * ratio;
            
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
              const resizedFile = new File([blob], file.name, {
                type: file.type,
                lastModified: Date.now()
              });
              setMedia(prev => ({
                ...prev,
                images: [...prev.images, {
                  file: resizedFile,
                  preview: canvas.toDataURL(),
                  id: Date.now() + Math.random()
                }]
              }));
            }, file.type, 0.8);
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      }
    });
  };

  const removeImage = (id) => {
    setMedia(prev => ({
      ...prev,
      images: prev.images.filter(img => img.id !== id)
    }));
  };

  const startRecording = async (type) => {
    try {
      const constraints = {
        audio: true,
        video: type === 'video'
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (type === 'video' && videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
      }
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, {
          type: type === 'video' ? 'video/webm' : 'audio/webm'
        });
        const url = URL.createObjectURL(blob);
        
        setMedia(prev => ({
          ...prev,
          [type]: {
            file: new File([blob], `${type}-${Date.now()}.webm`, {
              type: blob.type
            }),
            url,
            duration: recordingTime
          }
        }));
        
        // Clean up
        stream.getTracks().forEach(track => track.stop());
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = null;
        }
      };
      
      setIsRecording(true);
      setRecordingType(type);
      setRecordingTime(0);
      
      // Start timer
      intervalRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 60) { // 1 minute limit
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
      
      mediaRecorder.start();
    } catch (err) {
      error('Failed to access camera/microphone');
      console.error('Recording error:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setRecordingType(null);
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  };

  const removeMedia = (type) => {
    setMedia(prev => ({ ...prev, [type]: null }));
  };

  const getCurrentLocation = () => {
    setLocationLoading(true);
    
    if (!navigator.geolocation) {
      error('Geolocation is not supported by this browser');
      setLocationLoading(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          // Reverse geocoding to get address
          const response = await fetch(
            `https://api.opencagedata.com/geocode/v1/json?q=${latitude}+${longitude}&key=YOUR_API_KEY`
          );
          const data = await response.json();
          
          const address = data.results?.[0]?.formatted || `${latitude}, ${longitude}`;
          
          setFormData(prev => ({
            ...prev,
            location: {
              coordinates: [longitude, latitude],
              address,
              type: 'Point'
            }
          }));
          
          success('Location added successfully!');
        } catch (err) {
          // Fallback to coordinates only
          setFormData(prev => ({
            ...prev,
            location: {
              coordinates: [longitude, latitude],
              address: `${latitude}, ${longitude}`,
              type: 'Point'
            }
          }));
          success('Location coordinates added!');
        }
        
        setLocationLoading(false);
      },
      (err) => {
        error('Failed to get location');
        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000
      }
    );
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      error('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    
    try {
      const submitData = new FormData();
      
      // Add text data
      Object.keys(formData).forEach(key => {
        if (key === 'location' && formData[key]) {
          submitData.append(key, JSON.stringify(formData[key]));
        } else if (key === 'tags') {
          submitData.append(key, JSON.stringify(formData[key]));
        } else {
          submitData.append(key, formData[key]);
        }
      });
      
      // Add media files
      media.images.forEach((img, index) => {
        submitData.append(`images`, img.file);
      });
      
      if (media.audio) {
        submitData.append('audio', media.audio.file);
      }
      
      if (media.video) {
        submitData.append('video', media.video.file);
      }
      
      const response = await complaintsAPI.create(submitData);
      
      if (response.data.success) {
        success('Complaint submitted successfully!');
        router.push('/dashboard');
      } else {
        error(response.data.message || 'Failed to submit complaint');
      }
    } catch (err) {
      error('Failed to submit complaint');
      console.error('Submit error:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.back()}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XIcon className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">Post New Complaint</h1>
            </div>
            <div className="text-sm text-gray-500">
              Help improve your community
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="space-y-8"
        >
          {/* Basic Information */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <FileTextIcon className="w-5 h-5 mr-2" />
              Basic Information
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="Brief description of the issue"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Provide detailed information about the issue..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select a category</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <div className="flex space-x-3">
                    {priorities.map(priority => (
                      <button
                        key={priority.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${
                          formData.priority === priority.value
                            ? `border-${priority.color}-500 bg-${priority.color}-50 text-${priority.color}-700`
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {priority.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Media Upload */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <CameraIcon className="w-5 h-5 mr-2" />
              Media Attachments
            </h2>
            
            {/* Image Upload */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-700">Photos</h3>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center text-sm"
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Add Photos
                </button>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              
              {media.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {media.images.map((img) => (
                    <div key={img.id} className="relative group">
                      <img
                        src={img.preview}
                        alt="Preview"
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Audio/Video Recording */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Audio Recording */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-4">Audio Recording</h3>
                {!media.audio ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                    {isRecording && recordingType === 'audio' ? (
                      <div className="space-y-4">
                        <div className="animate-pulse">
                          <MicIcon className="w-8 h-8 text-red-500 mx-auto" />
                        </div>
                        <div className="text-sm text-gray-600">
                          Recording: {formatTime(recordingTime)}
                        </div>
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                        >
                          Stop Recording
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startRecording('audio')}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center mx-auto"
                      >
                        <MicIcon className="w-4 h-4 mr-2" />
                        Record Audio
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="border border-gray-300 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Audio Recording</span>
                      <button
                        type="button"
                        onClick={() => removeMedia('audio')}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <audio controls className="w-full">
                      <source src={media.audio.url} type="audio/webm" />
                    </audio>
                    <div className="text-xs text-gray-500 mt-1">
                      Duration: {formatTime(media.audio.duration)}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Video Recording */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-4">Video Recording</h3>
                {!media.video ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                    {isRecording && recordingType === 'video' ? (
                      <div className="space-y-4">
                        <video
                          ref={videoPreviewRef}
                          autoPlay
                          muted
                          className="w-full h-32 bg-black rounded-lg"
                        />
                        <div className="text-sm text-gray-600">
                          Recording: {formatTime(recordingTime)}
                        </div>
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                        >
                          Stop Recording
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startRecording('video')}
                        className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center mx-auto"
                      >
                        <VideoIcon className="w-4 h-4 mr-2" />
                        Record Video
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="border border-gray-300 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Video Recording</span>
                      <button
                        type="button"
                        onClick={() => removeMedia('video')}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <video controls className="w-full h-32 rounded-lg">
                      <source src={media.video.url} type="video/webm" />
                    </video>
                    <div className="text-xs text-gray-500 mt-1">
                      Duration: {formatTime(media.video.duration)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Location & Tags */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
              <MapPinIcon className="w-5 h-5 mr-2" />
              Location & Tags
            </h2>
            
            <div className="space-y-6">
              {/* Location */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-700">Location</h3>
                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center text-sm disabled:opacity-50"
                  >
                    {locationLoading ? (
                      <LoaderIcon className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <MapPinIcon className="w-4 h-4 mr-2" />
                    )}
                    Get Current Location
                  </button>
                </div>
                
                {formData.location && (
                  <div className="border border-gray-300 rounded-xl p-4 bg-green-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-green-800">
                          Location Added
                        </div>
                        <div className="text-xs text-green-600">
                          {formData.location.address}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, location: null }))}
                        className="text-red-500 hover:text-red-700"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Tags */}
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-4">Tags</h3>
                <div className="flex space-x-2 mb-4">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    placeholder="Add a tag..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
                
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        <TagIcon className="w-3 h-3 mr-1" />
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-2 text-blue-600 hover:text-blue-800"
                        >
                          <XIcon className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex justify-end space-x-4"
          >
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all flex items-center disabled:opacity-50"
            >
              {loading ? (
                <LoaderIcon className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <SendIcon className="w-5 h-5 mr-2" />
              )}
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </motion.div>
        </motion.form>
      </div>
    </div>
  );
}
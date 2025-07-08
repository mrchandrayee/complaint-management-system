import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  ImageIcon, 
  VideoIcon, 
  MicIcon, 
  MapPinIcon, 
  XIcon, 
  SendIcon,
  PlusIcon,
  PlayIcon,
  PauseIcon
} from 'lucide-react';

const ComplaintPostingInterface = ({ onSubmit, onBack }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium',
    location: null,
    attachments: []
  });
  
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const recordingInterval = useRef(null);

  const categories = [
    'Infrastructure',
    'Public Services',
    'Transportation',
    'Environment',
    'Safety',
    'Healthcare',
    'Education',
    'Other'
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'bg-green-100 text-green-800' },
    { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'high', label: 'High', color: 'bg-red-100 text-red-800' },
    { value: 'urgent', label: 'Urgent', color: 'bg-red-200 text-red-900' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileSelect = (event, type) => {
    const files = Array.from(event.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const attachment = {
          id: Date.now() + Math.random(),
          type,
          file,
          url: e.target.result,
          name: file.name,
          size: file.size
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...prev.attachments, attachment]
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (id) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter(att => att.id !== id)
    }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          setSelectedLocation(location);
          setFormData(prev => ({ ...prev, location }));
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location. Please try again.');
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks = [];

      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const attachment = {
          id: Date.now(),
          type: 'audio',
          file: blob,
          url,
          name: `recording-${Date.now()}.wav`,
          size: blob.size,
          duration: recordingTime
        };
        setFormData(prev => ({
          ...prev,
          attachments: [...prev.attachments, attachment]
        }));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      recordingInterval.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      // Auto-stop after 1 minute
      setTimeout(() => {
        if (mediaRecorder.state === 'recording') {
          stopRecording(mediaRecorder);
        }
      }, 60000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = (mediaRecorder) => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    }
    setIsRecording(false);
    clearInterval(recordingInterval.current);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit?.(formData);
    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Failed to submit complaint. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-sm p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              Post a Problem
            </h1>
            <button
              onClick={onBack}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
          <p className="text-gray-600">
            Describe your issue clearly to get the best help from our community
          </p>
        </motion.div>

        {/* Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Title */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Problem Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              placeholder="Brief, clear title describing your problem"
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              required
            />
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Provide detailed information about the problem..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none"
              required
            />
          </div>

          {/* Category and Priority */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => handleInputChange('category', e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <div className="grid grid-cols-2 gap-2">
                {priorities.map(priority => (
                  <button
                    key={priority.value}
                    type="button"
                    onClick={() => handleInputChange('priority', priority.value)}
                    className={`
                      px-3 py-2 rounded-lg text-sm font-medium transition-all
                      ${formData.priority === priority.value 
                        ? `${priority.color} ring-2 ring-primary-500` 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }
                    `}
                  >
                    {priority.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Media Attachments */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <label className="block text-sm font-medium text-gray-700 mb-4">
              Add Media (Optional)
            </label>
            
            {/* Attachment Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-all"
              >
                <ImageIcon className="w-6 h-6 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">Photo</span>
              </button>

              <button
                type="button"
                onClick={() => videoInputRef.current?.click()}
                className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-all"
              >
                <VideoIcon className="w-6 h-6 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">Video</span>
              </button>

              <button
                type="button"
                onClick={isRecording ? () => stopRecording() : startRecording}
                className={`
                  flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl transition-all
                  ${isRecording 
                    ? 'border-red-400 bg-red-50 text-red-600' 
                    : 'border-gray-300 hover:border-primary-400 hover:bg-primary-50'
                  }
                `}
              >
                {isRecording ? (
                  <>
                    <PauseIcon className="w-6 h-6 mb-2" />
                    <span className="text-sm">{formatTime(recordingTime)}</span>
                  </>
                ) : (
                  <>
                    <MicIcon className="w-6 h-6 text-gray-400 mb-2" />
                    <span className="text-sm text-gray-600">Audio</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={getCurrentLocation}
                className={`
                  flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl transition-all
                  ${selectedLocation 
                    ? 'border-green-400 bg-green-50 text-green-600' 
                    : 'border-gray-300 hover:border-primary-400 hover:bg-primary-50'
                  }
                `}
              >
                <MapPinIcon className="w-6 h-6 mb-2" />
                <span className="text-sm">
                  {selectedLocation ? 'Located' : 'Location'}
                </span>
              </button>
            </div>

            {/* Hidden File Inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFileSelect(e, 'image')}
              className="hidden"
            />
            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              onChange={(e) => handleFileSelect(e, 'video')}
              className="hidden"
            />

            {/* Attachments Preview */}
            {formData.attachments.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-700">Attachments:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {formData.attachments.map(attachment => (
                    <div
                      key={attachment.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        {attachment.type === 'image' && (
                          <img
                            src={attachment.url}
                            alt="Preview"
                            className="w-12 h-12 object-cover rounded"
                          />
                        )}
                        {attachment.type === 'video' && (
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                            <PlayIcon className="w-4 h-4 text-gray-500" />
                          </div>
                        )}
                        {attachment.type === 'audio' && (
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                            <MicIcon className="w-4 h-4 text-gray-500" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-900 truncate max-w-32">
                            {attachment.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(attachment.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(attachment.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
              w-full bg-gradient-to-r from-primary-500 to-primary-600 text-white 
              px-6 py-4 rounded-2xl font-semibold text-lg shadow-lg
              hover:from-primary-600 hover:to-primary-700 
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-all duration-200 flex items-center justify-center space-x-2
            `}
          >
            {isSubmitting ? (
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Submitting...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <SendIcon className="w-5 h-5" />
                <span>Submit Problem</span>
              </div>
            )}
          </motion.button>
        </motion.form>
      </div>
    </div>
  );
};

export default ComplaintPostingInterface;

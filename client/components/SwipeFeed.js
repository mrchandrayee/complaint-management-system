import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdoptUpdateFlow from './AdoptUpdateFlow';

/**
 * SwipeFeed - Tinder/Reels style feed for complaints
 * @param {Array} complaints - Array of complaint objects
 * @param {Function} onAdopt - Called when user adopts a complaint
 */

export default function SwipeFeed({ complaints = [], onAdopt }) {
  const [index, setIndex] = useState(0);
  const [showAdoptUpdate, setShowAdoptUpdate] = useState(false);

  const handleSwipe = (direction) => {
    if (direction === 'right') {
      setShowAdoptUpdate(true);
      if (onAdopt) onAdopt(complaints[index]);
      return;
    }
    setIndex((prev) => Math.min(prev + 1, complaints.length - 1));
    setShowAdoptUpdate(false);
  };

  const handleUpdateSubmit = async (data) => {
    // You can send update/proof to backend here
    setShowAdoptUpdate(false);
    setIndex((prev) => Math.min(prev + 1, complaints.length - 1));
  };

  if (!complaints.length) {
    return <div className="text-center text-gray-500">No complaints to show.</div>;
  }

  return (
    <div className="relative w-full max-w-md mx-auto h-[500px] flex items-center justify-center">
      <AnimatePresence>
        {complaints[index] && !showAdoptUpdate && (
          <motion.div
            key={complaints[index].id}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute w-full h-full bg-white rounded-xl shadow-lg p-6 flex flex-col justify-between"
          >
            <div>
              <h2 className="text-xl font-bold mb-2">{complaints[index].title}</h2>
              <p className="mb-2 text-gray-700">{complaints[index].description}</p>
              {complaints[index].attachments?.length > 0 && (
                <div className="mb-2">
                  {/* Show first image/video if available */}
                  {complaints[index].attachments[0].type === 'image' && (
                    <img src={complaints[index].attachments[0].url} alt="attachment" className="rounded w-full max-h-48 object-cover" />
                  )}
                  {complaints[index].attachments[0].type === 'video' && (
                    <video src={complaints[index].attachments[0].url} controls className="rounded w-full max-h-48 object-cover" />
                  )}
                </div>
              )}
              <div className="text-xs text-gray-400 mb-2">Category: {complaints[index].category}</div>
            </div>
            <div className="flex justify-between mt-4">
              <button
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
                onClick={() => handleSwipe('left')}
              >
                Skip
              </button>
              <button
                className="bg-blue-500 text-white px-4 py-2 rounded-lg"
                onClick={() => handleSwipe('right')}
              >
                Adopt
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {complaints[index] && showAdoptUpdate && (
        <div className="absolute w-full h-full bg-white rounded-xl shadow-lg p-6 flex flex-col justify-between">
          <AdoptUpdateFlow complaint={complaints[index]} onUpdate={handleUpdateSubmit} />
        </div>
      )}
    </div>
  );
}

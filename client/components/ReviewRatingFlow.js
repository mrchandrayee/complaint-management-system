import { useState } from 'react';
import { Button, Modal, Box, Typography, IconButton, Avatar } from '@mui/material';
import { CheckCircle, Close } from '@mui/icons-material';
import { Rating } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * ReviewRatingFlow - For posters to review and rate solvers
 * @param {Function} onSubmit - Called with {rating, reviewText}
 * @param {boolean} open - Modal open state
 * @param {Function} onClose - Modal close handler
 * @param {Object} solver - Optional solver info (avatar, name)
 */
export default function ReviewRatingFlow({ onSubmit, open = true, onClose, solver }) {
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(false);
    await onSubmit?.({ rating, reviewText });
    setSubmitting(false);
    setSuccess(true);
    setRating(0);
    setReviewText('');
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="review-rating-modal" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="backdrop-blur-lg bg-white/60 border border-white/30 shadow-2xl rounded-2xl p-6 w-full max-w-md relative"
        style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)' }}
      >
        <IconButton onClick={onClose} sx={{ position: 'absolute', top: 12, right: 12 }}>
          <Close />
        </IconButton>
        <Typography variant="h6" className="font-bold mb-2 text-gray-900">Review & Rating</Typography>
        {solver && (
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Avatar src={solver.avatar} alt={solver.name} sx={{ mr: 2 }} />
            <Typography variant="subtitle1" className="font-semibold text-gray-800">{solver.name}</Typography>
          </Box>
        )}
        <form onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Rating
              name="rating"
              value={rating}
              onChange={(_, value) => setRating(value)}
              size="large"
              precision={1}
              sx={{ fontSize: 36 }}
              className="transition-transform"
            />
          </Box>
          <textarea
            className="w-full border rounded-lg mb-4 p-3 bg-white/80 focus:ring-2 focus:ring-blue-400 transition"
            rows={2}
            placeholder="Write a review..."
            value={reviewText}
            onChange={e => setReviewText(e.target.value)}
            required
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submitting || rating === 0}
              fullWidth
              sx={{ borderRadius: 2, fontWeight: 600 }}
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </Button>
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="flex items-center text-green-600 ml-2"
                >
                  <CheckCircle fontSize="large" />
                </motion.div>
              )}
            </AnimatePresence>
          </Box>
        </form>
      </motion.div>
    </Modal>
  );
}

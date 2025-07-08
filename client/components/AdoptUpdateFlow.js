import { useState } from 'react';
import { Button, CircularProgress, Modal, Box, Typography, IconButton } from '@mui/material';
import { CloudUpload, CheckCircle, Close } from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
/**
 * AdoptUpdateFlow - For solvers to adopt a complaint and post updates/proofs
 * @param {Object} complaint - The complaint object
 * @param {Function} onUpdate - Called when update/proof is submitted
 */
export default function AdoptUpdateFlow({ complaint, onUpdate, open = true, onClose }) {
  const [updateText, setUpdateText] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setProofFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    setProofFile(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(false);
    await onUpdate?.({ updateText, proofFile });
    setSubmitting(false);
    setSuccess(true);
    setUpdateText('');
    setProofFile(null);
    setPreviewUrl(null);
    setTimeout(() => setSuccess(false), 2000);
  };

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="adopt-update-modal" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
        <Typography variant="h6" className="font-bold mb-2 text-gray-900">Post Update / Proof</Typography>
        <form onSubmit={handleSubmit}>
          <textarea
            className="w-full border rounded-lg mb-4 p-3 bg-white/80 focus:ring-2 focus:ring-blue-400 transition"
            rows={3}
            placeholder="Describe your update or solution..."
            value={updateText}
            onChange={e => setUpdateText(e.target.value)}
            required
          />
          <div
            className="flex flex-col items-center justify-center border-2 border-dashed border-blue-300 rounded-lg p-4 mb-4 bg-white/70 hover:bg-blue-50 transition cursor-pointer"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => document.getElementById('proof-file-input').click()}
            style={{ minHeight: 100 }}
          >
            <CloudUpload className="text-blue-400 mb-2" fontSize="large" />
            <span className="text-gray-600">Drag & drop file here, or click to select</span>
            <input
              id="proof-file-input"
              type="file"
              accept="image/*,video/*,application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
            {previewUrl && (
              <div className="mt-3 w-full flex flex-col items-center">
                {proofFile?.type?.startsWith('image') ? (
                  <img src={previewUrl} alt="Preview" className="max-h-32 rounded shadow" />
                ) : proofFile?.type?.startsWith('video') ? (
                  <video src={previewUrl} controls className="max-h-32 rounded shadow" />
                ) : (
                  <span className="text-sm text-gray-500">{proofFile?.name}</span>
                )}
              </div>
            )}
          </div>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={submitting}
              fullWidth
              sx={{ borderRadius: 2, fontWeight: 600 }}
            >
              {submitting ? <CircularProgress size={24} color="inherit" /> : 'Submit Update'}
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

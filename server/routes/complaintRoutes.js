const express = require('express');
const router = express.Router();

// Get all complaints
router.get('/', async (req, res) => {
  try {
    // TODO: Replace with actual database query
    const complaints = [
      {
        id: 1,
        title: 'Broken Street Light',
        description: 'Street light on Main St has been broken for 2 weeks',
        status: 'pending',
        category: 'Infrastructure',
        createdAt: '2025-01-01',
      },
      {
        id: 2,
        title: 'Water Leak',
        description: 'Water pipe leaking near the park',
        status: 'in_progress',
        category: 'Utilities',
        createdAt: '2025-01-02',
      },
    ];

    res.json({ 
      success: true, 
      data: complaints 
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to fetch complaints' 
    });
  }
});

module.exports = router;

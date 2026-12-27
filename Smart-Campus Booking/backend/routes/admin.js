const express = require('express');
const { auth, roleAuth } = require('../middleware/auth');
const { createResource, getResources, deleteResource, updateResource, getAnalytics } = require('../controllers/adminController');
const router = express.Router();

// Allow any authenticated user to view resources (halls/rooms/labs)
router.get('/resources', auth, getResources);

// Admin-only routes for managing resources
router.use(auth, roleAuth(['admin']));

router.post('/resources', createResource);
router.delete('/resources/:id', deleteResource);
router.put('/resources/:id', updateResource);
router.get('/analytics', getAnalytics);

module.exports = router;

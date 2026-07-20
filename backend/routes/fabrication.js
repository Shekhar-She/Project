const express = require('express');
const router = express.Router();
const {
  getFabrications,
  getFabricationById,
  createFabrication,
  updateFabrication,
  deleteFabrication,
} = require('../controllers/fabricationController');
const { protect } = require('../middleware/auth');

// All fabrication routes require authentication
router.use(protect);

router.get('/', getFabrications);
router.get('/:id', getFabricationById);
router.post('/', createFabrication);
router.put('/:id', updateFabrication);
router.delete('/:id', deleteFabrication);

module.exports = router;

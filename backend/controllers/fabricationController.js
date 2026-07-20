const Fabrication = require('../models/Fabrication');

/**
 * @route   GET /api/fabrication
 * @desc    Get fabrications (Admin: all, User: own)
 */
const getFabrications = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    const baseQuery =
      req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const searchQuery = search
      ? {
          $and: [
            baseQuery,
            {
              $or: [
                { standard: { $regex: search, $options: 'i' } },
                { partModelling: { $regex: search, $options: 'i' } },
                { shapeAndGrade: { $regex: search, $options: 'i' } },
                { numbering: { $regex: search, $options: 'i' } },
                { remarks: { $regex: search, $options: 'i' } },
              ],
            },
          ],
        }
      : baseQuery;

    const [fabrications, total] = await Promise.all([
      Fabrication.find(searchQuery)
        .populate('createdBy', 'fullName username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Fabrication.countDocuments(searchQuery),
    ]);

    res.json({
      fabrications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get fabrications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   GET /api/fabrication/:id
 * @desc    Get single fabrication
 */
const getFabricationById = async (req, res) => {
  try {
    const fabrication = await Fabrication.findById(req.params.id).populate(
      'createdBy',
      'fullName username email'
    );

    if (!fabrication) {
      return res.status(404).json({ message: 'Fabrication record not found' });
    }

    if (
      req.user.role !== 'admin' &&
      fabrication.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ fabrication });
  } catch (error) {
    console.error('Get fabrication error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   POST /api/fabrication
 * @desc    Create a new fabrication record
 */
const createFabrication = async (req, res) => {
  try {
    const {
      standard,
      partModelling,
      shapeAndGrade,
      numbering,
      phasing,
      fileRequirement,
      remarks,
    } = req.body;

    if (!standard) {
      return res.status(400).json({ message: 'Standard is required' });
    }

    const fabrication = await Fabrication.create({
      standard,
      partModelling: partModelling || '',
      shapeAndGrade: shapeAndGrade || '',
      numbering: numbering || '',
      phasing: phasing || '',
      fileRequirement: fileRequirement || '',
      remarks: remarks || '',
      createdBy: req.user._id,
    });

    const populated = await Fabrication.findById(fabrication._id).populate(
      'createdBy',
      'fullName username email'
    );

    res.status(201).json({
      message: 'Fabrication record created successfully',
      fabrication: populated,
    });
  } catch (error) {
    console.error('Create fabrication error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   PUT /api/fabrication/:id
 * @desc    Update a fabrication record
 */
const updateFabrication = async (req, res) => {
  try {
    const fabrication = await Fabrication.findById(req.params.id);

    if (!fabrication) {
      return res.status(404).json({ message: 'Fabrication record not found' });
    }

    if (
      req.user.role !== 'admin' &&
      fabrication.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const fields = [
      'standard',
      'partModelling',
      'shapeAndGrade',
      'numbering',
      'phasing',
      'fileRequirement',
      'remarks',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        fabrication[field] = req.body[field];
      }
    });

    await fabrication.save();

    const populated = await Fabrication.findById(fabrication._id).populate(
      'createdBy',
      'fullName username email'
    );

    res.json({
      message: 'Fabrication record updated successfully',
      fabrication: populated,
    });
  } catch (error) {
    console.error('Update fabrication error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   DELETE /api/fabrication/:id
 * @desc    Delete a fabrication record
 */
const deleteFabrication = async (req, res) => {
  try {
    const fabrication = await Fabrication.findById(req.params.id);

    if (!fabrication) {
      return res.status(404).json({ message: 'Fabrication record not found' });
    }

    if (
      req.user.role !== 'admin' &&
      fabrication.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Fabrication.findByIdAndDelete(req.params.id);

    res.json({ message: 'Fabrication record deleted successfully' });
  } catch (error) {
    console.error('Delete fabrication error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getFabrications,
  getFabricationById,
  createFabrication,
  updateFabrication,
  deleteFabrication,
};

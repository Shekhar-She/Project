const Job = require('../models/Job');

/**
 * @route   GET /api/jobs
 * @desc    Get jobs (Admin: all, User: own)
 */
const getJobs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    // Admin sees all, user sees only their own
    const baseQuery =
      req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const searchQuery = search
      ? {
          $and: [
            baseQuery,
            {
              $or: [
                { fabricator: { $regex: search, $options: 'i' } },
                { jobName: { $regex: search, $options: 'i' } },
                { fabricatorJobNo: { $regex: search, $options: 'i' } },
                { pm: { $regex: search, $options: 'i' } },
                { address: { $regex: search, $options: 'i' } },
              ],
            },
          ],
        }
      : baseQuery;

    const [jobs, total] = await Promise.all([
      Job.find(searchQuery)
        .populate('createdBy', 'fullName username email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Job.countDocuments(searchQuery),
    ]);

    res.json({
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   GET /api/jobs/:id
 * @desc    Get single job
 */
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'createdBy',
      'fullName username email'
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Users can only view their own jobs
    if (
      req.user.role !== 'admin' &&
      job.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   POST /api/jobs
 * @desc    Create a new job
 */
const createJob = async (req, res) => {
  try {
    const {
      fabricator,
      jobName,
      dateOfApproval,
      fabricatorJobNo,
      address,
      dateOfBfc,
      pm,
      pmExecute,
      fabricationDate,
    } = req.body;

    if (!fabricator || !jobName) {
      return res
        .status(400)
        .json({ message: 'Fabricator and Job Name are required' });
    }

    const job = await Job.create({
      fabricator,
      jobName,
      dateOfApproval: dateOfApproval || null,
      fabricatorJobNo: fabricatorJobNo || '',
      address: address || '',
      dateOfBfc: dateOfBfc || null,
      pm: pm || '',
      pmExecute: pmExecute || '',
      fabricationDate: fabricationDate || null,
      createdBy: req.user._id,
    });

    const populated = await Job.findById(job._id).populate(
      'createdBy',
      'fullName username email'
    );

    res.status(201).json({
      message: 'Job created successfully',
      job: populated,
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   PUT /api/jobs/:id
 * @desc    Update a job
 */
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Users can only edit their own jobs
    if (
      req.user.role !== 'admin' &&
      job.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const fields = [
      'fabricator',
      'jobName',
      'dateOfApproval',
      'fabricatorJobNo',
      'address',
      'dateOfBfc',
      'pm',
      'pmExecute',
      'fabricationDate',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field] === '' ? (field.includes('Date') || field.includes('date') ? null : '') : req.body[field];
      }
    });

    await job.save();

    const populated = await Job.findById(job._id).populate(
      'createdBy',
      'fullName username email'
    );

    res.json({
      message: 'Job updated successfully',
      job: populated,
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/**
 * @route   DELETE /api/jobs/:id
 * @desc    Delete a job
 */
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Users can only delete their own jobs
    if (
      req.user.role !== 'admin' &&
      job.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
};

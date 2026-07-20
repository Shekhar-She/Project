const mongoose = require('mongoose');

/**
 * Job Inquiry Schema
 */
const jobSchema = new mongoose.Schema(
  {
    fabricator: {
      type: String,
      required: [true, 'Fabricator is required'],
      trim: true,
    },
    jobName: {
      type: String,
      required: [true, 'Job name is required'],
      trim: true,
    },
    dateOfApproval: {
      type: Date,
      default: null,
    },
    fabricatorJobNo: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    dateOfBfc: {
      type: Date,
      default: null,
    },
    pm: {
      type: String,
      trim: true,
      default: '',
    },
    pmExecute: {
      type: String,
      trim: true,
      default: '',
    },
    fabricationDate: {
      type: Date,
      default: null,
    },
    // Owner of this job record
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', jobSchema);

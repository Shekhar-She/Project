const mongoose = require('mongoose');

/**
 * Fabrication Inquiry Schema
 */
const fabricationSchema = new mongoose.Schema(
  {
    standard: {
      type: String,
      required: [true, 'Standard is required'],
      trim: true,
    },
    partModelling: {
      type: String,
      trim: true,
      default: '',
    },
    shapeAndGrade: {
      type: String,
      trim: true,
      default: '',
    },
    numbering: {
      type: String,
      trim: true,
      default: '',
    },
    phasing: {
      type: String,
      trim: true,
      default: '',
    },
    fileRequirement: {
      type: String,
      trim: true,
      default: '',
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    // Owner of this fabrication record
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

module.exports = mongoose.model('Fabrication', fabricationSchema);

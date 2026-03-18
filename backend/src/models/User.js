const mongoose = require('mongoose');

const userLocationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    coordinates: {
      type: [Number], // [lng, lat]
      default: undefined,
      validate: {
        validator: (arr) =>
          !arr || (Array.isArray(arr) && arr.length === 2 && arr.every((n) => Number.isFinite(n))),
        message: 'coordinates must be [lng, lat]',
      },
    },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true, index: true },
    passwordHash: { type: String, required: true, select: false },

    city: { type: String, trim: true, maxlength: 120 },
    pincode: { type: String, trim: true, maxlength: 20 },
    location: { type: userLocationSchema, default: undefined },

    profileImage: { type: String, trim: true },

    refreshTokenHash: { type: String, select: false },

    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book', index: true }],
  },
  { timestamps: true },
);

userSchema.index({ location: '2dsphere' });

const User = mongoose.model('User', userSchema);

module.exports = { User };


const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160, index: true },
    author: { type: String, required: true, trim: true, maxlength: 160, index: true },
    genre: { type: String, trim: true, maxlength: 80, index: true },
    condition: { type: String, enum: ['New', 'Used'], required: true, index: true },
    description: { type: String, trim: true, maxlength: 2000 },
    imageUrl: { type: String, trim: true },

    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    ownerLocation: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true,
      },
      coordinates: { type: [Number], default: undefined }, // [lng, lat]
    },

    isAvailable: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

bookSchema.index({ ownerLocation: '2dsphere' });
bookSchema.index({ title: 'text', author: 'text', genre: 'text' });

const Book = mongoose.model('Book', bookSchema);

module.exports = { Book };


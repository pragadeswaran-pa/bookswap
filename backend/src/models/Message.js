const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    trade: { type: mongoose.Schema.Types.ObjectId, ref: 'Trade', required: true, index: true },
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    readAt: { type: Date },
  },
  { timestamps: true },
);

messageSchema.index({ trade: 1, createdAt: -1 });

const Message = mongoose.model('Message', messageSchema);

module.exports = { Message };


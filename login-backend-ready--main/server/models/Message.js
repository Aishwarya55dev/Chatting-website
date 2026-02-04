const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema(
  {
    sender: String,
    receiver: String,
    message: String,
    isGroup: Boolean,
    read: { type: Boolean, default: false } // ✅ add this
  },
  { timestamps: true }
);

const MessageModel = mongoose.model("messages", MessageSchema);
module.exports = MessageModel;

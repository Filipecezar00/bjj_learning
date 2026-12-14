import mongoose from "mongoose";

const VideoSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true },
  category: { type: String, required: true },
  level:{type:String},
  summary:{type:String},
  applyTips:{type:String},
  description: { type: String },
},
{timestamps:true}
);

export default mongoose.model("Video", VideoSchema);

import mongoose from "mongoose";

const LlmLogSchema = new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",index:true},
    model:String,
    latencyMs:Number,
    promptTokens:Number,
    completionTokens:Number,
    totalTokens:Number,
    messageChars:Number,
    responseChars:Number,
    hasVideo:{type:Boolean,default:false},
    success:{type:Boolean,default:true},
    errorMessage:String,
},
{timestamps:true},
)

export default mongoose.model("LlmLog",LlmLogSchema);
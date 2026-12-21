import mongoose from "mongoose";

const VideoChunckSchema = new mongoose.Schema(
    {
        videoId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Video",
            required:true,
            index:true,
        },
        chunckIndex:{
            type:Number,
            required:true,
        },
        text:{
            type:String,
            required:true,
        },
        startTime:{
            type:Number,
            default:null,
        },
        endTime:{
            type:Number,
            default:null,
        },
        embedding:{
            type:[Number],
            required:true,
        },
        source:{
            type:String,
            default:"youtube_transcript"
        },
    },
    {timestaps:true}
);
VideoChunckSchema.index({videoId:1,chunckIndex:1},{unique:true});
export default mongoose.model("VideoChunk",VideoChunckSchema);
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit"; 
import authRoutes from "./routes/auth.routes.js"
import chatRoutes from "./routes/chat.routes.js";
import videoRoutes from "./routes/video.routes.js"
import userRoutes from "./routes/user.routes.js"
import {errorMiddleware} from "./middlewares/error.middleware.js";

const app = express();

app.set("trust proxy",1);
app.use(helmet({crossOriginResourcePolicy:{policy:"cross-origin"}}));
app.use(cors({origin:"https://bjj-learning.vercel.app",credentials:true}));
app.use(express.json());

const limiter = rateLimit(
    {
        windowMs: 15 * 60 * 1000,
        max:50,
        message:"Você já fez muitas requisições, por favor tente em outro momento"
    }
);

app.use(limiter);


app.use("/api/users",userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/auth",authRoutes);
app.use("/api/videos",videoRoutes)

app.use(errorMiddleware);

export default app;

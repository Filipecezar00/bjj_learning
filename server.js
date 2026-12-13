import dotenv from "dotenv";
dotenv.config();
import "express-async-errors";
import app from "./src/app.js";
import mongoose from "mongoose";

const PORT = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGO_URL)
  .then(() =>{
    console.log("DataBase connected")
    app.listen(PORT,"0.0.0.0",()=>{
      console.log(`Servidor rodando na porta ${PORT}`);
    })
  })
  .catch((err) => console.log(err));

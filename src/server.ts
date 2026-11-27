import express, { json, type Application, type Request, type Response } from 'express';
import config from './config/env';
import connectDB, { pool } from './config/db';



const app: Application = express();

app.use(express.json());
app.use(express.text())
app.use(express.urlencoded({ extended: true }));


connectDB();

app.listen(config.port, ()=>{
    console.log("Server is running on Port: ", config.port);
});
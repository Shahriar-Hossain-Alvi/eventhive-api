import express, { type Application, type Request, type Response } from 'express';
import config from './config/env';


const app: Application = express();

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Hello World!',
    });
});


app.listen(config.port, ()=>{
    console.log("Server is running on Port: ", config.port);
});
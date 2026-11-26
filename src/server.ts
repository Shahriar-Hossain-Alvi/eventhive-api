import express, { type Application, type Request, type Response } from 'express';
import 'dotenv/config';

const app: Application = express();
const port = process.env.PORT || 3000;
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Hello World!',
    });
});

app.listen(port, ()=>{
    console.log("Server is running on Port: ", 3000);
});
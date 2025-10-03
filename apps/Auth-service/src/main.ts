import express from 'express';
import Cors from 'cors';
import { errorMiddleware } from '../../../packages/error-handler/error-middleware';
import cookieParser from 'cookie-parser';
import router from './routes/auth.router';
import SwaggerUI from 'swagger-ui-express'
const SwaggerDoc = require('./swagger-output.json');

const app = express();

app.use(
  Cors({
    origin: ['http://localhost:3000'],
    allowedHeaders: ["Authorization", "Content-Type"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
    res.send({ 'message': 'Hello API'});
});

//Swagger Auto Generate readme file
app.use('/api/docs', SwaggerUI.serve, SwaggerUI.setup(SwaggerDoc));
app.get("/docs-json", (req,res)=>{
  res.json(SwaggerDoc);
})

//Routes
app.use("/api/v1", router);

app.use(errorMiddleware);

const port = process.env.PORT || 6001;
const server = app.listen(port, ()=>{
    console.log(`Auth Service is running at http://localhost:${port}/api`);
    console.log(`Swagger Docs is Available at http://localhost:${port}/docs`)
});


server.on("error", (err)=>{
    console.log("Server:",err);
})
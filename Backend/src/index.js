const express = require('express');
const main = require('./database/mongo')
const cookieParser = require('cookie-parser')
const redisclient = require('./database/redis1')
const rateLimiter = require('./Middleware/ratelimit')
const AuthRouter = require('./Router/auth')
const dotenv = require('dotenv')
const serviceAccount = require("../ServiceAccount.json")
const admin = require('firebase-admin');
const cors = require("cors")
const newsRouter = require("./Router/news&update")
const sessionRouter = require("./Router/session")
const comparisonRouter = require("./Router/comparison")

const app = express();
app.use(express.json())
app.use(cookieParser())
dotenv.config();

app.use(cors({
  origin: ["http://localhost:5173"],
  credentials: true
}))

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});


app.use('/user', AuthRouter)
app.use('/news', newsRouter)
app.use('/session', sessionRouter)
app.use('/comparison', comparisonRouter)
app.use('/subscription', require("./Router/subscription"))

const Initializationconnection = async () => {
  try {
    await Promise.all([redisclient.connect(), main()]);
    console.log("DB connected")
    app.listen(process.env.PORTLISTENING, () => {
      console.log(" Server running on port");
    });
  }
  catch (err) {
    console.log("Error", err)
  }
}

Initializationconnection();
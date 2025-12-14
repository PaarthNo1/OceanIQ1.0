const jwt = require('jsonwebtoken');
const User = require("../models/usermodel")
const redisclient = require('../database/redis1');
const dotenv = require('dotenv').config();
const Auth = async (req, res, next) => {
  try {

    const { token } = req.cookies;
   
    if (!token) {
      throw new Error("it is invalid token")
    }
    const payload = jwt.verify(token, process.env.private_key)
    console.log(payload);

    const { _id } = payload;
    if (!(_id)) {
      throw new Error("it is not id")
    }
    const result = await User.findById(_id);

    if (!(result)) {
      throw new Error("find the error in the result")
    }

    const Isblocked = await redisclient.exists(`token:${token}`)
    if (Isblocked) {
      throw new Error("invalid token")
    }

    req.user = result
    next();
  }
  catch (err) {
    res.status(400).send("Error s" + err.message)
  }

}
module.exports = Auth
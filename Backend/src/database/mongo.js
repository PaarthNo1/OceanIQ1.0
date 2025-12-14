const mongoose = require('mongoose');
const {schema}=require('mongoose')
const dotenv=require('dotenv').config();

async function main() {
    await mongoose.connect(process.env.MONGOOSE)
}

module.exports=main;


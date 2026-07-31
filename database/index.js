const mongoose = require('mongoose')
const databaseConnnect = async ()=>{
    await mongoose.connect(process.env.DATABASE_URL);
    console.log("database connected sucessfully")
}
module.exports = databaseConnnect;
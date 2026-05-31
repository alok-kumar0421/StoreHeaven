const mongoose = require("mongoose")
const conn = async()=>{
    try{
        await mongoose.connect(`${process.env.URI}`);
        console.log("databases is connected...")
    }catch(error){
        console.log(error);
    }
};

conn();
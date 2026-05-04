const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js"); 


let URL = 'mongodb://127.0.0.1:27017/LandLust';
async function main() {
  await mongoose.connect(URL); 
}
main()
.then(res=>{
    console.log("connected sucessfully");
}).catch((err)=>{
    console.log(err);
})

const initDB = async()=>{
await Listing.deleteMany({});
initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: new mongoose.Types.ObjectId("69eb63264229bc4010896536"),
  }));
await Listing.insertMany(initData.data);
console.log("data was initialized");
}

initDB();
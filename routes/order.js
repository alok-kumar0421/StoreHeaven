const router = require("express").Router();
const User = require("../models/user");
const { authenticateToken } = require("./userAuth");
const Book = require("../models/book");
const Order = require("../models/order");
const book = require("../models/book");

//place order
router.post("/place-order",authenticateToken,async(req,res)=>{
    try{
        const { id } = req.headers;
        const { order } = req.body;
        for(const orderData of order){
            const newOrder = new Order({user:id,book:orderData._id});
            const orderDatafromDB = await newOrder.save();
        
        //saving order in user model
        await User.findByIdAndUpdate(id,{$push:{orders:orderDatafromDB._id}});
        await User.findByIdAndUpdate(id,{$pull:{cart:orderData._id}});
    }
    return res.json({
        status:"success",
        message:"Order placed successfull"
    })
    }catch(error){
        return res.status(500).json({message:"Internal server error"});
    }
})

//get order history of particular user
router.get("/get-order-history",authenticateToken,async(req,res)=>{
    try{
        const { id } = req.headers;
        const userData = await User.findById(id).populate({
            path:"orders",
            populate:{path:"book"},
        });
        const ordersData = userData.orders.reverse();
        return res.json({
            status:"success",
            data:ordersData,
        });
    }catch(error){
        return res.status(500).json({message:"An error occured"})
    }
})

// get all orders -  for admin
router.get("/get-all-order",authenticateToken,async(req,res)=>{
    try{
        const userData = await Order.find().populate({
            path:"book",
        }).populate({path:"user"}).sort({createdAt:-1})
        return res.json({
            status:"success",
            data:userData,
        });
    }catch(error){
        return res.status(500).json({message:"An error occured"})
    }
})

//update order admin
router.put("/update-status/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        await Order.findByIdAndUpdate(id, {
            status: req.body.status
        });

        return res.json({
            status: "Success",
            message: "Status Updated Successfully",
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "An error occurred"
        });
    }
});

module.exports = router;
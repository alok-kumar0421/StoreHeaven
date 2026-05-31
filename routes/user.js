const router = require("express").Router();
const User = require("../models/user");
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const { authenticateToken } = require("./userAuth");

// sign-up

router.post("/sign-up",async(req, res)=>{
    try{
    const {username, email, password, address} = req.body;

    //check some condition
    if(username.length<4){
        return res.status(400).json({message:"username should be greater than 3"})
    }

    const existUsername = await User.findOne({username:username})
    if(existUsername){
        return res.status(400).json({message:"username already exist"})
    }

    const existEmail = await User.findOne({email:email})
    if(existEmail){
        return res.status(400).json({message:"Email already exist"})
    }

    if(password.length<=6){
        return res.status(400).json({message:"password should be greater than 6"})
    }

    const hassPass = await bcrypt.hash(password,10);// password hidding by bcrypt

    const newUser = new User({
        username:username,
        email:email,
        password:hassPass,
        address:address
    });

    await newUser.save();
    return res.status(200).json({message:"SignUp Successfull"});
}
catch(error){
    res.status(500).json({message:"Internal server error"})
}
});

// sign in
router.post("/sign-in",async(req, res)=>{
    try{
    const {username, password} = req.body;

    const existingUser = await User.findOne({username:username})
    if(!existingUser){
        return res.status(400).json({message:"Invalid Credential"});
    }
    await bcrypt.compare(password,existingUser.password,(err,data)=>{
        if(data){
            const authClaims = [{name:existingUser.username},{role:existingUser.role}]
            const token = jwt.sign({authClaims},"bookStore123",{expiresIn:"30d"});
            res.status(200).json({id:existingUser.id,role:existingUser.role,token:token})
        }else{
            res.status(400).json({message:"Invalid Credential"})
        }
    });
}
catch(error){
    res.status(500).json({message:"Internal server error"})
}
});

// get-user-information
router.get("/get-user-information",authenticateToken, async(req,res)=>{
    try{
        const {id}=req.headers;
        const data = await User.findById(id).select("-password");
        return res.status(200).json(data)
    }
    catch(err){
        res.status(500).json({message:"Internal server error"})
    }
})

// update-address
router.put("/update-address",authenticateToken,async(req,res)=>{
    try{
        const { id } = req.headers;
        const { address } = req.body;
        await User.findByIdAndUpdate(id,{address:address})
        res.status(200).json({message:"Address updated successfully"});
    }
    catch(error){
        res.status(500).json({message:"Internal server error"})
    }
})

module.exports=router;
const router = require("express").Router();
const User = require("../models/user");
const { authenticateToken } = require("./userAuth")

//add book to favourite
router.put("/add-book-to-favourite",authenticateToken,async(req,res)=>{ //user already add now updating new
    try{
        const { bookid,id } = req.headers;
        const userData = await User.findById(id);
        const isBookAlreadyFavouroteCheck = userData.favourites.includes(bookid);
        if(isBookAlreadyFavouroteCheck){
            return res.status(200).json({message:"Book is already added in favourite"})
        }
        await User.findByIdAndUpdate(id,{$push:{favourites:bookid}})
        return res.status(200).json({message:"Book is added to favourite"})
    }catch(error){
        return res.status(500).json({message:"Internal server error"})
    }
});

// delete book from favourites-> yaha delete is liye use nhi huaa kyu ki book Boook ke database se nhi user se
router.put("/remove-book-from-favourite",authenticateToken,async(req,res)=>{ //user already add now updating new
    try{
        const { bookid,id } = req.headers;
        const userData = await User.findById(id);
        const isBookAlreadyFavouroteCheck = userData.favourites.includes(bookid);
        if(isBookAlreadyFavouroteCheck){
            await User.findByIdAndUpdate(id,{$pull:{favourites:bookid}})// yaha delete nhi pull only from array
        }
        return res.status(200).json({message:"Book is removed from favourite"})
    }catch(error){
        return res.status(500).json({message:"Internal server error"})
    }
});


// take all favourites from user data to show their book all
router.get("/get-favourites-books",authenticateToken,async(req,res)=>{
    try{
        const { id } = req.headers;
        const userData = await User.findById(id).populate("favourites");
        const favouriteBooks = userData.favourites;
        return res.json({
            status:"Success",
            data:favouriteBooks
        });
    }
    catch(error){
        res.status(200).json({mesage:"Internal server error"})
    }

})


module.exports = router;
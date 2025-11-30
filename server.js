const express=require('express');

const fs=require("fs");
const path=require("path");


const app=express();


app.use(express.json());
const PORT=process.env.PORT || 3000;
console.log(`Starting server.js (port ${PORT})`);

//store movie reviews in memory array

let reviews=[];
let nextId=1;
function loadReviews(){
    const dataPath=path.join(__dirname,'reviews.json');
    if(fs.existsSync(dataPath)){
        const data=fs.readFileSync(dataPath);
        reviews=JSON.parse(data);
        if(reviews.length>0){
            nextId=Math.max(...reviews.map(r=>r.id))+1;
        }
    }
}
function saveReviews(){
    const dataPath=path.join(__dirname,'reviews.json');
    fs.writeFileSync(dataPath,JSON.stringify(reviews,null,2));
}
loadReviews();
 //add a new movie reviw by movietitle,director,reviwtext,and rating and store reviws in in memory array
app.post('/api/reviews',(req,res)=>{
    const{movieTitle,director,reviewText,rating}=req.body;
    if(!movieTitle||!director||!reviewText||typeof rating!=='number'){
        return res.status(400).json({error:'All fields are required and rating must be a number.'});
    }

    const newReview = {
        id: nextId++,
        movieTitle,
        director,
        reviewText,
        rating
    };
    reviews.push(newReview);
    saveReviews();
    res.status(201).json(newReview);
});
//get all movie reviews
app.get('/api/reviews',(req,res)=>{
    res.json(reviews);
});
// Note: single listen call at bottom of file. Removed duplicate listener here.
 //get a single movie review by id
app.get('/api/reviews/:id',(req,res)=>{
    const reviewId=parseInt(req.params.id);
    const review = reviews.find(r => r.id === reviewId);
    if (!review) {
        return res.status(404).json({ error: 'Review not found' });
    }
    res.json(review);
});
//update an exisitng mvie review,keep director ,movietitle and id unchanged
app.put('/api/reviews/:id',(req,res)=>{
    const reviewId=parseInt(req.params.id);
    const review = reviews.find(r => r.id === reviewId);
    if(!review){
        return res.status(404).json({error:'Review not found'});
    }       
    const{reviewText,rating}=req.body;
    if(!reviewText||typeof rating!=='number'){
        return res.status(400).json({error:'reviewText and rating are required, rating must be a number.'});
    }
    review.reviewText=reviewText;
    review.rating=rating;
    saveReviews();
    res.json(review);
});
 //delete a movie review by id and expect an oputput reviw deleted succesfuklly with 200 status
app.delete('/api/reviews/:id',(req,res)=>{
    const reviewId=parseInt(req.params.id);
    const reviewIndex=reviews.findIndex(r=>r.id===reviewId);
    if(reviewIndex===-1){
        return res.status(404).json({error:'Review not found'});
    }
    reviews.splice(reviewIndex,1);
    saveReviews();
    res.json({message:'Review deleted successfully'});
});


app.get('/',(req,res)=>{
    res.send('Welcome to the Home Page!');
});

app.listen(PORT,()=>{
    console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports=app;
 


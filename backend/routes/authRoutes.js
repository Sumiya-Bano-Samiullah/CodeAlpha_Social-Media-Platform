const express=require('express')
const router=express.Router();
const {registerUser,loginUser}=require('../controllers/authController');
router.post('/register',registerUser);//API
//Jab frontend se POST request aayegi /api/auth/register par, 
// to yeh line seedha registerUser function ko chala degi.
router.post('/login',loginUser);//API
//Jab frontend se POST request aayegi /api/auth/login par, 
// to yeh line seedha registerUser function ko chala degi.
module.exports = router;
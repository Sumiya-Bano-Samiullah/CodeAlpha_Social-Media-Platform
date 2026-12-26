const bcrypt=require('bcryptjs'); //for password hashing
const jwt=require('jsonwebtoken'); //for tocken 
const db=require('../config/db'); //for db query

//1.User Register (sign-up)
const registerUser=async(req,res)=>{
    try
    {
        //extracting email and password from req.body
        const { name, email, password, bio } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        // Check karein ke email pehle se registered to nahi
        //[existingUser] is an array
        const [existingUser] = await db.query(
            'select * from users where user_email = ? or user_name = ?',[email , name]
        );
        //if user already exists
        if (existingUser.length > 0) {
            return res.status(400).json({ message: 'Email or Username already registered' });
        }
        // Password ko encrypt (hash) karein
        /*
        1. const salt = await bcrypt.genSalt(10);
        Salt ek random secret string hoti hai jo password ke saath milayi jati hai.
        • Faida: Farz karein 2 users ne ek hi password rakha: "123456". 
        Agar hum seedha password ko hash karein to dono ka encrypted code bilkul same banega. 
        Lekin genSalt har user ke liye ek alag random text (salt) banata hai, 
        jis se dono ka encrypted password bilkul mukhtalif dikhta hai.
        • 10 ka matlab: Yeh security level (cost factor) hai—jitna zyada number hoga utna zyada time aur security hogi.
        10 industry ka standard number hai (fast bhi hai aur secure bhi).
        2. const hashedPassword = await bcrypt.hash(password, salt); (Password ko Lock Karna)
        • Yeh line user ke asli password (maslan "123456") aur us random salt ko aapas mein mix 
        karke ek lambe aur ajeeb se code (Hash) mein badal deti hai.
        • Misaal:
	    • Asli Password: 123456
	    • Hashed Password (jo MySQL mein save hota hai): $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
        */
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // Database mein naya user insert karein
        const [result] = await db.query(
            'insert into users (user_name, user_email, user_password, user_bio) values (?, ?, ?, ?)',[name, email, hashedPassword, bio || '']
        );
        res.status(201).json({
            message: 'User registered successfully!',
            userId: result.insertId   //insertId=user_id int auto_increment primary key in users table
        });
    }
    catch(error){
        console.error('Register Error:', error);
        res.status(500).json({ message: 'Server error during registration' });
    }
};

//2. User Login
const loginUser=async(req,res)=>{
    try{
        const{email,password}=req.body;
        if(!email || !password){
            return res.status(400).json({message:'Please provide email and password'});
        }
        // User ko email se dhundein
        const [users]=await db.query('select* from users where user_email=?',[email]);
        if(users.length===0){
            return res.status(401).json({message:'Invalid email or password'});
        }
        //getting user no 1
        const user=users[0];
        //password compare
        const isMatch=await bcrypt.compare(password,user.user_password);
        if(!isMatch){
            return res.status(401).json({ message: 'Invalid email or password' });
        }
        // JWT Token generate karein
        //jwt is const variable
        const token = jwt.sign(//jwt.sign tocken banane wali machine
            { userId: user.user_id, email: user.user_email },//written on tocken
            process.env.JWT_SECRET,
            /*Yeh aapke server ka secret password hai (jo .env file mein rakha hai). 
            Server is secret key se token par ek khufiya digital mohar laga deta hai. 
            Agar koi nakli token banayega ya is mein userId badalne ki koshish karega, 
            to mohar match nahi hogi aur server usay pakar lega.*/
            { expiresIn: '7d' }   //tocken will expire in 7 days
        );
        /*tocken banane ka maksad
        Agar user order place karta ha to usse bar bar login karna pare ga order place karne ke lia 
        lakin tocken banae se aisa nahi hoga tocken automatically user id le kar verify karle ga ke 
        is user ne pehle hi login karlia ha 
        */
        res.status(200).json({
            message:'Login successful!',
            token,
            user:{
                id: user.user_id,
                name: user.user_name,
                email: user.user_email,
                bio: user.user_bio
            }
        });
    }
    catch(error){
        console.error('Login Error:',error);
        res.status(500).json({message:'Server error during login'});
    }
};

module.exports={registerUser,loginUser};
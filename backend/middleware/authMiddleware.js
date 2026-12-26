const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  let token = req.headers.authorization;

  if (token && token.startsWith('Bearer ')) {
    try {
      token = token.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // { userId, email } given to next request
      next(); //age jane do
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = protect;

/*Farz karein ek shadi hall ke andar khana lag raha hai (placeOrder controller). 
Bahar gate par ek guard khara hai (protect middleware)
jo sirf unhi logon ko andar jane deta hai jin ke paas Asli Invitation Card (JWT Token) hai.

1. let token = req.headers.authorization;

• Guard poochta hai: "Bhai, apna Invitation Card dikhao?"
• Mehman apni jeb (req.headers.authorization) se card nikal kar dikhata hai.
• Card par likha hota hai: "Bearer abc123xyz" 
(yahan "Bearer" ek standard lafz hai aur "abc123xyz" asli card number hai).

2. if (token && token.startsWith('Bearer '))

• Guard dekhta hai: Kya mehman ke haath mein card hai bhi ya nahi? Aur kya woh sahi format ("Bearer ...") mein hai?
• Agar card nahi hai (else block): Guard foran gate par rok deta hai:
return res.status(401).json({ message: 'Not authorized, no token provided' });
(Yani: "Card nahi hai, andar nahi ja sakte!")

3. token = token.split(' ');

• Card par likha tha "Bearer abc123xyz". Guard ko "Bearer" lafz nahi chahiye, usay sirf asli code "abc123xyz" chahiye.
• .split(' ') space ki jagah se card ko 2 hisson mein kaat deta hai:
    • Pehla hissa (``): "Bearer"
    • Doosra hissa (``): "abc123xyz" (Asli token!)

4. const decoded = jwt.verify(token, process.env.JWT_SECRET);

• Guard apni secret stamp (JWT_SECRET) se card check karta hai: Kya yeh card asli hai ya kisi 
ne ghar par nakli print kiya hai?
• Agar nakli ya expire hua (catch block): Guard pakar leta hai:
return res.status(401).json({ message: 'Not authorized, token failed' });
• Agar asli hua: Card ke andar mehman ka naam aur ID likhi hoti hai 
({ userId: 1, email: 'sumiya@gmail.com' }), jo decoded mein aa jati hai.

5. req.user = decoded;

• Guard mehman ke haath par ek slip chipka deta hai jis par likha hai: "Mehman ID: 1".
• Taake andar khana dene wale (placeOrder) ko dobara card na check karna pare—woh seedha 
slip (req.user.userId) dekh kar usay khana de de.

6. next();

• Guard gate khol kar kehta hai: "Sab theek hai, aap andar 
(placeOrder function mein) ja sakte hain!"
*/
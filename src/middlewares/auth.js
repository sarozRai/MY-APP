import { verifyJWT } from "../utils/jwt.js";

const auth = async (req, res, next) => {
    // Post man bata token aauda yasto gareko. Tya bata chai cookie maa aauthyo token
    //real world ma cookie ra localStorage duitai bata token aauna sakxa 

    /*
    const cookie = req.headers.cookie;
    if (!cookie) return res.status(401).send("User is not authenticated!")
    const token = cookie.split("=")[1]
    if (!token) return res.status(401).send("User is not authenticated!")
    */

    let token = null;

    // 1. cookie local storage baata aayou vane tyaslai handle garne 
    // const authHeader = req.headers.authorization || req.headers.Authorization;

    // if (authHeader && authHeader.startsWith("Bearer ")) {
    //  "Bearer " lai xodera main token maatra nikalne
    // token = authHeader.split(" ")[1];
    // }

    console.log("Cookies:", req.cookies);
    console.log("Raw Cookie:", req.headers.cookie);
    //2. httpOnly cookie ko lagi
    token = req.cookies?.authToken;

    //2. Yo chai token cookie baata aayo vane tyaslai handle garne
    if (!token && req.headers.cookie) {
        const cookie = req.headers.cookie;
        token = cookie.split("=")[1];
    }

    if (!token) {
        return res.status(401).json({ message: "Unauthorized: Token missing" });
    }

    try {
        // 4. Token verify garne
        const data = await verifyJWT(token)

        //5. verified user data lai req.user ma attached garne
        req.user = data;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token!"
        })

    }

}

export default auth;
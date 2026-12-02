import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function authenticateAdmin(
    req: Request,
    res: Response,
    next: NextFunction
) {

    console.log("AUTH HEADER:", req.headers.authorization);
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        res.status(401).json({
            error: "Authentication required"
        });
        return;
    }

    const token = authHeader.split(" ")[1];

    try {
        jwt.verify(token, process.env.JWT_SECRET!);
        console.log("TOKEN:", token);

        next();
    } catch {
        res.status(401).json({
            error: "Invalid or expired token"
        });
    }
}
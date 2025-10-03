import { Request, Response, NextFunction } from "express";
import { CheckOTPrestriction, SentOTP, TrackOTPRequest, ValidateUserRegisterData } from "../utils/auth.helper";
import Prisma from "../../../../packages/library/prisma";
import { ValidationError } from "../../../../packages/error-handler";

export const UserRegister = async (req: Request, res: Response, next: NextFunction) =>{
  try {
        ValidateUserRegisterData(req.body, "user")
    
    const { name, email,} = req.body;

    const ExsistingUser = await Prisma.Users.findUnique({ where: email });

    if(ExsistingUser){
        return next(new ValidationError("User Already Exists!"))
    };

    await CheckOTPrestriction(email, next);
    await TrackOTPRequest(email, next);
    await SentOTP(email, name, "user-activation-mail");

    res.status(200).json({
        message: "OTP sent Successfully to you mail, Please verify Your Account!",
    })
  } catch (error) {
    return next(error);
  }
}
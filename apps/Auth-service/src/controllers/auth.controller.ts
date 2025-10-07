import { Request, Response, NextFunction } from "express";
import { CheckOTPrestriction, SentOTP, TrackOTPRequest, ValidateUserRegisterData, VerifyOTP } from "../utils/auth.helper";
import Prisma from "../../../../packages/library/prisma";
import { ValidationError } from "../../../../packages/error-handler";
import Bcrypt from 'bcryptjs'

export const UserRegister = async (req: Request, res: Response, next: NextFunction) =>{
  try {
        ValidateUserRegisterData(req.body, "user")
    
    const { name, email,} = req.body;

    const ExsistingUser = await Prisma.users.findFirst({ where: { email } });

    if(ExsistingUser){
        return next(new ValidationError("User Already Exists!"))
    };

    await CheckOTPrestriction(email, next);
    await TrackOTPRequest(email, next);
    await SentOTP(name, email, "user-activation-mail");

    res.status(200).json({
        message: "OTP sent Successfully to you mail, Please verify Your Account!",
    })
  } catch (error) {
    return next(error);
  }
}

export const VerifyUser = async(req:Request,res:Response,next:NextFunction) =>{
  try {
    const {email,OTP,password,name} = req.body;
    if(!email || !OTP || !password || !name){
      throw new ValidationError("All fields are required");
    }
    const ExsistingUser = await Prisma.users.findFirst({ where: {email}});

    if(ExsistingUser){
      throw new ValidationError("User Already exsists in the registered Email");
    }

    await VerifyOTP(email, OTP, next);
    const HashPassword = await Bcrypt.hash(password, 10);

    await Prisma.users.create({
      data: { name, email, password: HashPassword},
    });

    res.status(201).json({
      success: true,
      messgae: "User registered successfully",
    })
  } catch (error) {
    return next(error);
  }
}
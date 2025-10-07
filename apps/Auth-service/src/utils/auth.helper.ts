import crypto from 'crypto';
import { ValidationError } from '../../../../packages/error-handler';
import redis from '../../../../packages/library/redis';
import { SendEmail } from './sendmail';
import { NextFunction } from 'express';

const EmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ValidateUserRegisterData = (data: any, UserType: "user" | "Seller") => {
    const { name, email, password, Mob_Number, Country} = data;

    if(!name || !email || !password || (UserType === "Seller" && (!Mob_Number || !Country))){
      throw new ValidationError("Missing required Fields");
    }

    if(!EmailRegex.test(email)){
      throw new ValidationError("Invalid Email format!");
    }
}

export const CheckOTPrestriction = async(email: string, next: NextFunction) =>{
  if(await redis.get(`otp_lock:${email}`)) {
    return next(
      new ValidationError(
        "Due to Multiple Failed Attemps, Your Account Where locked, Please Try Again After 30Minutes!"
      )
    );
  }
  if(await redis.get(`otp_spam_lock:${email}`)) {
    return next(
      new ValidationError(
        "Too Many Request! Please Try again After 1Hour, Before requesting again"
      )
    );
  }
  if(await redis.get(`otp_cooldown:${email}`)) {
    return next(
      new ValidationError(
        "Please Wait 1Minute Before requesting again a new OTP!"
      )
    );
  }
}

export const TrackOTPRequest = async(email: string, next: NextFunction) =>{
  const OTPRequestKey = `otp_request_count:${email}`;
  let OTPRequest = parseInt((await redis.get(OTPRequestKey)) || '0');

  if(OTPRequest >= 2) {
    await redis.set(`otp_spam_request:${email}`, "locked", "EX", 3600); //lock for 1 hour
    return next(
      new ValidationError(
        "Too many OTP request. Please wait 1 Hour before requesting again!"
      )
    );
  }

  await redis.set(OTPRequestKey, OTPRequest + 1,"EX", 3600); // Tacking request
};

export const SentOTP = async(name:string, email: string, template: string) =>{
  const OTP = crypto.randomInt(1000, 9999).toString();
  await SendEmail(email, "Verify Your Email", template, { name, OTP});

  //Redis Setup
  await redis.set(`otp:${email}`, OTP, "EX", 120);
  await redis.set(`otp_cooldown:${email}`, "true", "EX", 60);
}

export const VerifyOTP = async(email:string,OTP:string,next:NextFunction) =>{
  const OTPstorage = await redis.get(`otp:${email}`);
  if(!OTPstorage){
    throw new ValidationError("Invalid or Expired OTP!");
  }

  const FailedAttemptsKey = `otp_attempts:${email}`;
  const FailedAttempts = parseInt((await redis.get(FailedAttemptsKey)) || "0");

  if(OTPstorage != OTP){
    if(FailedAttempts > 2){
      await redis.set(`otp_lock:${email}`, "locked","EX",1800);
      await redis.del(`otp:${email}`, FailedAttemptsKey);
      throw new ValidationError(
          "Too Many failed Attempts, Your Account is locked for 30 Minutes!"
        );
    }
    await redis.set(FailedAttemptsKey,FailedAttempts+1,"EX",300);
    throw new ValidationError(`Incorrect OTP, ${2 - FailedAttempts} attempts left.`);
  }
  await redis.del(`OTP:${email}`, FailedAttemptsKey);
}
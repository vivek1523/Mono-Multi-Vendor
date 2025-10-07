import Express, { Router } from 'express';
import { UserRegister, VerifyUser } from '../controllers/auth.controller';

const router:Router = Express.Router();

router.post("/user_registration", UserRegister);
router.post("/verify-user", VerifyUser);
export default router;
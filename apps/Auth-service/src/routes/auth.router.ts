import Express, { Router } from 'express';
import { UserRegister } from '../controllers/auth.controller';

const router:Router = Express.Router();

router.post("/user/registration", UserRegister);

export default router;
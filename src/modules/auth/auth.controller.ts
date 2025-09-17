import { Request, Response } from 'express';
import { LoginDto, RegisterDto } from './auth.dto';
import { AuthService } from './auth.service';

export class AuthController {
  static async register(req: Request, res: Response) {
    try {
      const dto = RegisterDto.parse(req.body);
      const user = await AuthService.register(dto.email, dto.password);
      res.json({ user });
    } catch (err: any) {
      res.status(400).json({ error: err?.message ?? err });
    }
  }

  static async login(req: Request, res: Response) {
    try {
      const dto = LoginDto.parse(req.body);
      const result = await AuthService.login(dto.email, dto.password);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ error: err?.message ?? err });
    }
  }
}

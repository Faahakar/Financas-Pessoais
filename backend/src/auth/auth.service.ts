import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(name: string, email: string, password: string) {
    const user = await this.usersService.create(name, email, password);
    return {
      user: { id: user.id, name: user.name, email: user.email },
      token: this.sign(user.id, user.email),
    };
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new UnauthorizedException('Credenciais inválidas');

    return {
      user: { id: user.id, name: user.name, email: user.email },
      token: this.sign(user.id, user.email),
    };
  }

  private sign(userId: string, email: string) {
    return this.jwtService.sign({ sub: userId, email });
  }
}

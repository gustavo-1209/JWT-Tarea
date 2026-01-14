import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../user/user.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { User } from '../user/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) { }

  async register(registerDto: RegisterDto) {
    const { nombre, email, password } = registerDto;

    const existingUser = this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('El email ya está registrado');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.usersService.create({
      nombre,
      email,
      password: hashedPassword,
    });

    return {
      message: 'Usuario registrado exitosamente',
      user: user,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    const user = this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      nombre: user.nombre,
    };

    const access_token = this.jwtService.sign(payload);

    return {
      message: 'Login exitoso',
      access_token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
      },
    };
  }
}

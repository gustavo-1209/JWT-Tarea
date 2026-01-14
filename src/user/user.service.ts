import { Injectable, ConflictException } from '@nestjs/common';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private users: User[] = [];
  private idCounter = 1;

  create(userData: Omit<User, 'id' | 'createdAt'>): Omit<User, 'password'> {
    const exists = this.users.some((user) => user.email === userData.email);
    if (exists) {
      throw new ConflictException('User with this email already exists');
    }

    const newUser: User = {
      id: this.idCounter++,
      ...userData,
      createdAt: new Date(),
    };
    this.users.push(newUser);

    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((user) => user.email === email);
  }

  findById(id: number): Omit<User, 'password'> | undefined {
    const user = this.users.find((user) => user.id === id);
    if (!user) return undefined;

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  findAll(): Omit<User, 'password'>[] {
    return this.users.map(({ password, ...user }) => user);
  }
}

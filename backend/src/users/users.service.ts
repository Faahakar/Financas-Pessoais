import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private repo: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email } });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  async create(name: string, email: string, password: string) {
    const exists = await this.findByEmail(email);
    if (exists) throw new ConflictException('Email já cadastrado');
    const user = this.repo.create({ name, email, password });
    return this.repo.save(user);
  }
}

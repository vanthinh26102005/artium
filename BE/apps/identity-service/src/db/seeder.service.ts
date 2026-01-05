
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../domain';
import { usersSeed } from './seeds/users.seed';

@Injectable()
export class SeederService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async seed() {
    for (const user of usersSeed) {
      const existingUser = await this.userRepository.findOne({ where: { email: user.email } });
      if (!existingUser) {
        await this.userRepository.save(this.userRepository.create(user));
      }
    }
  }
}

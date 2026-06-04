import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './transaction.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private repo: Repository<Transaction>,
  ) {}

  async findAll(userId: string, year?: number, month?: number) {
    const qb = this.repo
      .createQueryBuilder('t')
      .leftJoinAndSelect('t.category', 'category')
      .where('t.userId = :userId', { userId })
      .orderBy('t.date', 'DESC')
      .addOrderBy('t.createdAt', 'DESC');

    if (year && month) {
      const start = `${year}-${String(month).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      qb.andWhere('t.date >= :start', { start }).andWhere('t.date <= :end', { end });
    }

    return qb.getMany();
  }

  create(userId: string, dto: CreateTransactionDto) {
    const transaction = this.repo.create({ ...dto, userId });
    return this.repo.save(transaction);
  }

  async update(userId: string, id: string, dto: Partial<CreateTransactionDto>) {
    const transaction = await this.repo.findOne({ where: { id, userId } });
    if (!transaction) throw new NotFoundException('Transação não encontrada');
    Object.assign(transaction, dto);
    return this.repo.save(transaction);
  }

  async remove(userId: string, id: string) {
    const transaction = await this.repo.findOne({ where: { id, userId } });
    if (!transaction) throw new NotFoundException('Transação não encontrada');
    await this.repo.remove(transaction);
  }
}

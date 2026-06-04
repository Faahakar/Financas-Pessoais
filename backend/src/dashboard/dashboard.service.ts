import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';
import { TransactionType } from '../common/transaction-type.enum';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private repo: Repository<Transaction>,
  ) {}

  async getSummary(userId: string, year: number, month: number) {
    const { start, end } = this.monthRange(year, month);
    const transactions = await this.repo
      .createQueryBuilder('t')
      .where('t.userId = :userId', { userId })
      .andWhere('t.date >= :start', { start })
      .andWhere('t.date <= :end', { end })
      .getMany();

    const income = transactions
      .filter((t) => t.type === TransactionType.INCOME)
      .reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((s, t) => s + Number(t.amount), 0);

    return { income, expense, balance: income - expense };
  }

  async getMonthlyData(userId: string, year: number) {
    const rows = await this.repo
      .createQueryBuilder('t')
      .select('EXTRACT(MONTH FROM t.date)', 'month')
      .addSelect('t.type', 'type')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('EXTRACT(YEAR FROM t.date) = :year', { year })
      .groupBy('EXTRACT(MONTH FROM t.date)')
      .addGroupBy('t.type')
      .getRawMany();

    return Array.from({ length: 12 }, (_, i) => {
      const m = i + 1;
      const find = (type: string) =>
        Number(rows.find((r) => Number(r.month) === m && r.type === type)?.total || 0);
      return { month: m, income: find('income'), expense: find('expense') };
    });
  }

  async getByCategory(userId: string, year: number, month: number) {
    const { start, end } = this.monthRange(year, month);
    const rows = await this.repo
      .createQueryBuilder('t')
      .leftJoin('t.category', 'category')
      .select('category.id', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('category.color', 'color')
      .addSelect('category.type', 'type')
      .addSelect('SUM(t.amount)', 'total')
      .where('t.userId = :userId', { userId })
      .andWhere('t.date >= :start', { start })
      .andWhere('t.date <= :end', { end })
      .andWhere('t.categoryId IS NOT NULL')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .addGroupBy('category.color')
      .addGroupBy('category.type')
      .getRawMany();

    return rows.map((r) => ({
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      color: r.color,
      type: r.type,
      total: Number(r.total),
    }));
  }

  private monthRange(year: number, month: number) {
    const start = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    return { start, end };
  }
}

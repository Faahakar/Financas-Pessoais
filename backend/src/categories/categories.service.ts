import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private repo: Repository<Category>,
  ) {}

  findAll(userId: string) {
    return this.repo.find({ where: { userId }, order: { name: 'ASC' } });
  }

  create(userId: string, dto: CreateCategoryDto) {
    const category = this.repo.create({ ...dto, userId });
    return this.repo.save(category);
  }

  async update(userId: string, id: string, dto: Partial<CreateCategoryDto>) {
    const category = await this.repo.findOne({ where: { id, userId } });
    if (!category) throw new NotFoundException('Categoria não encontrada');
    Object.assign(category, dto);
    return this.repo.save(category);
  }

  async remove(userId: string, id: string) {
    const category = await this.repo.findOne({ where: { id, userId } });
    if (!category) throw new NotFoundException('Categoria não encontrada');
    await this.repo.remove(category);
  }
}

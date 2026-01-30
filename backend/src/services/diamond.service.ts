import { Op } from 'sequelize';
import { Diamond, Bid } from '../models';
import { PaginatedResponse } from '../types';
import { AppError } from '../middlewares/error.middleware';

export interface DiamondResponse {
  id: number;
  name: string;
  basePrice: number;
  description?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  cut?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListDiamondsQuery {
  page?: number;
  limit?: number;
  isActive?: boolean;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface CreateDiamondInput {
  name: string;
  basePrice: number;
  description?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  cut?: string;
  imageUrl?: string;
  isActive?: boolean;
}

export interface UpdateDiamondInput {
  name?: string;
  basePrice?: number;
  description?: string;
  carat?: number;
  color?: string;
  clarity?: string;
  cut?: string;
  imageUrl?: string;
  isActive?: boolean;
}

class DiamondService {
  private formatDiamond(diamond: Diamond): DiamondResponse {
    return {
      id: diamond.id,
      name: diamond.name,
      basePrice: Number(diamond.basePrice),
      description: diamond.description ?? undefined,
      carat: diamond.carat != null ? Number(diamond.carat) : undefined,
      color: diamond.color ?? undefined,
      clarity: diamond.clarity ?? undefined,
      cut: diamond.cut ?? undefined,
      imageUrl: diamond.imageUrl ?? undefined,
      isActive: diamond.isActive,
      createdAt: diamond.createdAt,
      updatedAt: diamond.updatedAt,
    };
  }

  async create(data: CreateDiamondInput): Promise<DiamondResponse> {
    const diamond = await Diamond.create({
      name: data.name,
      basePrice: data.basePrice,
      description: data.description,
      carat: data.carat,
      color: data.color,
      clarity: data.clarity,
      cut: data.cut,
      imageUrl: data.imageUrl,
      isActive: data.isActive !== undefined ? data.isActive : true,
    });

    return this.formatDiamond(diamond);
  }

  async list(query: ListDiamondsQuery): Promise<PaginatedResponse<DiamondResponse>> {
    const {
      page = 1,
      limit = 10,
      isActive,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = query;

    const where: Record<string, unknown> = {};

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (search) {
      Object.assign(where, {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } },
        ],
      });
    }

    const offset = (page - 1) * limit;

    const { count, rows } = await Diamond.findAndCountAll({
      where,
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit,
      offset,
    });

    const totalPages = Math.ceil(count / limit);

    return {
      data: rows.map((d) => this.formatDiamond(d)),
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count,
        itemsPerPage: limit,
      },
    };
  }

  async getById(id: number): Promise<DiamondResponse> {
    const diamond = await Diamond.findByPk(id);

    if (!diamond) {
      throw new AppError('Diamond not found', 404);
    }

    return this.formatDiamond(diamond);
  }

  async update(id: number, data: UpdateDiamondInput): Promise<DiamondResponse> {
    const diamond = await Diamond.findByPk(id);

    if (!diamond) {
      throw new AppError('Diamond not found', 404);
    }

    await diamond.update({
      ...(data.name != null && { name: data.name }),
      ...(data.basePrice != null && { basePrice: data.basePrice }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.carat !== undefined && { carat: data.carat }),
      ...(data.color !== undefined && { color: data.color }),
      ...(data.clarity !== undefined && { clarity: data.clarity }),
      ...(data.cut !== undefined && { cut: data.cut }),
      ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
    });

    return this.formatDiamond(diamond);
  }

  async delete(id: number): Promise<void> {
    const diamond = await Diamond.findByPk(id);

    if (!diamond) {
      throw new AppError('Diamond not found', 404);
    }

    const bidCount = await Bid.count({ where: { diamondId: id } });
    if (bidCount > 0) {
      throw new AppError(
        'Cannot delete diamond with existing bids. Remove or close all bids first.',
        409
      );
    }

    await diamond.destroy();
  }
}

export default new DiamondService();

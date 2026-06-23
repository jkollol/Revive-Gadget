import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../utils/validate';
import {
  addTestingRecordSchema,
  createProductSchema,
  listProductsQuerySchema,
  repriceSchema,
  updateProductSchema,
} from './products.dto';
import * as service from './products.service';

export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const query = validate(listProductsQuerySchema, req.query);
  const result = await service.listProducts(query);
  res.json(result);
});

export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await service.getProductBySlug(req.params.slug);
  res.json({ data: product });
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(createProductSchema, req.body);
  const product = await service.createProduct(input, req.user!.id);
  res.status(201).json({ data: product });
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(updateProductSchema, req.body);
  const product = await service.updateProduct(req.params.id, input);
  res.json({ data: product });
});

export const archiveProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await service.archiveProduct(req.params.id);
  res.json({ data: product });
});

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await service.listCategories();
  res.json({ data: categories });
});

export const getTestingHistory = asyncHandler(async (req: Request, res: Response) => {
  const records = await service.getTestingHistory(req.params.id);
  res.json({ data: records });
});

export const addTestingRecord = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(addTestingRecordSchema, req.body);
  const record = await service.addTestingRecord(req.params.id, input);
  res.status(201).json({ data: record });
});

export const getPriceHistory = asyncHandler(async (req: Request, res: Response) => {
  const history = await service.getPriceHistory(req.params.id);
  res.json({ data: history });
});

export const repriceProduct = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(repriceSchema, req.body);
  const result = await service.reprice(req.params.id, {
    reason: input.reason,
    marketSignal: input.marketSignal,
    changedBy: req.user!.id,
  });
  res.json({ data: result });
});

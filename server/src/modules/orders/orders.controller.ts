import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../utils/validate';
import { createOrderSchema, updateOrderStatusSchema } from './orders.dto';
import * as ordersService from './orders.service';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(createOrderSchema, req.body);
  const order = await ordersService.createOrder(req.user!.id, input);
  res.status(201).json({ data: order });
});

export const listOrders = asyncHandler(async (req: Request, res: Response) => {
  const result =
    req.user!.role === 'ADMIN'
      ? await ordersService.listAllOrders(req.query as Record<string, unknown>)
      : await ordersService.listMyOrders(req.user!.id, req.query as Record<string, unknown>);
  res.json(result);
});

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.getOrder(req.params.id, req.user!);
  res.json({ data: order });
});

export const patchStatus = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(updateOrderStatusSchema, req.body);
  const order = await ordersService.updateStatus(req.params.id, input);
  res.json({ data: order });
});

export const cancelOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await ordersService.cancelOrder(req.params.id, req.user!);
  res.json({ data: order });
});

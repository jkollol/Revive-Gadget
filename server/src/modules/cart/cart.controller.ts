import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../utils/validate';
import { addCartItemSchema, updateCartItemSchema } from './cart.dto';
import * as cartService from './cart.service';

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.getMyCart(req.user!.id);
  res.json({ data: cart });
});

export const postItem = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(addCartItemSchema, req.body);
  const cart = await cartService.addItem(req.user!.id, input);
  res.status(201).json({ data: cart });
});

export const patchItem = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(updateCartItemSchema, req.body);
  const cart = await cartService.updateItem(req.user!.id, req.params.productId, input);
  res.json({ data: cart });
});

export const deleteItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.removeItem(req.user!.id, req.params.productId);
  res.json({ data: cart });
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.clearCart(req.user!.id);
  res.json({ data: cart });
});

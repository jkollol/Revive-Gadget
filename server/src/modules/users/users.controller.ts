import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { validate } from '../../utils/validate';
import { upsertAddressSchema, updateUserSchema } from './users.dto';
import * as usersService from './users.service';

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(updateUserSchema, req.body);
  const user = await usersService.updateProfile(req.user!.id, input);
  res.json({ data: user });
});

export const listAddresses = asyncHandler(async (req: Request, res: Response) => {
  const rows = await usersService.listAddresses(req.user!.id);
  res.json({ data: rows });
});

export const upsertAddress = asyncHandler(async (req: Request, res: Response) => {
  const input = validate(upsertAddressSchema, req.body);
  const address = await usersService.upsertAddress(req.user!.id, input);
  res.status(req.body.id ? 200 : 201).json({ data: address });
});

export const deleteAddress = asyncHandler(async (req: Request, res: Response) => {
  const result = await usersService.deleteAddress(req.user!.id, req.params.id);
  res.json({ data: result });
});

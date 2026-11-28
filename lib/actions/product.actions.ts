"use server";

import { db } from "@/src/prisma/db";

export async function getLatestProducts() {
  return db.orm.public.Product.orderBy((product) => product.createdAt.desc()).limit(4).all();
}

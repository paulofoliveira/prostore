"use server";

import { db } from "@/src/prisma/db";
import { LATEST_PRODUCTS_LIMIT } from "../constants";

export async function getLatestProducts() {
    return db.orm.public.Product.orderBy((product) => product.createdAt.desc()).limit(LATEST_PRODUCTS_LIMIT).all();
}

import { db } from '../src/prisma/db.js';
import sampleData from './sample-data.js';

async function seed() {
  try {
    await db.transaction(async (tx) => {
      await tx.orm.public.Product.where((product) => product.id.isNotNull()).deleteAll();

      for (const product of sampleData.products) {
        await tx.orm.public.Product.create({
          ...product,
          price: product.price.toFixed(2),
          rating: product.rating.toFixed(2),
        });
      }
    });

    console.log(`✓ ${sampleData.products.length} produtos carregados com sucesso.`);
  } catch (error) {
    console.error('Falha ao carregar os produtos de exemplo:', error);
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}

void seed();

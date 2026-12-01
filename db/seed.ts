import { db } from '../src/prisma/db.js';
import sampleData from './sample-data.js';

async function seed() {
  try {
    await db.transaction(async (tx) => {
      await tx.orm.public.Account.where((account) => account.provider.isNotNull()).deleteAll();
      await tx.orm.public.Session.where((session) => session.sessionToken.isNotNull()).deleteAll();
      await tx.orm.public.VerificationToken.where((token) => token.identifier.isNotNull()).deleteAll();
      await tx.orm.public.User.where((user) => user.id.isNotNull()).deleteAll();
      await tx.orm.public.Product.where((product) => product.id.isNotNull()).deleteAll();

      for (const user of sampleData.users) {
        await tx.orm.public.User.create({
          ...user,
          address: {},
        });
      }

      for (const product of sampleData.products) {
        await tx.orm.public.Product.create({
          ...product,
          price: product.price.toFixed(2),
          rating: product.rating.toFixed(2),
        });
      }
    });

    console.log(
      `✓ Seed concluído: ${sampleData.users.length} usuários e ${sampleData.products.length} produtos carregados com sucesso.`,
    );
  } catch (error) {
    console.error('Falha ao carregar os produtos de exemplo:', error);
    process.exitCode = 1;
  } finally {
    await db.close();
  }
}

void seed();

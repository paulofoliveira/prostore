#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/38c34972383295ce65cb0fb7a1bf00862e0ba4237edc879a941923b45d72c7cb/contract';
import startContract from '../../snapshots/38c34972383295ce65cb0fb7a1bf00862e0ba4237edc879a941923b45d72c7cb/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a41c5fdd4329f4fc575e1140e9a2693087864add38bb9811c35beb1e8ca68eea/contract';
import endContract from '../../snapshots/a41c5fdd4329f4fc575e1140e9a2693087864add38bb9811c35beb1e8ca68eea/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'Cart',
        columns: [
          col('createdAt', 'timestamp(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('items', 'json[]', {
            default: lit([]),
            codecRef: { codecId: 'pg/json@1', many: true },
          }),
          col('itemsPrice', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('sessionCartId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('shippingPrice', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('taxPrice', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('totalPrice', 'numeric(12,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 12, scale: 2 } },
          }),
          col('userId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Cart',
        foreignKey: {
          name: 'Cart_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
          onUpdate: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

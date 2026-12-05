#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0b00d0c2b3a3a36569b704552793ef34d6b928d00472aa59b449742bf2b149f3/contract';
import endContract from '../../snapshots/0b00d0c2b3a3a36569b704552793ef34d6b928d00472aa59b449742bf2b149f3/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9c93b70f401414f6a8c916cae199603d7eeed216f822a6b391f3f6b06a1d2af6/contract';
import startContract from '../../snapshots/9c93b70f401414f6a8c916cae199603d7eeed216f822a6b391f3f6b06a1d2af6/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Order',
        column: col('createdAt', 'timestamp(6)', {
          notNull: true,
          default: fn(sql`now()`),
          codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 6 } },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);

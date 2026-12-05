// The parts of sql.js (SQLite compiled to WebAssembly) that the sandbox uses. The package ships
// no types of its own.
declare module "sql.js" {
  export type SqlValue = number | string | Uint8Array | null;

  export type Statement = {
    getColumnNames: () => string[];
    step: () => boolean;
    get: () => SqlValue[];
  };

  export type Database = {
    run: (sql: string) => void;
    exec: (sql: string) => { columns: string[]; values: SqlValue[][] }[];
    // Runs one statement at a time, and frees each one before the next.
    iterateStatements: (sql: string) => Iterable<Statement>;
    close: () => void;
  };

  export type SqlJsStatic = {
    Database: new () => Database;
  };

  export default function initSqlJs(config?: {
    locateFile?: (file: string) => string;
  }): Promise<SqlJsStatic>;
}

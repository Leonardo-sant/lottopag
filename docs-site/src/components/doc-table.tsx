import type { ReactNode } from "react";

/**
 * Tabela de referência. Abaixo de 640px cada linha vira um bloco;
 * colunas além da primeira ganham o rótulo do cabeçalho.
 */
export function DocTable({
  columns,
  rows,
  code = false,
}: {
  columns: string[];
  rows: ReactNode[][];
  /** Primeira coluna em fonte de código (campos, headers, escopos). */
  code?: boolean;
}) {
  return (
    <div className="mt-6 max-w-[760px]">
      <table className="doc-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} data-label={columns.length > 2 ? columns[cellIndex] : undefined}>
                  {cellIndex === 0 && code ? <code className="inline-code">{cell}</code> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

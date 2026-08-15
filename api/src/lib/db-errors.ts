// postgres.js lança um erro plano com `.code` no padrão SQLSTATE do Postgres.
// 23505 = unique_violation. Usado para traduzir conflitos de índice único
// (ex: e-mail duplicado, SKU duplicado) em uma resposta 409 amigável, em vez
// de deixar vazar um 500 genérico do driver.
export function isUniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && err.code === "23505"
}

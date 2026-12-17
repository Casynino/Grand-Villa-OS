-- The hotel takes money in three ways only: cash, Lipa (Tigo Pesa and M-Pesa) and nTZS (owner, 2026-12-17).
-- The other starter accounts are switched off, never deleted, and only when nothing was ever recorded in them.
-- Admin can switch one back on in Finance → Accounts.
UPDATE "money_accounts" a SET "isActive" = false, "acceptsPayments" = false, "acceptsExpenses" = false, "updatedAt" = CURRENT_TIMESTAMP
WHERE a.code IN ('BANK', 'CARD', 'PETTY_CASH', 'OTHER') AND a."openingBalance" = 0
  AND NOT EXISTS (SELECT 1 FROM "payments" x WHERE x."accountId" = a.id)
  AND NOT EXISTS (SELECT 1 FROM "revenue_transactions" x WHERE x."accountId" = a.id)
  AND NOT EXISTS (SELECT 1 FROM "expenses" x WHERE x."accountId" = a.id)
  AND NOT EXISTS (SELECT 1 FROM "ledger_entries" x WHERE x."accountId" = a.id OR x."toAccountId" = a.id);

UPDATE "payment_methods" m SET "isActive" = false
FROM "money_accounts" a WHERE m."accountId" = a.id AND a."isActive" = false AND m.code IN ('BANK', 'CARD', 'OTHER');

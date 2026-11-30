CREATE TABLE "User" ("id" TEXT PRIMARY KEY, "email" TEXT NOT NULL UNIQUE, "name" TEXT NOT NULL, "passwordHash" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE "Expense" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE, "title" TEXT NOT NULL, "amount" INTEGER NOT NULL CHECK ("amount" > 0), "category" TEXT NOT NULL, "date" TEXT NOT NULL, "payment" TEXT NOT NULL, "note" TEXT NOT NULL DEFAULT '', "location" TEXT NOT NULL DEFAULT '', "occurrence" TEXT, UNIQUE ("userId","occurrence"));
CREATE INDEX "Expense_userId_date_idx" ON "Expense"("userId","date");
CREATE TABLE "Budget" ("id" TEXT PRIMARY KEY, "userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE, "month" TEXT NOT NULL, "category" TEXT NOT NULL, "amount" INTEGER NOT NULL CHECK ("amount">0), UNIQUE ("userId","month","category"));
CREATE TABLE "Rule" ("id" TEXT PRIMARY KEY,"userId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE,"title" TEXT NOT NULL,"amount" INTEGER NOT NULL CHECK ("amount">0),"category" TEXT NOT NULL,"payment" TEXT NOT NULL,"nextDate" TEXT NOT NULL,"cadence" TEXT NOT NULL,"anchor" INTEGER NOT NULL);
CREATE INDEX "Rule_userId_nextDate_idx" ON "Rule"("userId","nextDate");
CREATE TABLE "Attempt" ("key" TEXT PRIMARY KEY, "count" INTEGER NOT NULL,"expires" TIMESTAMP(3) NOT NULL);

CREATE INDEX "Attempt_expires_idx" ON "Attempt"("expires");

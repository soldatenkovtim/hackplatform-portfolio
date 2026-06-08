-- CreateTable
CREATE TABLE "BugBountyRulesSection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BugBountyRulesSection_productId_fkey" FOREIGN KEY ("productId") REFERENCES "BugBountyProduct" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "BugBountyRulesSection_productId_idx" ON "BugBountyRulesSection"("productId");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyRulesSection_productId_orderIndex_key" ON "BugBountyRulesSection"("productId", "orderIndex");

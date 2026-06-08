-- CreateTable
CREATE TABLE "PartnerVacancy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partnerId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT,
    "categoryVariant" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT,
    "employmentType" TEXT,
    "requirements" TEXT NOT NULL DEFAULT '[]',
    "responsibilities" TEXT,
    "conditions" TEXT,
    "tags" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "PartnerVacancy_partnerId_slug_key" ON "PartnerVacancy"("partnerId", "slug");

-- CreateIndex
CREATE INDEX "PartnerVacancy_partnerId_published_sortOrder_idx" ON "PartnerVacancy"("partnerId", "published", "sortOrder");

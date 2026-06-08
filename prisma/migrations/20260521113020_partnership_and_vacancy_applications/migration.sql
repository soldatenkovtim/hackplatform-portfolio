-- CreateTable
CREATE TABLE "PartnershipApplication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "company" TEXT,
    "description" TEXT,
    "source" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "VacancyApplication" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "vacancyId" TEXT NOT NULL,
    "vacancyTitle" TEXT NOT NULL,
    "sourceType" TEXT,
    "sourceId" TEXT,
    "sourceName" TEXT,
    "software" TEXT,
    "programs" TEXT,
    "experience" TEXT,
    "tenure" TEXT,
    "education" TEXT,
    "portfolioLink" TEXT,
    "coverLetter" TEXT,
    "resumeFileName" TEXT,
    "resumeMime" TEXT,
    "resumeContent" BLOB,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "PartnershipApplication_createdAt_idx" ON "PartnershipApplication"("createdAt");

-- CreateIndex
CREATE INDEX "PartnershipApplication_email_idx" ON "PartnershipApplication"("email");

-- CreateIndex
CREATE INDEX "VacancyApplication_createdAt_idx" ON "VacancyApplication"("createdAt");

-- CreateIndex
CREATE INDEX "VacancyApplication_vacancyId_idx" ON "VacancyApplication"("vacancyId");

-- CreateIndex
CREATE INDEX "VacancyApplication_email_idx" ON "VacancyApplication"("email");

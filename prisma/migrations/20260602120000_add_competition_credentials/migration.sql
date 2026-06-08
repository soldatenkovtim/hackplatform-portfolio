-- CreateTable
CREATE TABLE "CompetitionCredential" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitionId" TEXT NOT NULL,
    "apiKey" TEXT,
    "login" TEXT,
    "password" TEXT,
    "assignedTo" TEXT,
    "assignedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CompetitionCredentialWaitlist" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitionId" TEXT NOT NULL,
    "userEmail" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "CompetitionCredential_competitionId_idx" ON "CompetitionCredential"("competitionId");

-- CreateIndex
CREATE INDEX "CompetitionCredential_competitionId_assignedTo_idx" ON "CompetitionCredential"("competitionId", "assignedTo");

-- CreateIndex
CREATE INDEX "CompetitionCredentialWaitlist_competitionId_idx" ON "CompetitionCredentialWaitlist"("competitionId");

-- CreateIndex
CREATE UNIQUE INDEX "CompetitionCredentialWaitlist_competitionId_userEmail_key" ON "CompetitionCredentialWaitlist"("competitionId", "userEmail");

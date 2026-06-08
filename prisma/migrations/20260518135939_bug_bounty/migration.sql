-- CreateTable
CREATE TABLE "BugBountyProduct" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "BugBountySeason" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startsAt" DATETIME NOT NULL,
    "endsAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BugBountySeason_productId_fkey" FOREIGN KEY ("productId") REFERENCES "BugBountyProduct" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyMembership" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "seasonId" TEXT NOT NULL,
    "participantId" TEXT NOT NULL,
    "joinedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyMembership_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "BugBountySeason" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BugBountyMembership_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "BugBountyParticipant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyAdminAccount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "login" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "scopeKind" TEXT NOT NULL,
    "productId" TEXT,
    "seasonId" TEXT,
    "createdByKind" TEXT,
    "createdById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastLoginAt" DATETIME,
    "totpSecret" TEXT,
    "totpPendingSecret" TEXT,
    CONSTRAINT "BugBountyAdminAccount_productId_fkey" FOREIGN KEY ("productId") REFERENCES "BugBountyProduct" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "BugBountyAdminAccount_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "BugBountySeason" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyAdminRootSecurity" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "totpSecret" TEXT,
    "totpPendingSecret" TEXT
);

-- CreateTable
CREATE TABLE "BugBountyParticipant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantKey" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "birthDate" DATETIME,
    "passwordHash" TEXT,
    "userId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BugBountyParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyPasswordResetToken" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" DATETIME NOT NULL,
    "usedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyPasswordResetToken_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "BugBountyParticipant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyReportModerationLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reportId" TEXT NOT NULL,
    "fromStatus" TEXT NOT NULL,
    "toStatus" TEXT NOT NULL,
    "actorKind" TEXT NOT NULL,
    "actorAdminAccountId" TEXT,
    "actorLoginSnapshot" TEXT,
    "actorScopeKindSnapshot" TEXT,
    "rejectionComment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyReportModerationLog_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "BugBountyReport" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BugBountyReportModerationLog_actorAdminAccountId_fkey" FOREIGN KEY ("actorAdminAccountId") REFERENCES "BugBountyAdminAccount" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "seasonId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "questionnaire" TEXT,
    "attachments" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "awaitingReplyFromStatus" TEXT,
    "rejectionComment" TEXT,
    "reviewedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyReport_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "BugBountyParticipant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BugBountyReport_productId_fkey" FOREIGN KEY ("productId") REFERENCES "BugBountyProduct" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "BugBountyReport_seasonId_fkey" FOREIGN KEY ("seasonId") REFERENCES "BugBountySeason" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyReportThreadMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reportId" TEXT NOT NULL,
    "authorKind" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "attachments" TEXT,
    "actorAdminLoginSnapshot" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyReportThreadMessage_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "BugBountyReport" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyAttachmentBlob" (
    "fileId" TEXT NOT NULL PRIMARY KEY,
    "reportId" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyAttachmentBlob_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "BugBountyReport" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BugBountyAttachmentPart" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "uploadId" TEXT NOT NULL,
    "reportId" TEXT,
    "participantId" TEXT NOT NULL,
    "index" INTEGER NOT NULL,
    "totalParts" INTEGER NOT NULL,
    "mime" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "data" BLOB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BugBountyAttachmentPart_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "BugBountyReport" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "BugBountyAttachmentPart_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "BugBountyParticipant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuthRateLimitBucket" (
    "keyHash" TEXT NOT NULL PRIMARY KEY,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "blockedUntil" DATETIME,
    "blockWave" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyProduct_slug_key" ON "BugBountyProduct"("slug");

-- CreateIndex
CREATE INDEX "BugBountySeason_productId_startsAt_idx" ON "BugBountySeason"("productId", "startsAt");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountySeason_productId_slug_key" ON "BugBountySeason"("productId", "slug");

-- CreateIndex
CREATE INDEX "BugBountyMembership_participantId_idx" ON "BugBountyMembership"("participantId");

-- CreateIndex
CREATE INDEX "BugBountyMembership_seasonId_idx" ON "BugBountyMembership"("seasonId");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyMembership_seasonId_participantId_key" ON "BugBountyMembership"("seasonId", "participantId");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyAdminAccount_login_key" ON "BugBountyAdminAccount"("login");

-- CreateIndex
CREATE INDEX "BugBountyAdminAccount_productId_idx" ON "BugBountyAdminAccount"("productId");

-- CreateIndex
CREATE INDEX "BugBountyAdminAccount_seasonId_idx" ON "BugBountyAdminAccount"("seasonId");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyParticipant_participantKey_key" ON "BugBountyParticipant"("participantKey");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyParticipant_email_key" ON "BugBountyParticipant"("email");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyParticipant_userId_key" ON "BugBountyParticipant"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyPasswordResetToken_tokenHash_key" ON "BugBountyPasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "BugBountyPasswordResetToken_participantId_idx" ON "BugBountyPasswordResetToken"("participantId");

-- CreateIndex
CREATE INDEX "BugBountyPasswordResetToken_expiresAt_idx" ON "BugBountyPasswordResetToken"("expiresAt");

-- CreateIndex
CREATE INDEX "BugBountyPasswordResetToken_usedAt_idx" ON "BugBountyPasswordResetToken"("usedAt");

-- CreateIndex
CREATE INDEX "BugBountyReportModerationLog_reportId_createdAt_idx" ON "BugBountyReportModerationLog"("reportId", "createdAt");

-- CreateIndex
CREATE INDEX "BugBountyReport_participantId_idx" ON "BugBountyReport"("participantId");

-- CreateIndex
CREATE INDEX "BugBountyReport_createdAt_idx" ON "BugBountyReport"("createdAt");

-- CreateIndex
CREATE INDEX "BugBountyReport_status_idx" ON "BugBountyReport"("status");

-- CreateIndex
CREATE INDEX "BugBountyReport_productId_status_createdAt_idx" ON "BugBountyReport"("productId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "BugBountyReport_seasonId_status_createdAt_idx" ON "BugBountyReport"("seasonId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "BugBountyReportThreadMessage_reportId_createdAt_idx" ON "BugBountyReportThreadMessage"("reportId", "createdAt");

-- CreateIndex
CREATE INDEX "BugBountyAttachmentBlob_reportId_idx" ON "BugBountyAttachmentBlob"("reportId");

-- CreateIndex
CREATE INDEX "BugBountyAttachmentPart_reportId_idx" ON "BugBountyAttachmentPart"("reportId");

-- CreateIndex
CREATE INDEX "BugBountyAttachmentPart_uploadId_idx" ON "BugBountyAttachmentPart"("uploadId");

-- CreateIndex
CREATE INDEX "BugBountyAttachmentPart_participantId_createdAt_idx" ON "BugBountyAttachmentPart"("participantId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "BugBountyAttachmentPart_uploadId_index_key" ON "BugBountyAttachmentPart"("uploadId", "index");

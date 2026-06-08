-- BugBountyParticipant.displayName становится необязательным (NULL разрешён):
-- партнёры и другие пользователи могут регистрироваться без «Имени для турнирной таблицы».
-- Существующие данные (в т.ч. импортированные из finamcollabminiapp, где displayName всегда заполнен)
-- переносятся без потерь — это расширяющее изменение (NOT NULL -> NULL).
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_BugBountyParticipant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantKey" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "displayName" TEXT,
    "phone" TEXT NOT NULL,
    "birthDate" DATETIME,
    "passwordHash" TEXT,
    "userId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "BugBountyParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_BugBountyParticipant" ("id", "participantKey", "email", "displayName", "phone", "birthDate", "passwordHash", "userId", "createdAt", "updatedAt") SELECT "id", "participantKey", "email", "displayName", "phone", "birthDate", "passwordHash", "userId", "createdAt", "updatedAt" FROM "BugBountyParticipant";
DROP TABLE "BugBountyParticipant";
ALTER TABLE "new_BugBountyParticipant" RENAME TO "BugBountyParticipant";
CREATE UNIQUE INDEX "BugBountyParticipant_participantKey_key" ON "BugBountyParticipant"("participantKey");
CREATE UNIQUE INDEX "BugBountyParticipant_email_key" ON "BugBountyParticipant"("email");
CREATE UNIQUE INDEX "BugBountyParticipant_userId_key" ON "BugBountyParticipant"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

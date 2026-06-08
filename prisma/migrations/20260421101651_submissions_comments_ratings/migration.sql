-- CreateTable
CREATE TABLE "TopicComment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "topicId" TEXT,
    "postId" TEXT,
    "parentId" TEXT,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "downvotes" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "TopicComment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "TopicComment_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "TopicComment" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitionId" TEXT NOT NULL,
    "competitionTitle" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "userEmail" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "comment" TEXT,
    "repositoryUrl" TEXT,
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "fileContent" BLOB,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "score" INTEGER,
    "feedback" TEXT,
    "evaluatedBy" TEXT,
    "evaluatedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Submission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CompetitionRating" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "competitionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "hackathonRating" INTEGER NOT NULL,
    "toolsRating" INTEGER NOT NULL,
    "tasksRating" INTEGER NOT NULL,
    "originalityRating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CompetitionRating_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "TopicComment_topicId_idx" ON "TopicComment"("topicId");

-- CreateIndex
CREATE INDEX "TopicComment_postId_idx" ON "TopicComment"("postId");

-- CreateIndex
CREATE INDEX "TopicComment_parentId_idx" ON "TopicComment"("parentId");

-- CreateIndex
CREATE INDEX "Submission_competitionId_idx" ON "Submission"("competitionId");

-- CreateIndex
CREATE INDEX "Submission_userId_idx" ON "Submission"("userId");

-- CreateIndex
CREATE INDEX "Submission_status_idx" ON "Submission"("status");

-- CreateIndex
CREATE INDEX "Submission_evaluatedAt_idx" ON "Submission"("evaluatedAt");

-- CreateIndex
CREATE INDEX "CompetitionRating_competitionId_idx" ON "CompetitionRating"("competitionId");

-- CreateIndex
CREATE UNIQUE INDEX "CompetitionRating_competitionId_userId_key" ON "CompetitionRating"("competitionId", "userId");

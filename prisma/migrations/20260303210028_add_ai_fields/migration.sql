-- AlterTable
ALTER TABLE "Problem" ADD COLUMN     "aiContent" TEXT;

-- CreateTable
CREATE TABLE "AiAdvice" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "AiAdvice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AiAdvice_userId_idx" ON "AiAdvice"("userId");

-- AddForeignKey
ALTER TABLE "AiAdvice" ADD CONSTRAINT "AiAdvice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

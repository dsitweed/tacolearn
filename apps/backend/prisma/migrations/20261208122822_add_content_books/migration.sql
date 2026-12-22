-- CreateEnum
CREATE TYPE "ContentBookKind" AS ENUM ('VOCABULARY', 'KANJI', 'GRAMMAR', 'READING', 'PRACTICE');

-- AlterTable
ALTER TABLE "lessons" ADD COLUMN     "bookId" TEXT,
ADD COLUMN     "bookKind" "ContentBookKind",
ADD COLUMN     "bookTitle" TEXT;

-- AlterTable
ALTER TABLE "practice_sessions" ADD COLUMN     "lessonId" TEXT;

-- CreateIndex
CREATE INDEX "lessons_bookId_idx" ON "lessons"("bookId");

-- CreateIndex
CREATE INDEX "practice_sessions_lessonId_idx" ON "practice_sessions"("lessonId");

-- AddForeignKey
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "lessons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

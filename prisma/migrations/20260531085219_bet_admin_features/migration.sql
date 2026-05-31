/*
  Warnings:

  - You are about to drop the column `parentMatchId` on the `Match` table. All the data in the column will be lost.
  - You are about to drop the column `parentSlot` on the `Match` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "BetStatus" ADD VALUE 'CANCELLED';

-- AlterTable
ALTER TABLE "Bet" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "locked" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Match" DROP COLUMN "parentMatchId",
DROP COLUMN "parentSlot",
ADD COLUMN     "nextMatchId" TEXT,
ADD COLUMN     "nextSlot" INTEGER;

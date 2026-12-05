-- AlterTable
ALTER TABLE "ParishPriest" ADD COLUMN     "achievements" TEXT,
ADD COLUMN     "birthState" TEXT,
ADD COLUMN     "isCurrent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "termEndYear" INTEGER,
ADD COLUMN     "termStartYear" INTEGER;

-- CreateTable
CREATE TABLE "ParishPriestTimeline" (
    "id" TEXT NOT NULL,
    "priestId" TEXT NOT NULL,
    "startYear" INTEGER NOT NULL,
    "endYear" INTEGER,
    "parishName" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ParishPriestTimeline_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ParishPriestTimeline_priestId_idx" ON "ParishPriestTimeline"("priestId");

-- AddForeignKey
ALTER TABLE "ParishPriestTimeline" ADD CONSTRAINT "ParishPriestTimeline_priestId_fkey" FOREIGN KEY ("priestId") REFERENCES "ParishPriest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

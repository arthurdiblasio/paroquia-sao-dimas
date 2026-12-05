-- CreateTable
CREATE TABLE "ChurchHistoryAbout" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChurchHistoryAbout_pkey" PRIMARY KEY ("id")
);

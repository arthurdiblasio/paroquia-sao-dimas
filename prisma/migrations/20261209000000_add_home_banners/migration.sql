CREATE TABLE "HomeBanner" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "HomeBanner_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "HomeBanner_position_key" ON "HomeBanner"("position");

CREATE TABLE "ParishCalendarEvent" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ParishCalendarEvent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ParishCalendarEvent_startDate_endDate_idx"
    ON "ParishCalendarEvent"("startDate", "endDate");

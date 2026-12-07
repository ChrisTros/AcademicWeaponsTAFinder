-- AlterTable
ALTER TABLE "OfficeHour" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'active',
ADD COLUMN     "virtualLink" TEXT;

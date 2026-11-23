-- AlterEnum
ALTER TYPE "EmailType" ADD VALUE 'TWO_FACTOR_CODE';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "twoFactorCodeAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "twoFactorCodeExpiresAt" TIMESTAMP(3),
ADD COLUMN     "twoFactorCodeHash" TEXT,
ADD COLUMN     "twoFactorCodeSentAt" TIMESTAMP(3),
ADD COLUMN     "twoFactorEnabled" BOOLEAN NOT NULL DEFAULT false;

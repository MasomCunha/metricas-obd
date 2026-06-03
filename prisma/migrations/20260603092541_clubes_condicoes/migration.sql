-- AlterTable
ALTER TABLE "Inscricao" ADD COLUMN "chuva" BOOLEAN;
ALTER TABLE "Inscricao" ADD COLUMN "hora" INTEGER;
ALTER TABLE "Inscricao" ADD COLUMN "horario" TEXT;
ALTER TABLE "Inscricao" ADD COLUMN "temperatura" TEXT;

-- CreateTable
CREATE TABLE "Clube" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Binomio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cao" TEXT NOT NULL,
    "dono" TEXT NOT NULL,
    "classe" TEXT NOT NULL,
    "clubeId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Binomio_clubeId_fkey" FOREIGN KEY ("clubeId") REFERENCES "Clube" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Binomio" ("cao", "classe", "createdAt", "dono", "id") SELECT "cao", "classe", "createdAt", "dono", "id" FROM "Binomio";
DROP TABLE "Binomio";
ALTER TABLE "new_Binomio" RENAME TO "Binomio";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

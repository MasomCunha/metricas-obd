-- CreateTable
CREATE TABLE "Binomio" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cao" TEXT NOT NULL,
    "dono" TEXT NOT NULL,
    "classe" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Prova" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "local" TEXT,
    "data" DATETIME,
    "campoC3" TEXT NOT NULL DEFAULT '{"elementos":[]}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Juiz" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "provaId" TEXT NOT NULL,
    "nome" TEXT NOT NULL DEFAULT '',
    "ordem" INTEGER NOT NULL,
    CONSTRAINT "Juiz_provaId_fkey" FOREIGN KEY ("provaId") REFERENCES "Prova" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Inscricao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "provaId" TEXT NOT NULL,
    "binomioId" TEXT NOT NULL,
    CONSTRAINT "Inscricao_provaId_fkey" FOREIGN KEY ("provaId") REFERENCES "Prova" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Inscricao_binomioId_fkey" FOREIGN KEY ("binomioId") REFERENCES "Binomio" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Nota" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "inscricaoId" TEXT NOT NULL,
    "exercicio" INTEGER NOT NULL,
    "juizId" TEXT NOT NULL,
    "valor" REAL NOT NULL,
    CONSTRAINT "Nota_inscricaoId_fkey" FOREIGN KEY ("inscricaoId") REFERENCES "Inscricao" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Nota_juizId_fkey" FOREIGN KEY ("juizId") REFERENCES "Juiz" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Inscricao_provaId_binomioId_key" ON "Inscricao"("provaId", "binomioId");

-- CreateIndex
CREATE UNIQUE INDEX "Nota_inscricaoId_exercicio_juizId_key" ON "Nota"("inscricaoId", "exercicio", "juizId");

-- CreateTable
CREATE TABLE "Frente" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "objetivo" TEXT,
    "prazo" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'ATIVA',
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Frente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Atividade" (
    "id" TEXT NOT NULL,
    "frenteId" TEXT,
    "responsavelId" TEXT,
    "titulo" TEXT NOT NULL,
    "detalhe" TEXT,
    "dataInicio" TIMESTAMP(3),
    "data" TIMESTAMP(3),
    "feitaEm" TIMESTAMP(3),
    "feitaPorNome" TEXT,
    "resultado" TEXT,
    "repetirDias" INTEGER,
    "origemId" TEXT,
    "desdobradaDeId" TEXT,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoPorNome" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Atividade_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Atividade_responsavelId_feitaEm_data_idx" ON "Atividade"("responsavelId", "feitaEm", "data");

-- CreateIndex
CREATE INDEX "Atividade_frenteId_idx" ON "Atividade"("frenteId");

-- AddForeignKey
ALTER TABLE "Atividade" ADD CONSTRAINT "Atividade_frenteId_fkey" FOREIGN KEY ("frenteId") REFERENCES "Frente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Atividade" ADD CONSTRAINT "Atividade_responsavelId_fkey" FOREIGN KEY ("responsavelId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "Postagem" (
    "id" TEXT NOT NULL,
    "atividadeId" TEXT,
    "data" TIMESTAMP(3) NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "titulo" TEXT NOT NULL,
    "formato" TEXT NOT NULL DEFAULT 'FEED',
    "legenda" TEXT,
    "observacao" TEXT,
    "postadaEm" TIMESTAMP(3),
    "postadaPorNome" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoPorNome" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Postagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArquivoPostagem" (
    "id" TEXT NOT NULL,
    "postagemId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "pathname" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "tamanho" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArquivoPostagem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Postagem_ativo_data_idx" ON "Postagem"("ativo", "data");

-- CreateIndex
CREATE INDEX "Postagem_atividadeId_idx" ON "Postagem"("atividadeId");

-- CreateIndex
CREATE UNIQUE INDEX "ArquivoPostagem_pathname_key" ON "ArquivoPostagem"("pathname");

-- CreateIndex
CREATE INDEX "ArquivoPostagem_postagemId_ordem_idx" ON "ArquivoPostagem"("postagemId", "ordem");

-- AddForeignKey
ALTER TABLE "Postagem" ADD CONSTRAINT "Postagem_atividadeId_fkey" FOREIGN KEY ("atividadeId") REFERENCES "Atividade"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ArquivoPostagem" ADD CONSTRAINT "ArquivoPostagem_postagemId_fkey" FOREIGN KEY ("postagemId") REFERENCES "Postagem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

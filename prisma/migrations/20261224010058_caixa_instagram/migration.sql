-- CreateTable
CREATE TABLE "PostCaixa" (
    "id" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "titulo" TEXT NOT NULL,
    "formato" TEXT NOT NULL DEFAULT 'FEED',
    "legenda" TEXT NOT NULL,
    "rotuloIa" BOOLEAN NOT NULL DEFAULT false,
    "esperados" INTEGER NOT NULL DEFAULT 1,
    "aprovado" BOOLEAN NOT NULL DEFAULT false,
    "aprovadoEm" TIMESTAMP(3),
    "aprovadoPorNome" TEXT,
    "status" TEXT NOT NULL DEFAULT 'AGUARDANDO',
    "vaga" TEXT,
    "containerId" TEXT,
    "mediaId" TEXT,
    "permalink" TEXT,
    "erro" TEXT,
    "tentativas" INTEGER NOT NULL DEFAULT 0,
    "publicadoEm" TIMESTAMP(3),
    "comoSaiu" TEXT,
    "criadoPorNome" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PostCaixa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArquivoPostCaixa" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "pathname" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "tamanho" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArquivoPostCaixa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PostCaixa_vaga_key" ON "PostCaixa"("vaga");

-- CreateIndex
CREATE INDEX "PostCaixa_status_ordem_idx" ON "PostCaixa"("status", "ordem");

-- CreateIndex
CREATE UNIQUE INDEX "ArquivoPostCaixa_pathname_key" ON "ArquivoPostCaixa"("pathname");

-- CreateIndex
CREATE INDEX "ArquivoPostCaixa_postId_ordem_idx" ON "ArquivoPostCaixa"("postId", "ordem");

-- AddForeignKey
ALTER TABLE "ArquivoPostCaixa" ADD CONSTRAINT "ArquivoPostCaixa_postId_fkey" FOREIGN KEY ("postId") REFERENCES "PostCaixa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

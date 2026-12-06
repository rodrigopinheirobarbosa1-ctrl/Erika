-- CreateEnum
CREATE TYPE "OrigemMensagem" AS ENUM ('CHAT', 'CODE', 'USUARIO');

-- CreateTable
CREATE TABLE "MensagemPonte" (
    "id" TEXT NOT NULL,
    "origem" "OrigemMensagem" NOT NULL,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "lidaEm" TIMESTAMP(3),
    "postagemId" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MensagemPonte_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArquivoPonte" (
    "id" TEXT NOT NULL,
    "mensagemId" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "tamanho" INTEGER NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArquivoPonte_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MensagemPonte_criadoEm_idx" ON "MensagemPonte"("criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "ArquivoPonte_pathname_key" ON "ArquivoPonte"("pathname");

-- CreateIndex
CREATE INDEX "ArquivoPonte_mensagemId_idx" ON "ArquivoPonte"("mensagemId");

-- AddForeignKey
ALTER TABLE "ArquivoPonte" ADD CONSTRAINT "ArquivoPonte_mensagemId_fkey" FOREIGN KEY ("mensagemId") REFERENCES "MensagemPonte"("id") ON DELETE CASCADE ON UPDATE CASCADE;

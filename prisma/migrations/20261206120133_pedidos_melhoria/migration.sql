-- CreateEnum
CREATE TYPE "PrioridadePedido" AS ENUM ('QUANDO_DER', 'IMPORTANTE', 'URGENTE');

-- CreateEnum
CREATE TYPE "StatusPedido" AS ENUM ('NOVO', 'EM_ANALISE', 'EM_ANDAMENTO', 'FEITO', 'DESCARTADO');

-- CreateTable
CREATE TABLE "PedidoMelhoria" (
    "id" TEXT NOT NULL,
    "numero" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "pagina" TEXT NOT NULL,
    "hoje" TEXT NOT NULL,
    "desejado" TEXT NOT NULL,
    "prioridade" "PrioridadePedido" NOT NULL DEFAULT 'IMPORTANTE',
    "status" "StatusPedido" NOT NULL DEFAULT 'NOVO',
    "resposta" TEXT,
    "criadoPorId" TEXT,
    "criadoPorNome" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,
    "concluidoEm" TIMESTAMP(3),

    CONSTRAINT "PedidoMelhoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ArquivoPedido" (
    "id" TEXT NOT NULL,
    "pedidoId" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "tamanho" INTEGER NOT NULL,
    "ordem" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArquivoPedido_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PedidoMelhoria_numero_key" ON "PedidoMelhoria"("numero");

-- CreateIndex
CREATE INDEX "PedidoMelhoria_status_criadoEm_idx" ON "PedidoMelhoria"("status", "criadoEm");

-- CreateIndex
CREATE UNIQUE INDEX "ArquivoPedido_pathname_key" ON "ArquivoPedido"("pathname");

-- CreateIndex
CREATE INDEX "ArquivoPedido_pedidoId_idx" ON "ArquivoPedido"("pedidoId");

-- AddForeignKey
ALTER TABLE "ArquivoPedido" ADD CONSTRAINT "ArquivoPedido_pedidoId_fkey" FOREIGN KEY ("pedidoId") REFERENCES "PedidoMelhoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

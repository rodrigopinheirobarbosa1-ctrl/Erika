-- CreateEnum
CREATE TYPE "OrigemEntrevista" AS ENUM ('PSICOLOGA', 'PACIENTE');

-- CreateEnum
CREATE TYPE "StatusEntrevista" AS ENUM ('PENDENTE', 'RESPONDIDA', 'CANCELADA', 'DESCONSIDERADA');

-- AlterTable
ALTER TABLE "Paciente" ADD COLUMN     "entrevistaCadaSessoes" INTEGER NOT NULL DEFAULT 4;

-- CreateTable
CREATE TABLE "QueixaEvolucao" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "textoCripto" TEXT NOT NULL,
    "encerradaEm" TIMESTAMP(3),
    "criadaEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QueixaEvolucao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EntrevistaEvolucao" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "origem" "OrigemEntrevista" NOT NULL,
    "status" "StatusEntrevista" NOT NULL,
    "modeloVersao" INTEGER NOT NULL,
    "token" TEXT,
    "expiraEm" TIMESTAMP(3),
    "respostasCripto" TEXT,
    "respondidaEm" TIMESTAMP(3),
    "ip" TEXT,
    "motivoCripto" TEXT,
    "autorId" TEXT,
    "autorNome" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EntrevistaEvolucao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaterialQueixa" (
    "tipo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "atualizadoPor" TEXT NOT NULL,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialQueixa_pkey" PRIMARY KEY ("tipo")
);

-- CreateIndex
CREATE INDEX "QueixaEvolucao_pacienteId_idx" ON "QueixaEvolucao"("pacienteId");

-- CreateIndex
CREATE UNIQUE INDEX "EntrevistaEvolucao_token_key" ON "EntrevistaEvolucao"("token");

-- CreateIndex
CREATE INDEX "EntrevistaEvolucao_pacienteId_status_idx" ON "EntrevistaEvolucao"("pacienteId", "status");

-- AddForeignKey
ALTER TABLE "QueixaEvolucao" ADD CONSTRAINT "QueixaEvolucao_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EntrevistaEvolucao" ADD CONSTRAINT "EntrevistaEvolucao_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

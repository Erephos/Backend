CREATE TABLE "cuentas" (
    "id" BIGSERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "password" TEXT NOT NULL,
    "rol" VARCHAR(30) NOT NULL DEFAULT 'usuario',

    CONSTRAINT "cuentas_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "cuentas_email_key" ON "cuentas"("email");

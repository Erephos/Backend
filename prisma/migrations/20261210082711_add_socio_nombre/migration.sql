ALTER TABLE "socios" ADD COLUMN "nombre" VARCHAR(100);

UPDATE "socios"
SET "nombre" = 'Socio ' || "id"::text
WHERE "nombre" IS NULL;

ALTER TABLE "socios" ALTER COLUMN "nombre" SET NOT NULL;

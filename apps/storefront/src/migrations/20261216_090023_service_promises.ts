import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "payload"."enum_service_promises_items_icon" AS ENUM('delivery', 'returns', 'secure', 'support', 'measure', 'gift');
  CREATE TABLE "payload"."service_promises_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "payload"."enum_service_promises_items_icon" DEFAULT 'delivery' NOT NULL,
  	"title" varchar NOT NULL,
  	"detail" varchar NOT NULL,
  	"url" varchar
  );
  
  CREATE TABLE "payload"."service_promises" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload"."service_promises_items" ADD CONSTRAINT "service_promises_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "payload"."service_promises"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "service_promises_items_order_idx" ON "payload"."service_promises_items" USING btree ("_order");
  CREATE INDEX "service_promises_items_parent_id_idx" ON "payload"."service_promises_items" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "payload"."service_promises_items" CASCADE;
  DROP TABLE "payload"."service_promises" CASCADE;
  DROP TYPE "payload"."enum_service_promises_items_icon";`)
}

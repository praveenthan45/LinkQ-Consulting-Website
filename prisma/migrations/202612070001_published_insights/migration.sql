CREATE TABLE "published_insights" (
    "slug" VARCHAR(200) NOT NULL,
    "published_at" VARCHAR(10) NOT NULL,
    "article" JSONB NOT NULL,
    "cover_large" BYTEA,
    "cover_small" BYTEA,
    "source_url" VARCHAR(500),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "published_insights_pkey" PRIMARY KEY ("slug")
);

CREATE INDEX "published_insights_published_at_idx" ON "published_insights"("published_at");

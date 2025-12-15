-- Add image_url and year columns to media_items
ALTER TABLE media_items 
ADD COLUMN IF NOT EXISTS image_url TEXT,
ADD COLUMN IF NOT EXISTS year TEXT;

-- Migration 20251215214000_update_media_items.sql

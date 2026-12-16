-- Illustrative catalog prices for the public demo storefront.
-- The bakery can replace these values with its real menu at any time.
UPDATE products SET price_cents = 14900 WHERE id = 'bolo' AND price_cents IS NULL;
UPDATE products SET price_cents = 350 WHERE id = 'brigadeiro' AND price_cents IS NULL;
UPDATE products SET price_cents = 8900 WHERE id = 'torta' AND price_cents IS NULL;
UPDATE products SET price_cents = 450 WHERE id = 'doces' AND price_cents IS NULL;
UPDATE products SET price_cents = 12900 WHERE id = 'kit' AND price_cents IS NULL;
INSERT OR IGNORE INTO store_settings (key, value) VALUES ('delivery_fee_cents', '0');

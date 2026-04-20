USE ecotrash;

INSERT INTO categories (slug, name, color_hex, icon_emoji) VALUES
  ('plastico', 'Plastico', '#00C853', '♻️'),
  ('vidro', 'Vidro', '#00B8D4', '🍾'),
  ('papelao', 'Papelao', '#FFAB00', '📦'),
  ('pilhas', 'Pilhas e baterias', '#D50000', '🔋'),
  ('eletronicos', 'Eletronicos', '#651FFF', '💻'),
  ('oleo', 'Oleo de cozinha', '#FF6D00', '🍳'),
  ('texteis', 'Roupas e texteis', '#2962FF', '👕')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  color_hex = VALUES(color_hex),
  icon_emoji = VALUES(icon_emoji);

INSERT INTO users (name, email, password_hash, role)
VALUES ('Administrador EcoTrash', 'admin@ecotrash.app', '$2b$10$jZvp2m8x51VDH9nGx.E9IeY.sPRYDoONeWDHIr4UYh8NvQW9S19HK', 'admin')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  role = VALUES(role);

INSERT INTO collection_points
  (name, address, latitude, longitude, opening_hours, status, created_by)
VALUES
  ('ReciclaTech Centro', 'Rua das Flores, 123 - Sao Paulo', -23.5505200, -46.6333080, 'Seg-Sex 08:00-18:00', 'approved', 'admin')
ON DUPLICATE KEY UPDATE
  updated_at = CURRENT_TIMESTAMP;

INSERT IGNORE INTO point_categories (point_id, category_id)
SELECT p.id, c.id
FROM collection_points p
JOIN categories c ON c.slug IN ('eletronicos', 'pilhas')
WHERE p.name = 'ReciclaTech Centro';

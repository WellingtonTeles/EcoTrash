require("dotenv").config();
const { query, pool } = require("../src/db/pool");

async function hasColumn(table, column) {
  const result = await query(
    `
      SELECT COUNT(*) AS total
      FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = ?
        AND COLUMN_NAME = ?
    `,
    [table, column]
  );
  return Number(result.rows[0].total) > 0;
}

async function run() {
  try {
    console.log("[migrate-auth] iniciando...");
    await query(
      `
        CREATE TABLE IF NOT EXISTS users (
          id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          email VARCHAR(180) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          google_id VARCHAR(128) NULL UNIQUE,
          avatar_url VARCHAR(512) NULL,
          access_token TEXT NULL,
          refresh_token TEXT NULL,
          token_expires_at TIMESTAMP NULL,
          role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
          is_active TINYINT(1) NOT NULL DEFAULT 1,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          INDEX idx_users_role (role),
          INDEX idx_users_active (is_active)
        ) ENGINE=InnoDB
      `
    );
    await query(
      `
        CREATE TABLE IF NOT EXISTS audit_logs (
          id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          actor_user_id BIGINT UNSIGNED NULL,
          actor_email VARCHAR(180) NULL,
          action VARCHAR(80) NOT NULL,
          resource_type VARCHAR(60) NOT NULL,
          resource_id VARCHAR(80) NULL,
          details JSON NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_audit_action (action),
          INDEX idx_audit_resource (resource_type, resource_id),
          INDEX idx_audit_created_at (created_at),
          CONSTRAINT fk_audit_actor
            FOREIGN KEY (actor_user_id) REFERENCES users (id)
            ON DELETE SET NULL
        ) ENGINE=InnoDB
      `
    );

    if (!(await hasColumn("collection_points", "reviewed_by"))) {
      await query(`ALTER TABLE collection_points ADD COLUMN reviewed_by VARCHAR(80) NULL`);
      console.log("[migrate-auth] coluna reviewed_by adicionada.");
    }
    if (!(await hasColumn("collection_points", "reviewed_at"))) {
      await query(`ALTER TABLE collection_points ADD COLUMN reviewed_at TIMESTAMP NULL`);
      console.log("[migrate-auth] coluna reviewed_at adicionada.");
    }
    if (!(await hasColumn("users", "google_id"))) {
      await query(`ALTER TABLE users ADD COLUMN google_id VARCHAR(128) NULL UNIQUE`);
      console.log("[migrate-auth] coluna users.google_id adicionada.");
    }
    if (!(await hasColumn("users", "avatar_url"))) {
      await query(`ALTER TABLE users ADD COLUMN avatar_url VARCHAR(512) NULL`);
      console.log("[migrate-auth] coluna users.avatar_url adicionada.");
    }
    if (!(await hasColumn("users", "access_token"))) {
      await query(`ALTER TABLE users ADD COLUMN access_token TEXT NULL`);
      console.log("[migrate-auth] coluna users.access_token adicionada.");
    }
    if (!(await hasColumn("users", "refresh_token"))) {
      await query(`ALTER TABLE users ADD COLUMN refresh_token TEXT NULL`);
      console.log("[migrate-auth] coluna users.refresh_token adicionada.");
    }
    if (!(await hasColumn("users", "token_expires_at"))) {
      await query(`ALTER TABLE users ADD COLUMN token_expires_at TIMESTAMP NULL`);
      console.log("[migrate-auth] coluna users.token_expires_at adicionada.");
    }

    console.log("[migrate-auth] concluido com sucesso.");
  } catch (error) {
    console.error("[migrate-auth] erro:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();

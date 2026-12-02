-- Idempotent schema fixes for the members table.
-- Runs before data.sql (because defer-datasource-initialization=true).
-- Ensures programme_id is nullable and customer_id column exists.

-- 1. Make programme_id nullable (safe to re-run)
ALTER TABLE members MODIFY COLUMN programme_id VARCHAR(36) NULL;

-- 2. Ensure customer_id column exists
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'members' AND COLUMN_NAME = 'customer_id');
SET @sql = IF(@col_exists = 0,
  'ALTER TABLE members ADD COLUMN customer_id VARCHAR(60) NULL AFTER member_id',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 3. Drop old unique constraint on (programme_id, phone) if it exists
SET @idx_exists = (SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'members'
    AND INDEX_NAME = 'programme_id' AND NON_UNIQUE = 0
    AND COLUMN_NAME IN ('programme_id','phone')
  GROUP BY INDEX_NAME HAVING COUNT(*) = 2);
SET @sql = IF(@idx_exists IS NOT NULL,
  'ALTER TABLE members DROP INDEX programme_id',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 4. Drop old dob / pan columns if they exist (cleanup)
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'members' AND COLUMN_NAME = 'dob');
SET @sql = IF(@col_exists > 0, 'ALTER TABLE members DROP COLUMN dob', 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'members' AND COLUMN_NAME = 'pan');
SET @sql = IF(@col_exists > 0, 'ALTER TABLE members DROP COLUMN pan', 'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 5. Backfill empty / NULL customer_id with unique generated values
--    (Must happen BEFORE adding the UNIQUE constraint)
UPDATE members
   SET customer_id = CONCAT('CUST-BF-', LPAD(FLOOR(RAND() * 1000000), 6, '0'))
 WHERE customer_id IS NULL OR customer_id = '';

-- 6. Add unique index on customer_id (only if not already there)
SET @idx_exists = (SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'members'
    AND INDEX_NAME = 'UK_member_customer_id' AND NON_UNIQUE = 0);
SET @sql = IF(@idx_exists = 0,
  'ALTER TABLE members ADD CONSTRAINT UK_member_customer_id UNIQUE (customer_id)',
  'SELECT 1');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

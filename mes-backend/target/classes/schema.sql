-- ============================================================
-- MES 사내 생산현황 시스템 - MySQL DDL (ERD 기반)
-- 실행 순서: schema.sql 전체를 root 계정으로 실행
-- ============================================================

-- 데이터베이스 & 계정 생성
CREATE DATABASE IF NOT EXISTS mes_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'mes_user'@'localhost' IDENTIFIED BY 'mes_password';
GRANT ALL PRIVILEGES ON mes_db.* TO 'mes_user'@'localhost';
FLUSH PRIVILEGES;

USE mes_db;

-- ============================================================
-- 1. users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(50)  NOT NULL UNIQUE        COMMENT '로그인 아이디',
    password    VARCHAR(255) NOT NULL               COMMENT 'BCrypt 암호화 비밀번호',
    role        VARCHAR(20)  NOT NULL               COMMENT 'ADMIN | LINE_WORKER',
    line_number TINYINT      NULL                   COMMENT '담당 라인 번호 1~6 (ADMIN은 NULL)',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_role        CHECK (role IN ('ADMIN', 'LINE_WORKER')),
    CONSTRAINT chk_line_number CHECK (line_number IS NULL OR line_number BETWEEN 1 AND 6)
) COMMENT='사용자 계정';

-- ============================================================
-- 2. lines
-- ============================================================
CREATE TABLE IF NOT EXISTS `lines` (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    line_number TINYINT      NOT NULL UNIQUE        COMMENT '라인 번호 1~6',
    line_name   VARCHAR(50)  NOT NULL               COMMENT '라인 명칭',
    CONSTRAINT chk_lines_number CHECK (line_number BETWEEN 1 AND 6)
) COMMENT='생산 라인 정보';

-- ============================================================
-- 3. orders (발주)
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
    id          BIGINT        AUTO_INCREMENT PRIMARY KEY,
    line_id     BIGINT        NOT NULL               COMMENT '담당 라인 FK',
    company     VARCHAR(100)  NOT NULL               COMMENT '발주 고객사',
    model       VARCHAR(100)  NOT NULL               COMMENT '모델명',
    part_no     VARCHAR(50)   NOT NULL               COMMENT '부품번호',
    quantity    INT           NOT NULL               COMMENT '발주 수량',
    due_date    DATE          NOT NULL               COMMENT '납기일',
    std_doc     VARCHAR(255)  NULL                   COMMENT '작업표준서 파일경로 (선택)',
    status      VARCHAR(10)   NOT NULL DEFAULT 'TODO' COMMENT 'TODO | DONE',
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_line FOREIGN KEY (line_id) REFERENCES `lines`(id),
    CONSTRAINT chk_order_status CHECK (status IN ('TODO', 'DONE')),
    INDEX idx_orders_line   (line_id),
    INDEX idx_orders_status (status),
    INDEX idx_orders_due    (due_date)
) COMMENT='발주 현황';

-- ============================================================
-- 4. production_logs (생산 완료 로그)
-- ============================================================
CREATE TABLE IF NOT EXISTS production_logs (
    id            BIGINT   AUTO_INCREMENT PRIMARY KEY,
    order_id      BIGINT   NOT NULL               COMMENT '완료된 발주 FK',
    completed_by  BIGINT   NOT NULL               COMMENT '완료 처리한 사용자 FK',
    completed_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prodlog_order FOREIGN KEY (order_id)     REFERENCES orders(id),
    CONSTRAINT fk_prodlog_user  FOREIGN KEY (completed_by) REFERENCES users(id),
    INDEX idx_prodlog_order (order_id)
) COMMENT='생산 완료 실적';

-- ============================================================
-- 5. defects (불량 기록)
-- ============================================================
CREATE TABLE IF NOT EXISTS defects (
    id          BIGINT      AUTO_INCREMENT PRIMARY KEY,
    order_id    BIGINT      NOT NULL               COMMENT '발주 FK',
    line_id     BIGINT      NOT NULL               COMMENT '라인 FK',
    defect_type VARCHAR(30) NOT NULL               COMMENT '불량 유형',
    defect_qty  INT         NOT NULL               COMMENT '불량 수량',
    recorded_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    recorded_by BIGINT      NOT NULL               COMMENT '기록한 사용자 FK',
    CONSTRAINT fk_defect_order FOREIGN KEY (order_id)    REFERENCES orders(id),
    CONSTRAINT fk_defect_line  FOREIGN KEY (line_id)     REFERENCES `lines`(id),
    CONSTRAINT fk_defect_user  FOREIGN KEY (recorded_by) REFERENCES users(id),
    CONSTRAINT chk_defect_type CHECK (defect_type IN (
        '치수불량', '외관불량', '크랙', '버(Burr)', '미가공', '재질불량'
    )),
    INDEX idx_defect_order (order_id),
    INDEX idx_defect_line  (line_id)
) COMMENT='불량 기록';

-- ============================================================
-- 6. work_standards (작업표준서)
-- ============================================================
CREATE TABLE IF NOT EXISTS work_standards (
    id          BIGINT       AUTO_INCREMENT PRIMARY KEY,
    part_no     VARCHAR(50)  NOT NULL UNIQUE        COMMENT '부품번호 (orders.part_no와 1:1)',
    file_path   VARCHAR(255) NOT NULL               COMMENT 'PDF 파일 저장 경로',
    uploaded_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ws_part_no (part_no)
) COMMENT='작업표준서 (부품번호:PDF 1:1)';

-- ============================================================
-- 초기 데이터
-- ============================================================

-- 라인 정보 (1~6번)
INSERT INTO `lines` (line_number, line_name) VALUES
(1, '1번 라인'),
(2, '2번 라인'),
(3, '3번 라인'),
(4, '4번 라인'),
(5, '5번 라인'),
(6, '6번 라인')
ON DUPLICATE KEY UPDATE line_name = VALUES(line_name);

-- 사용자 계정 (비밀번호: admin1234 → BCrypt)
-- BCrypt 해시: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
INSERT INTO users (username, password, role, line_number) VALUES
-- 관리자 (라인 없음)
('admin',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN',       NULL),
-- 라인별 작업자
('worker1', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'LINE_WORKER', 1),
('worker2', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'LINE_WORKER', 2),
('worker3', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'LINE_WORKER', 3),
('worker4', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'LINE_WORKER', 4),
('worker5', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'LINE_WORKER', 5),
('worker6', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'LINE_WORKER', 6)
ON DUPLICATE KEY UPDATE role = VALUES(role), line_number = VALUES(line_number);

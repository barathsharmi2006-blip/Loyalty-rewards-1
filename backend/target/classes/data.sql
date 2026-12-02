-- Seeding initial sample data for Loyalty & Rewards Program Management System in MySQL

-- 1. Programme Configuration
INSERT IGNORE INTO programmes (programme_id, tenant_id, name, earn_rate, redemption_rate, expiry_months, status, version, created_at)
VALUES ('11111111-1111-1111-1111-111111111111', '10000000-0000-0000-0000-000000000001', 'Global Retail Rewards', 0.2000, 0.0500, 12, 'ACTIVE', 3, NOW());

-- 2. Tiers (Bronze, Silver, Gold, Platinum)
INSERT IGNORE INTO tiers (tier_id, programme_id, name, level, entry_points, benefits, protection_months)
VALUES 
('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111111', 'Bronze', 1, 0, 'Standard earning rate', 12),
('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111111', 'Silver', 2, 1000, '10% bonus points', 12),
('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111111', 'Gold', 3, 5000, '20% bonus points, free shipping', 12),
('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111111', 'Platinum', 4, 15000, '50% bonus points, VIP support', 12);

-- 3. Initial Sample Member matching UI screens: Riya Mehta (Gold Member)
INSERT IGNORE INTO members (member_id, customer_id, programme_id, phone, email, name, tier_id, current_balance, enrolled_at, last_earn_at)
VALUES 
('55555555-5555-5555-5555-555555555555', 'CUST-100001', '11111111-1111-1111-1111-111111111111', '+919876543210', 'riya.mehta@example.com', 'Riya Mehta', '22222222-2222-2222-2222-222222222203', 12480, '2023-03-01 10:00:00', NOW());

-- 4. Rewards Catalogue matching UI design screen (Amazon voucher, Spa day, Cashback UPI, NGO donation)
INSERT IGNORE INTO rewards_catalogue (reward_id, programme_id, name, category, points_cost, min_tier_level, stock, is_active)
VALUES
('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111111', 'INR 500 Amazon e-gift card', 'GIFT_CARD', 5000, 1, 100, true),
('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111111', 'Spa day experience', 'EXPERIENCE', 15000, 3, 10, true),
('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111111', 'Cashback to UPI (100 pts = INR 5)', 'CASHBACK', 100, 1, NULL, true),
('33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111111', 'Donate to NGO', 'CHARITY', 2000, 1, NULL, true);

-- 5. Coalition Partners matching UI screen (UrbanCafe & FitZone)
INSERT IGNORE INTO coalition_partners (partner_id, programme_id, partner_name, earn_exchange_rate, redeem_exchange_rate, api_endpoint, is_active)
VALUES
('44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111111', 'UrbanCafe', 1.0000, 1.0000, 'https://api.urbancafe.com/v1', true),
('44444444-4444-4444-4444-444444444402', '11111111-1111-1111-1111-111111111111', 'FitZone', 0.8000, 0.8000, 'https://api.fitzone.com/v1', true);

-- 6. Active Gamification Challenges matching UI screen
INSERT IGNORE INTO challenges (challenge_id, programme_id, name, type, criteria, bonus_points, start_at, end_at, status)
VALUES
('66666666-6666-6666-6666-666666666601', '11111111-1111-1111-1111-111111111111', 'Shop 3 times in July', 'PURCHASE_COUNT', '{"required_purchases": 3}', 500, '2026-07-01 00:00:00', '2026-07-31 23:59:59', 'ACTIVE'),
('66666666-6666-6666-6666-666666666602', '11111111-1111-1111-1111-111111111111', '7-day purchase streak', 'STREAK', '{"streak_days": 7}', 1000, '2026-07-01 00:00:00', '2026-08-31 23:59:59', 'ACTIVE');

-- 7. Recent Ledger entries matching Support Console UI screen
INSERT IGNORE INTO points_ledger (ledger_id, member_id, programme_id, event_type, points, reference_id, earn_date, created_at)
VALUES
('77777777-7777-7777-7777-777777777701', '55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'EARN', 240, 'TXN_JUL15', '2026-07-15', NOW()),
('77777777-7777-7777-7777-777777777702', '55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'REDEEM', -5000, 'RED_GIFTCARD_JUL10', '2026-07-10', NOW()),
('77777777-7777-7777-7777-777777777703', '55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'EARN', 200, 'REF_JUL02', '2026-07-02', NOW());

-- 8. Badges Earned matching UI screen
INSERT IGNORE INTO member_badges (badge_id, member_id, badge_type, earned_at, is_featured)
VALUES
('88888888-8888-8888-8888-888888888801', '55555555-5555-5555-5555-555555555555', 'First buy', NOW(), true),
('88888888-8888-8888-8888-888888888802', '55555555-5555-5555-5555-555555555555', '6mo anniv', NOW(), true),
('88888888-8888-8888-8888-888888888803', '55555555-5555-5555-5555-555555555555', '7-day streak', NOW(), true),
('88888888-8888-8888-8888-888888888804', '55555555-5555-5555-5555-555555555555', '10K spend', NOW(), true);

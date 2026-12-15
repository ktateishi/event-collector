-- Supabase Security Advisor指摘対応（rls_disabled_in_public, 2026-12-16）
--
-- 0004で追加した excluded_examples だけRLSの有効化が漏れており、anon/publicキーを
-- 知っていれば誰でも読み書き・削除できる状態だった。
-- 0001の設計方針どおり、RLSを有効化しポリシーは追加しない（=default deny）。
-- アプリはサーバー側でservice_roleキー（RLSをバイパス）を使うため動作への影響はない。
alter table excluded_examples enable row level security;

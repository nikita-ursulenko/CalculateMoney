## Сброс пароля для sovsem1977@gmail.com

1. Создать одноразовую edge-функцию `supabase/functions/reset-user-password/index.ts`, которая:
   - Использует `SUPABASE_SERVICE_ROLE_KEY` для админ-клиента.
   - Вызывает `supabase.auth.admin.updateUserById('4a5e77e1-2ff7-4285-b294-0658730eeade', { password: 'admin123' })`.
   - Защищена секретным заголовком `x-reset-token` со значением из секрета `RESET_TOKEN` (чтобы никто посторонний не дёрнул).
2. Задеплоить функцию.
3. Вызвать её один раз через `curl_edge_functions`.
4. Удалить папку функции и секрет `RESET_TOKEN`, чтобы не оставлять следов.
5. Войти на `/auth` как `sovsem1977@gmail.com` / `admin123`.

После — рекомендую сменить пароль на свой через UI (или сделать страницу «Забыли пароль»).
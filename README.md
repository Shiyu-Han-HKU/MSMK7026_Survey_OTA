# MSMK7026 Travel Planning & Booking Survey

在线问卷、实时仪表盘与答卷管理后台。题目以 `Survey.docx` 为准，统计口径以 `Travel_Dashboard.md` 为准。现有文档未被改写。

## 本地运行

```bash
npm install
cp .env.example .env.local
# 填入 VITE_SUPABASE_URL 与 VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

## 数据库初始化

1. 在 Supabase SQL Editor 执行 `supabase/init.sql`
2. 再执行 `supabase/seed_historical.sql`，原样导入 30 份历史答卷
3. 在 Authentication 中创建两个用户，或在本地提供 secret key 后运行：

```bash
export SUPABASE_SECRET_KEY=...
export DASHBOARD_PASSWORD=...
export ADMIN_PASSWORD=...
node scripts/bootstrap-auth.mjs
```

4. 将两个用户的 UUID 写入 `public.staff_roles`

历史数据来自 `data/Survey_Respondent_Matrix.xlsx`。导入时不拆分 `Q1_Booking_AI_Assistant`，不补造个人答卷。

## GitHub Pages

仓库 Settings → Pages 选择 GitHub Actions。工作流会使用前端可公开的 Supabase URL、publishable key 和登录邮箱；如已配置同名 Actions secrets，则优先使用 secrets。

公开地址预期为：

`https://shiyu-han-hku.github.io/MSMK7026_Survey_OTA/`

# Kilno：极简冷启动测品独立站（月费固定 $0）

单品高转化落地页 + PayPal 收款 + Supabase 订单库 + Resend 事务邮件，部署在 Cloudflare Pages。

| 层 | 选型 | 免费额度 |
|---|---|---|
| 前端商城 | Next.js 15（App Router）→ Cloudflare Pages | 请求数不限，自带 SSL 和全球 CDN |
| 收款 | **PayPal Orders v2 API + Smart Buttons**（PayPal 余额、Pay Later、Venmo、信用卡/借记卡，买家无需 PayPal 账户） | 无月费，按笔收手续费 |
| 订单库 | Supabase Free（PostgreSQL 500MB） | $0 |
| 邮件 | Resend Free + React Email 模板 | 每月 3,000 封，每天 100 封 |

> 后端 API 是 Next.js Route Handlers，用 `runtime = "edge"` 跑在 Cloudflare Workers 上（用 TypeScript/JS 写，接口和 Node 一样）。PayPal 调用全部走 `fetch`，不依赖 Node SDK。

## 支付流程

```
浏览器 ──点击 PayPal 按钮──▶ POST /api/orders              （服务端按 lib/product.ts 算价，向 PayPal 建单）
        ◀── orderID ──
        ──买家在 PayPal 弹窗里付款──
        ──onApprove──▶ POST /api/orders/:id/capture        （扣款 → 写入 Supabase → 用 Resend 发确认邮件）
        ──跳转──▶ /thank-you?order=:id

PayPal ──Webhook──▶ POST /api/paypal/webhook               （验签 + 幂等处理：补录订单，更新退款/拒付状态）
你     ──curl──▶   POST /api/admin/ship                     （标记已发货，把物流单号同步到 PayPal，发物流邮件）
```

确认邮件只发一次：capture 接口和 webhook 谁先到谁发，靠数据库里的原子更新来保证。

## 目录结构

```
app/
  page.tsx                         单品落地页
  thank-you/page.tsx               支付成功页
  policies/page.tsx                配送 / 退货 / 隐私政策（PayPal 审核需要）
  api/orders/route.ts              创建 PayPal 订单
  api/orders/[orderId]/capture/    扣款
  api/paypal/webhook/route.ts      PayPal Webhook
  api/admin/ship/route.ts          发货接口
components/   BuyBox（PayPal 按钮）、Gallery、StickyBar
lib/          product.ts（商品和价格）、paypal.ts、supabase.ts、email.ts、orders.ts
emails/       React Email 模板：OrderConfirmation、ShippingNotification
supabase/schema.sql
```

**换商品**：改 `lib/product.ts`，再把图片替换到 `public/images/`，页面文案在 `app/page.tsx`。

---

## 上线步骤（1–2 天）

### 1. Supabase
1. 在 https://supabase.com 新建项目。
2. 打开 SQL Editor，粘贴 `supabase/schema.sql` 并运行。
3. 到 Project Settings → API，复制 `Project URL` 和 `service_role` key。

### 2. PayPal
1. 打开 https://developer.paypal.com/dashboard/applications，建一个 App（先用 **Sandbox**）。
2. 复制 Client ID 和 Secret。
3. 等站点部署好后，在 App 里点 **Add Webhook**：
   - URL：`https://你的域名/api/paypal/webhook`
   - 事件：`PAYMENT.CAPTURE.COMPLETED`、`PAYMENT.CAPTURE.PENDING`、`PAYMENT.CAPTURE.DENIED`、`PAYMENT.CAPTURE.REFUNDED`、`PAYMENT.CAPTURE.REVERSED`
   - 复制生成的 **Webhook ID**。
4. 正式上线：切到 Live 模式，换成 Live 的凭据并重新建 webhook，再把 `PAYPAL_ENV` 设为 `live`。

### 3. Resend
1. 在 https://resend.com 验证你的发信域名（按提示在 Cloudflare DNS 里加记录）。
2. 创建 API Key。测试阶段可以先用 `onboarding@resend.dev` 作为发件人（只能发给你自己的邮箱）。

### 4. 本地运行
```bash
npm install
cp .env.example .env.local   # 填入上面拿到的值
npm run dev                  # http://localhost:3000
```
Sandbox 测试账号在 developer.paypal.com → Testing Tools → Sandbox Accounts。

### 5. 部署到 Cloudflare Pages
**方式 A：连接 Git（推荐）**
1. 把代码推到 GitHub。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git。
3. Framework preset 选 **Next.js**，Build command 填 `npx @cloudflare/next-on-pages`，Output 填 `.vercel/output/static`。
4. Settings → Variables and Secrets：把 `.env.example` 里的变量全部加上（`PAYPAL_CLIENT_SECRET`、`SUPABASE_SERVICE_ROLE_KEY`、`RESEND_API_KEY`、`ADMIN_TOKEN` 设为 Secret）。
5. Settings → Runtime → Compatibility flags：加 `nodejs_compat`。
6. 绑定自定义域名后，SSL 和 CDN 自动生效。

**方式 B：命令行**
```bash
npx wrangler login
npm run deploy
```

> `NEXT_PUBLIC_PAYPAL_CLIENT_ID` 和 `NEXT_PUBLIC_SITE_URL` 是在**构建时**写进前端代码的，修改后要重新部署才会生效。

### 6. 发货与物流邮件
```bash
curl -X POST https://你的域名/api/admin/ship \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"paypalOrderId":"5O190127TN364715T","carrier":"USPS","trackingNumber":"9400111899223456789012","trackingUrl":"https://tools.usps.com/go/TrackConfirmAction?tLabels=9400111899223456789012"}'
```
订单列表直接在 Supabase 的 Table Editor 里看 `orders` 表。

## 安全设计
- 价格只在服务端计算，前端传来的金额一律不用。
- Webhook 先调 PayPal 的 `verify-webhook-signature` 验签，再用 `webhook_events` 表去重。
- Supabase 表开启了 RLS 且没有公开策略，只有服务端的 service_role 能读写。
- 扣款请求带 `PayPal-Request-Id`，重复请求不会重复扣款。

## 上线前检查
- [ ] 把 `app/policies/page.tsx` 和页脚里的联系邮箱换成你自己的
- [ ] 评价和评分数据换成真实内容（虚构评价违反 FTC 规定和 PayPal 政策）
- [ ] 用 Sandbox 跑通一次完整流程：下单 → 收到确认邮件 → 调发货接口 → 收到物流邮件
- [ ] 切换到 Live 凭据，`PAYPAL_ENV=live`

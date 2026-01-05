# Production Environment Variables

This document lists all environment variables required for deploying the Milk Tea Platform to production.

## 🔐 Database & Cache

### `DATABASE_URL` (Required)
**Description:** MySQL/TiDB connection string for the main database  
**Format:** `mysql://username:password@host:port/database?ssl=true`  
**Example:** `mysql://admin:SecurePass123@db.example.com:3306/milktea_prod?ssl=true`  
**Notes:**
- Must use SSL in production
- Ensure connection pooling is configured
- Recommended: Use managed database service (AWS RDS, TiDB Cloud, etc.)

### `REDIS_URL` (Required)
**Description:** Redis connection string for cart persistence and session storage  
**Format:** `redis://username:password@host:port`  
**Example:** `redis://default:RedisPass456@redis.example.com:6379`  
**Notes:**
- Used for cart persistence (24-48h TTL)
- Recommended: Use managed Redis service (AWS ElastiCache, Redis Cloud, etc.)
- Enable persistence (AOF or RDB) for data durability

---

## 🔑 Authentication & Security

### `JWT_SECRET` (Required)
**Description:** Secret key for signing JWT session tokens  
**Format:** Random string (minimum 32 characters)  
**Example:** `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6`  
**Notes:**
- Generate using: `openssl rand -hex 32`
- Never commit to version control
- Rotate periodically for security

### `OAUTH_SERVER_URL` (Auto-injected by Manus)
**Description:** Manus OAuth backend base URL  
**Default:** `https://api.manus.im`  
**Notes:** Automatically provided by Manus platform

### `VITE_OAUTH_PORTAL_URL` (Auto-injected by Manus)
**Description:** Manus login portal URL for frontend  
**Default:** `https://auth.manus.im`  
**Notes:** Automatically provided by Manus platform

---

## 💳 Payment Gateways

### `TINKOFF_TERMINAL_KEY` (Required for Tinkoff)
**Description:** Tinkoff payment gateway terminal key  
**Format:** Alphanumeric string provided by Tinkoff  
**Example:** `TinkoffBankTest`  
**Notes:**
- Obtain from Tinkoff merchant dashboard
- Different keys for test/production environments

### `TINKOFF_SECRET_KEY` (Required for Tinkoff)
**Description:** Tinkoff payment gateway secret key  
**Format:** Alphanumeric string provided by Tinkoff  
**Example:** `TinkoffSecretKey123`  
**Notes:**
- Never expose in frontend code
- Used for signature verification

### `YOOKASSA_SHOP_ID` (Required for Yookassa)
**Description:** Yookassa shop identifier  
**Format:** Numeric string provided by Yookassa  
**Example:** `123456`  
**Notes:**
- Obtain from Yookassa merchant dashboard

### `YOOKASSA_SECRET_KEY` (Required for Yookassa)
**Description:** Yookassa API secret key  
**Format:** String provided by Yookassa  
**Example:** `live_abcdefghijklmnopqrstuvwxyz123456`  
**Notes:**
- Use `test_` prefix for sandbox, `live_` for production

### `SBERBANK_USERNAME` (Required for Sberbank)
**Description:** Sberbank payment gateway username  
**Format:** String provided by Sberbank  
**Example:** `merchant_api_user`

### `SBERBANK_PASSWORD` (Required for Sberbank)
**Description:** Sberbank payment gateway password  
**Format:** String provided by Sberbank  
**Example:** `SecurePassword789`

---

## 🍵 IIKO POS Integration

### `IIKO_API_LOGIN` (Required)
**Description:** IIKO API login username  
**Format:** String provided by IIKO  
**Example:** `iiko_api_user`  
**Notes:**
- Obtain from IIKO account manager
- Different credentials for test/production

### `IIKO_API_PASSWORD` (Required)
**Description:** IIKO API password  
**Format:** String provided by IIKO  
**Example:** `IIKOSecurePass123`

### `IIKO_ORGANIZATION_ID` (Required)
**Description:** IIKO organization identifier  
**Format:** UUID provided by IIKO  
**Example:** `12345678-1234-1234-1234-123456789012`  
**Notes:**
- Unique per restaurant chain
- Find in IIKO admin panel

### `IIKO_API_BASE_URL` (Required)
**Description:** IIKO API base URL  
**Format:** URL  
**Example:** `https://api-ru.iiko.services`  
**Notes:**
- Use region-specific endpoint (ru, eu, etc.)

---

## 🌍 CDN & Storage

### `S3_BUCKET_NAME` (Auto-configured by Manus)
**Description:** S3 bucket name for file storage  
**Notes:** Automatically configured by Manus platform

### `S3_REGION` (Auto-configured by Manus)
**Description:** S3 bucket region  
**Notes:** Automatically configured by Manus platform

### `S3_ACCESS_KEY_ID` (Auto-configured by Manus)
**Description:** S3 access key ID  
**Notes:** Automatically configured by Manus platform

### `S3_SECRET_ACCESS_KEY` (Auto-configured by Manus)
**Description:** S3 secret access key  
**Notes:** Automatically configured by Manus platform

### `CDN_BASE_URL` (Optional)
**Description:** CDN base URL for serving static assets in Russia/CIS  
**Format:** URL  
**Example:** `https://cdn.milktea.ru`  
**Notes:**
- Recommended for Russia/CIS optimization
- Use CloudFlare, Fastly, or local CDN provider

---

## 📧 Notifications & Messaging

### `SMTP_HOST` (Optional)
**Description:** SMTP server hostname for email notifications  
**Format:** Hostname  
**Example:** `smtp.gmail.com`

### `SMTP_PORT` (Optional)
**Description:** SMTP server port  
**Format:** Number  
**Example:** `587`

### `SMTP_USER` (Optional)
**Description:** SMTP authentication username  
**Format:** Email address  
**Example:** `notifications@milktea.com`

### `SMTP_PASSWORD` (Optional)
**Description:** SMTP authentication password  
**Format:** String  
**Example:** `EmailPassword123`

### `TELEGRAM_BOT_TOKEN` (Optional)
**Description:** Telegram bot token for order notifications  
**Format:** String from BotFather  
**Example:** `123456789:ABCdefGHIjklMNOpqrsTUVwxyz`  
**Notes:**
- Obtain from @BotFather on Telegram
- Used for admin notifications

---

## 🎯 Application Settings

### `VITE_APP_TITLE` (Auto-configured by Manus)
**Description:** Application title displayed in browser  
**Default:** `Milk Tea Platform - Multi-Tenant Ordering System`

### `VITE_APP_LOGO` (Auto-configured by Manus)
**Description:** Application logo URL  
**Notes:** Managed via Manus admin panel

### `NODE_ENV` (Required)
**Description:** Node.js environment mode  
**Format:** `production` | `development` | `test`  
**Example:** `production`  
**Notes:**
- Must be `production` for production deployment
- Affects logging, error handling, and optimizations

### `PORT` (Optional)
**Description:** Server port number  
**Format:** Number  
**Default:** `3000`  
**Example:** `8080`

---

## 📊 Analytics & Monitoring

### `VITE_ANALYTICS_WEBSITE_ID` (Auto-configured by Manus)
**Description:** Analytics website identifier  
**Notes:** Automatically configured by Manus platform

### `VITE_ANALYTICS_ENDPOINT` (Auto-configured by Manus)
**Description:** Analytics endpoint URL  
**Notes:** Automatically configured by Manus platform

### `SENTRY_DSN` (Optional)
**Description:** Sentry error tracking DSN  
**Format:** URL  
**Example:** `https://abc123@o123456.ingest.sentry.io/123456`  
**Notes:**
- Recommended for production error monitoring
- Sign up at sentry.io

---

## 🔧 Advanced Configuration

### `POINTS_EARNING_RATIO` (Optional)
**Description:** Base points earning ratio (1 point per X rubles)  
**Format:** Number  
**Default:** `10`  
**Example:** `10` (means 1 point per 10 rubles spent)  
**Notes:**
- Configurable via admin panel
- Affected by tier multipliers (Bronze 1x, Silver 1.5x, Gold 2x)

### `DELIVERY_FEE` (Optional)
**Description:** Default delivery fee in rubles  
**Format:** Number  
**Default:** `10`  
**Example:** `15`

### `ORDER_SEQUENCE_RESET_TIME` (Optional)
**Description:** Time to reset daily order sequence (24h format)  
**Format:** `HH:MM`  
**Default:** `00:00`  
**Example:** `03:00` (3 AM)

---

## 🚀 Deployment Checklist

Before deploying to production, ensure:

- [ ] All **Required** environment variables are set
- [ ] Database connection uses SSL
- [ ] Redis persistence is enabled
- [ ] Payment gateway credentials are for production (not test)
- [ ] IIKO credentials are for production environment
- [ ] JWT_SECRET is strong and unique (minimum 32 characters)
- [ ] CDN is configured for Russia/CIS if targeting that region
- [ ] Error monitoring (Sentry) is configured
- [ ] Backup strategy is in place for database and Redis
- [ ] SSL certificates are valid and auto-renewing
- [ ] Rate limiting is configured for API endpoints
- [ ] CORS settings are properly configured for production domain

---

## 📝 Notes

1. **Never commit secrets to version control** - Use environment variable management tools (AWS Secrets Manager, HashiCorp Vault, etc.)
2. **Rotate secrets periodically** - Especially JWT_SECRET and payment gateway credentials
3. **Use different credentials for test/production** - Never use production credentials in development
4. **Monitor environment variables** - Set up alerts for missing or invalid configurations
5. **Document custom variables** - If you add custom environment variables, document them here

---

## 🆘 Support

For questions about environment variables or deployment:
- **Manus Platform Support:** https://help.manus.im
- **IIKO Support:** Contact your IIKO account manager
- **Payment Gateway Support:** Contact respective payment provider support teams

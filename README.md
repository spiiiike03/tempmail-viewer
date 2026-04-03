# TempMail 收件箱查看前端

一个基于 Next.js App Router 的最小可用项目，用于查看 TempMail API 提供的临时邮箱邮件。

项目只做两件事：

- 查看某个邮箱的邮件列表
- 查看单封邮件详情

不会暴露上游 `API_KEY`，前端只请求本项目自己的后端代理接口。

## 项目结构

```text
tempmail-viewer/
├─ app/
│  ├─ api/
│  │  └─ mail/
│  │     ├─ list/route.ts
│  │     └─ read/route.ts
│  ├─ globals.css
│  ├─ layout.tsx
│  └─ page.tsx
├─ components/
│  ├─ inbox-viewer.tsx
│  └─ safe-mail-body.tsx
├─ lib/
│  ├─ tempmail.ts
│  └─ types.ts
├─ .env.example
├─ .gitignore
├─ next.config.ts
├─ next-env.d.ts
├─ package.json
├─ tsconfig.json
└─ README.md
```

## 功能说明

- 顶部输入邮箱地址，点击“加载”
- 左侧展示邮件列表
- 右侧展示邮件详情
- 默认自动选中第一封邮件
- 每 5 秒自动刷新一次邮件列表
- 刷新时尽量保留当前选中邮件
- 优先渲染 `body_html`，没有时回退到 `body_text`
- 邮件 HTML 通过 `isomorphic-dompurify` 做基础安全清洗

## 环境变量

本项目要求配置以下环境变量：

```bash
TEMPMAIL_API_KEY=your_api_key_here
```

建议做法：

1. 复制 `.env.example` 为 `.env.local`
2. 把你的真实 TempMail API key 填入 `TEMPMAIL_API_KEY`

例如：

```bash
TEMPMAIL_API_KEY=xxxxxxxxxxxxxxxx
```

注意：

- `TEMPMAIL_API_KEY` 只在服务端读取
- 不要把 key 写进前端代码
- 不要让浏览器直接请求 `tempmailapi.io.vn`

## 安装依赖

```bash
npm install
```

## 本地启动

开发模式：

```bash
npm run dev
```

启动后访问：

```text
http://localhost:3000
```

## 如何填写测试邮箱

页面顶部输入框里填写你要查看的临时邮箱地址，例如：

```text
es66k5spr5ihpq0@iphone17pro.indevs.in
```

点击“加载”即可拉取邮件列表。

## 构建与生产启动

构建：

```bash
npm run build
```

生产启动：

```bash
npm run start
```

## 后端代理接口

项目内部实现了两个代理接口：

### `GET /api/mail/list?email=xxx`

服务端会转发到：

```text
https://tempmailapi.io.vn/public_api.php?action=list&api_key=${TEMPMAIL_API_KEY}&email=${encodeURIComponent(email)}&limit=20
```

### `GET /api/mail/read?email=xxx&id=1`

服务端会转发到：

```text
https://tempmailapi.io.vn/public_api.php?action=read&api_key=${TEMPMAIL_API_KEY}&email=${encodeURIComponent(email)}&id=${id}
```

## 错误处理

- 上游接口 `success=false` 时，后端返回可读错误信息
- 网络异常时，前后端统一显示“加载失败，请稍后再试”
- 空列表时显示“暂无邮件”

## 说明

这是一个最小可用版本，不包含以下功能：

- 发信
- 删除邮件
- 注册
- 登录
- 多用户系统

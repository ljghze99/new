// 飞书认证模块：获取和缓存 tenant_access_token

const TOKEN_CACHE = {
  token: "",
  expiresAt: 0,
};

async function fetchToken(): Promise<string> {
  const appId = process.env.FEISHU_APP_ID;
  const appSecret = process.env.FEISHU_APP_SECRET;

  if (!appId || !appSecret) {
    throw new Error("缺少飞书凭据：FEISHU_APP_ID 或 FEISHU_APP_SECRET 未配置");
  }

  const res = await fetch("https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      app_id: appId,
      app_secret: appSecret,
    }),
  });

  const data = await res.json();

  if (data.code !== 0) {
    throw new Error(`飞书认证失败: ${data.msg}`);
  }

  return data.tenant_access_token as string;
}

// 获取有效的 tenant_access_token（带缓存，提前 5 分钟刷新）
export async function getToken(): Promise<string> {
  const now = Date.now();
  // 提前 300 秒刷新
  if (TOKEN_CACHE.token && TOKEN_CACHE.expiresAt > now + 300_000) {
    return TOKEN_CACHE.token;
  }

  const token = await fetchToken();
  TOKEN_CACHE.token = token;
  // token 有效期 7200 秒
  TOKEN_CACHE.expiresAt = now + 7200 * 1000;

  return token;
}

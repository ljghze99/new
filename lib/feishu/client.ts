// 飞书 HTTP 客户端封装

import { getToken } from "./auth";

// 获取环境变量中的 app_token
export function getAppToken(): string {
  const token = process.env.FEISHU_BITABLE_APP_TOKEN;
  if (!token) {
    throw new Error("缺少 FEISHU_BITABLE_APP_TOKEN 环境变量");
  }
  return token;
}

// 获取表 ID
export function getTableId(tableEnvKey: string): string {
  const tableId = process.env[tableEnvKey];
  if (!tableId) {
    throw new Error(`缺少环境变量: ${tableEnvKey}`);
  }
  return tableId;
}

// 飞书 API 请求封装
export async function feishuRequest<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    params?: Record<string, string>;
  } = {}
): Promise<T> {
  const token = await getToken();

  // 构造带查询参数的 URL
  let fullUrl = url;
  if (options.params) {
    const searchParams = new URLSearchParams(options.params);
    fullUrl += `?${searchParams.toString()}`;
  }

  const res = await fetch(fullUrl, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();

  if (data.code !== 0) {
    throw new Error(`飞书 API 错误 [${url}]: code=${data.code}, msg=${data.msg}`);
  }

  return data as T;
}

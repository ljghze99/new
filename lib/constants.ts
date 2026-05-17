// 飞书 API 基础 URL
export const FEISHU_BASE_URL = "https://open.feishu.cn/open-apis";

// 飞书认证 URL
export const FEISHU_AUTH_URL = `${FEISHU_BASE_URL}/auth/v3/tenant_access_token/internal`;

// 飞书 Bitable URL 模板
export const BITABLE_URL = (appToken: string, tableId: string) =>
  `${FEISHU_BASE_URL}/bitable/v1/apps/${appToken}/tables/${tableId}/records`;

// 单条记录 URL
export const BITABLE_RECORD_URL = (appToken: string, tableId: string, recordId: string) =>
  `${BITABLE_URL(appToken, tableId)}/${recordId}`;

// 预设分类颜色
export const CATEGORY_COLORS = [
  "#3B82F6", // blue
  "#10B981", // green
  "#F59E0B", // amber
  "#EF4444", // red
  "#8B5CF6", // violet
  "#EC4899", // pink
  "#06B6D4", // cyan
  "#F97316", // orange
];

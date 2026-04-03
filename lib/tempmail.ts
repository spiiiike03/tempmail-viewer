import { MailDetail, MailListItem } from "@/lib/types";

const BASE_URL = "https://tempmailapi.io.vn/public_api.php";

type UpstreamListResponse = {
  success?: boolean;
  message?: string;
  email?: string;
  emails?: MailListItem[];
  total?: number;
};

type UpstreamReadResponse = {
  success?: boolean;
  message?: string;
  email?: MailDetail;
};

function getApiKey() {
  const apiKey = process.env.TEMPMAIL_API_KEY;

  if (!apiKey) {
    throw new Error("服务端未配置 TEMPMAIL_API_KEY");
  }

  return apiKey;
}

async function requestTempmail<T>(params: Record<string, string>) {
  const apiKey = getApiKey();
  const searchParams = new URLSearchParams({
    ...params,
    api_key: apiKey,
  });

  const response = await fetch(`${BASE_URL}?${searchParams.toString()}`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("加载失败，请稍后再试");
  }

  return (await response.json()) as T;
}

export async function fetchMailList(email: string) {
  const data = await requestTempmail<UpstreamListResponse>({
    action: "list",
    email,
    limit: "20",
  });

  if (!data.success) {
    throw new Error(data.message || "获取邮件列表失败");
  }

  return {
    email: data.email || email,
    emails: Array.isArray(data.emails) ? data.emails : [],
    total: typeof data.total === "number" ? data.total : 0,
  };
}

export async function fetchMailDetail(email: string, id: string) {
  const data = await requestTempmail<UpstreamReadResponse>({
    action: "read",
    email,
    id,
  });

  if (!data.success || !data.email) {
    throw new Error(data.message || "获取邮件详情失败");
  }

  return data.email;
}

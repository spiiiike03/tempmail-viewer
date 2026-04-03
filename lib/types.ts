export type MailListItem = {
  id: number;
  from: string;
  subject: string;
  date: string;
  timestamp?: number;
};

export type MailDetail = {
  id: number;
  from: string;
  subject: string;
  date: string;
  body_html?: string;
  body_text?: string;
};

export type MailListResponse = {
  email: string;
  emails: MailListItem[];
  total: number;
};

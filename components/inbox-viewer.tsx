"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SafeMailBody } from "@/components/safe-mail-body";
import { MailDetail, MailListItem } from "@/lib/types";

const EMPTY_LIST_STATE = {
  email: "",
  emails: [],
  total: 0,
} satisfies ListState;

const COPY = {
  title: "临时邮箱收件箱查看器",
  subtitle: "用于查看 TempMail 邮件，所有请求均通过本地代理接口完成。",
  emailPlaceholder: "请输入临时邮箱地址",
  loadButton: "加载邮箱",
  refreshButton: "刷新列表",
  lastRefreshLabel: "最后刷新",
  notRefreshed: "最后刷新：尚未刷新",
  inputRequired: "请先输入邮箱地址",
  listTitle: "邮件列表",
  listIdle: "请输入邮箱后加载",
  listLoading: "正在加载邮件列表…",
  listEmpty: "暂无邮件",
  listLoadFailed: "邮件列表加载失败，请稍后重试",
  detailIdle: "请输入邮箱并点击加载",
  detailUnselected: "请选择一封邮件查看详情",
  detailLoading: "正在加载邮件内容…",
  detailLoadFailed: "邮件内容加载失败，请稍后重试",
  unknownSender: "未知发件人",
  unknownTime: "未知时间",
  noSubject: "无主题",
  receivedAt: "接收时间",
};

type ListState = {
  email: string;
  emails: MailListItem[];
  total: number;
};

function formatRefreshTime(timestamp: number | null) {
  if (!timestamp) return COPY.notRefreshed;

  return `${COPY.lastRefreshLabel}：${new Date(timestamp).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  })}`;
}

export function InboxViewer() {
  const [inputEmail, setInputEmail] = useState("");
  const [activeEmail, setActiveEmail] = useState("");
  const [listState, setListState] = useState<ListState>(EMPTY_LIST_STATE);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<MailDetail | null>(null);
  const [listLoading, setListLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [lastRefreshAt, setLastRefreshAt] = useState<number | null>(null);
  const autoPickFirstRef = useRef(false);

  async function loadMailList(
    email: string,
    options?: { autoSelectFirst?: boolean },
  ) {
    const autoSelectFirst = options?.autoSelectFirst ?? false;
    setListLoading(true);

    try {
      setListError(null);
      const response = await fetch(`/api/mail/list?email=${encodeURIComponent(email)}`, {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(COPY.listLoadFailed);
      }

      setListState(data);
      setLastRefreshAt(Date.now());

      setSelectedId((currentSelectedId) => {
        const nextItems = Array.isArray(data.emails) ? (data.emails as MailListItem[]) : [];
        const stillExists =
          currentSelectedId !== null &&
          nextItems.some((item) => item.id === currentSelectedId);

        if (stillExists) {
          return currentSelectedId;
        }

        if (nextItems.length === 0) {
          setDetail(null);
          setDetailError(null);
          return null;
        }

        if (autoSelectFirst || autoPickFirstRef.current || currentSelectedId === null) {
          autoPickFirstRef.current = false;
          return nextItems[0].id;
        }

        return nextItems[0].id;
      });
    } catch {
      setListError(COPY.listLoadFailed);
    } finally {
      setListLoading(false);
    }
  }

  async function loadMailDetail(email: string, id: number) {
    setDetailLoading(true);
    setDetailError(null);

    try {
      const response = await fetch(
        `/api/mail/read?email=${encodeURIComponent(email)}&id=${id}`,
        { cache: "no-store" },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(COPY.detailLoadFailed);
      }

      setDetail(data);
    } catch {
      setDetail(null);
      setDetailError(COPY.detailLoadFailed);
    } finally {
      setDetailLoading(false);
    }
  }

  function handleLoadEmail() {
    const nextEmail = inputEmail.trim();

    if (!nextEmail) {
      setListError(COPY.inputRequired);
      return;
    }

    setActiveEmail(nextEmail);
    setListState((current) => ({
      email: nextEmail,
      emails: current.email === nextEmail ? current.emails : [],
      total: current.email === nextEmail ? current.total : 0,
    }));
    setDetail(null);
    setDetailError(null);
    setSelectedId(null);
    autoPickFirstRef.current = true;
    void loadMailList(nextEmail, { autoSelectFirst: true });
  }

  function handleRefresh() {
    const nextEmail = inputEmail.trim();

    if (!nextEmail) {
      setListError(COPY.inputRequired);
      return;
    }

    setActiveEmail(nextEmail);
    autoPickFirstRef.current = !selectedId;
    void loadMailList(nextEmail);
  }

  useEffect(() => {
    if (!activeEmail || selectedId === null) {
      return;
    }

    void loadMailDetail(activeEmail, selectedId);
  }, [activeEmail, selectedId]);

  const selectedMail = useMemo(
    () => listState.emails.find((item) => item.id === selectedId) || null,
    [listState.emails, selectedId],
  );

  return (
    <main className="shell">
      <section className="page-card">
        <header className="topbar">
          <div className="topbar-copy">
            <h1>{COPY.title}</h1>
            <p>{COPY.subtitle}</p>
          </div>
          <div className="toolbar">
            <input
              className="email-input"
              type="email"
              value={inputEmail}
              onChange={(event) => setInputEmail(event.target.value)}
              placeholder={COPY.emailPlaceholder}
            />
            <button className="button button-primary" onClick={handleLoadEmail} disabled={listLoading}>
              {COPY.loadButton}
            </button>
            <button
              className="button button-secondary"
              onClick={handleRefresh}
              disabled={listLoading}
            >
              {COPY.refreshButton}
            </button>
            <span className="last-refresh">{formatRefreshTime(lastRefreshAt)}</span>
          </div>
        </header>

        <div className="content">
          <aside className="sidebar">
            <div className="sidebar-header">
              <div>
                <h2>{COPY.listTitle}</h2>
                <p className="sidebar-subtitle">{listState.email || activeEmail}</p>
              </div>
              <span className="helper-text">{listState.total} 封邮件</span>
            </div>

            {listError ? <div className="empty-state status-error">{listError}</div> : null}

            {!listError && listLoading && listState.emails.length === 0 ? (
              <div className="empty-state">{COPY.listLoading}</div>
            ) : null}

            {!listError && !listLoading && listState.emails.length === 0 ? (
              <div className="empty-state">
                {activeEmail ? COPY.listEmpty : COPY.listIdle}
              </div>
            ) : null}

            <div className="mail-list">
              {listState.emails.map((mail) => {
                const isActive = mail.id === selectedId;

                return (
                  <button
                    key={mail.id}
                    className={`mail-item ${isActive ? "mail-item-active" : ""}`}
                    onClick={() => setSelectedId(mail.id)}
                  >
                    <span className="mail-from">{mail.from || COPY.unknownSender}</span>
                    <span className="mail-subject">{mail.subject || COPY.noSubject}</span>
                    <span className="mail-date">{mail.date || COPY.unknownTime}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="detail">
            {!selectedMail && !detailLoading ? (
              <div className="detail-placeholder">
                {!activeEmail ? COPY.detailIdle : COPY.detailUnselected}
              </div>
            ) : null}

            {selectedMail ? (
              <>
                <div className="detail-header">
                  <h2>{detail?.subject || selectedMail.subject || COPY.noSubject}</h2>
                  <div className="detail-meta">
                    <span>发件人：{detail?.from || selectedMail.from || COPY.unknownSender}</span>
                    <span>
                      {COPY.receivedAt}：{detail?.date || selectedMail.date || COPY.unknownTime}
                    </span>
                  </div>
                </div>

                {detailLoading ? <div className="detail-loading">{COPY.detailLoading}</div> : null}

                {!detailLoading && detailError ? (
                  <div className="detail-error status-error">{detailError}</div>
                ) : null}

                {!detailLoading && !detailError && detail ? (
                  <div className="detail-body">
                    <div className="detail-body-card">
                      <SafeMailBody html={detail.body_html} text={detail.body_text} />
                    </div>
                  </div>
                ) : null}
              </>
            ) : null}
          </section>
        </div>
      </section>
    </main>
  );
}

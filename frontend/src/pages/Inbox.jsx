import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getConversationById,
  getConversations,
  getMessages,
  markConversationRead,
  sendMessage,
  updateConversationStatus,
} from "../api/conversations";
import { getErrorMessage } from "../api/client";
import Badge from "../components/ui/Badge";
import EmptyState from "../components/ui/EmptyState";
import ErrorState from "../components/ui/ErrorState";
import Spinner from "../components/ui/Spinner";
import CustomerPanel from "../components/inbox/CustomerPanel";
import {
  CHANNELS,
  customerName,
  formatDateTime,
  formatRelative,
  titleCase,
} from "../utils/format";
import { Inbox as InboxIcon } from "lucide-react";

export default function Inbox() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    channel: "",
    status: "open",
    unread: false,
  });
  const [conversations, setConversations] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [mobilePane, setMobilePane] = useState("thread");
  const threadEndRef = useRef(null);

  const loadList = useCallback(() => {
    const params = { limit: 50 };
    if (filters.channel) params.channel = filters.channel;
    if (filters.status) params.status = filters.status;
    if (filters.unread) params.unread = "true";

    setListLoading(true);
    return getConversations(params)
      .then((res) => {
        setConversations(res.data.conversations);
        setListError("");
      })
      .catch((error) => {
        setListError(getErrorMessage(error, "Failed to fetch conversations"));
      })
      .finally(() => {
        setListLoading(false);
      });
  }, [filters]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const loadDetail = useCallback(async (id) => {
    setDetailLoading(true);
    try {
      const [convRes, msgRes] = await Promise.all([
        getConversationById(id),
        getMessages(id, { limit: 100 }),
      ]);
      setConversation(convRes.data.conversation);
      setMessages(msgRes.data.messages);
      if (convRes.data.conversation.unreadCount > 0) {
        await markConversationRead(id);
        setConversations((prev) =>
          prev.map((item) =>
            item._id === id ? { ...item, unreadCount: 0 } : item,
          ),
        );
        setConversation((prev) =>
          prev ? { ...prev, unreadCount: 0 } : prev,
        );
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load conversation"));
      setConversation(null);
      setMessages([]);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    setMobilePane("thread");
    setReply("");
    if (conversationId) {
      loadDetail(conversationId);
    } else {
      setConversation(null);
      setMessages([]);
    }
  }, [conversationId, loadDetail]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages, conversationId]);

  const customer = conversation?.customerId;
  const simulatedChannel = conversation && conversation.channel !== "website";

  const onSend = async (e) => {
    e.preventDefault();
    if (!conversationId || !reply.trim()) return;
    setSending(true);
    try {
      const res = await sendMessage(conversationId, reply.trim());
      setMessages((prev) => [...prev, res.data.data]);
      setReply("");
      setConversation((prev) =>
        prev
          ? {
              ...prev,
              status: "open",
              lastMessage: res.data.data.content,
              lastMessageAt: res.data.data.createdAt,
            }
          : prev,
      );
      toast.success(
        simulatedChannel
          ? "Reply recorded internally (simulated channel)"
          : "Reply recorded",
      );
      loadList();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to record message"));
    } finally {
      setSending(false);
    }
  };

  const onStatus = async (status) => {
    try {
      await updateConversationStatus(conversationId, status);
      setConversation((prev) => (prev ? { ...prev, status } : prev));
      toast.success("Conversation status updated");
      loadList();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="lf-inbox flex h-[calc(100svh-3.5rem)] min-h-[560px] flex-col bg-white lg:h-svh">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section
          className={`flex w-full flex-col border-b border-line lg:w-[280px] lg:border-b-0 lg:border-r ${conversationId ? "hidden lg:flex" : "flex"}`}
        >
          <div className="border-b border-line p-3">
            <h1 className="text-sm font-medium">Inbox</h1>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <select
                value={filters.channel}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, channel: e.target.value }))
                }
                className="border border-line bg-offwhite px-2 py-1.5 text-xs"
              >
                <option value="">All channels</option>
                {CHANNELS.map((channel) => (
                  <option key={channel} value={channel}>
                    {titleCase(channel)}
                  </option>
                ))}
              </select>
              <select
                value={filters.status}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, status: e.target.value }))
                }
                className="border border-line bg-offwhite px-2 py-1.5 text-xs"
              >
                <option value="">All statuses</option>
                <option value="open">Open</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <label className="mt-2 flex items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={filters.unread}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, unread: e.target.checked }))
                }
              />
              Unread only
            </label>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {listLoading && conversations.length === 0 ? (
              <Spinner label="Loading conversations" />
            ) : listError ? (
              <ErrorState message={listError} onRetry={loadList} />
            ) : conversations.length === 0 ? (
              <EmptyState
                icon={InboxIcon}
                title="No conversations"
                description="Incoming website enquiries and simulated channel messages appear here."
              />
            ) : (
              conversations.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => navigate(`/inbox/${item._id}`)}
                  className={`w-full border-b border-line px-3 py-3 text-left ${item._id === conversationId ? "bg-sage/60" : "hover:bg-offwhite"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2"><span className="lf-avatar">{customerName(item.customerId).slice(0, 2).toUpperCase()}</span><span className="truncate text-sm font-semibold">{customerName(item.customerId)}</span></span>
                    {item.unreadCount > 0 ? (
                      <span className="rounded-full bg-emerald px-2 py-0.5 text-[11px] text-white">
                        {item.unreadCount}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-muted">
                    {item.lastMessage || "No messages"}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge tone={item.channel}>{titleCase(item.channel)}{item.channel !== "website" ? " · Demo" : ""}</Badge>
                    <span className="text-[11px] text-muted">
                      {formatRelative(item.lastMessageAt)}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        <section
          className={`min-w-0 flex-1 flex-col ${conversationId ? (mobilePane === "thread" ? "flex" : "hidden lg:flex") : "hidden lg:flex"}`}
        >
          {!conversationId ? (
            <EmptyState
              icon={InboxIcon}
              title="Select a conversation"
              description="Choose a thread to view history and record a reply."
            />
          ) : detailLoading && !conversation ? (
            <Spinner label="Loading thread" />
          ) : !conversation ? (
            <ErrorState
              message="Conversation not found"
              onRetry={() => loadDetail(conversationId)}
            />
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div>
                  <button
                    type="button"
                    className="mb-1 text-xs text-muted lg:hidden"
                    onClick={() => navigate("/inbox")}
                  >
                    ← Conversations
                  </button>
                  <p className="text-sm font-medium">{customerName(customer)}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge tone={conversation.channel}>{conversation.channel}</Badge>
                    <Badge tone={conversation.status}>{conversation.status}</Badge>
                    {simulatedChannel ? (
                      <Badge tone="simulated">Simulated channel</Badge>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onStatus(conversation.status === "open" ? "resolved" : "open")
                    }
                    className="border border-line px-3 py-1.5 text-xs hover:bg-offwhite"
                  >
                    {conversation.status === "open" ? "Mark resolved" : "Reopen"}
                  </button>
                  <button
                    type="button"
                    className="text-xs text-emerald lg:hidden"
                    onClick={() => setMobilePane("customer")}
                  >
                    Customer details
                  </button>
                </div>
              </div>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-offwhite p-6">
                {messages.length === 0 ? (
                  <p className="text-sm text-muted">No messages in this thread.</p>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message._id}
                      className={`max-w-[85%] rounded-2xl border px-4 py-3 text-sm shadow-sm ${
                        message.direction === "outgoing"
                          ? "ml-auto border-emerald bg-emerald text-white"
                          : "border-line bg-white"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <div
                        className={`mt-1 flex flex-wrap gap-2 text-[11px] ${
                          message.direction === "outgoing"
                            ? "text-sage"
                            : "text-muted"
                        }`}
                      >
                        <span>{formatDateTime(message.createdAt)}</span>
                        <span>{message.direction}</span>
                        {message.deliveryStatus === "recorded" ? (
                          <span>Internally recorded</span>
                        ) : (
                          <span>{message.deliveryStatus}</span>
                        )}
                        {message.isSimulated ? <span>Simulated</span> : null}
                      </div>
                    </div>
                  ))
                )}
                <div ref={threadEndRef} />
              </div>

              <form onSubmit={onSend} className="border-t border-line p-3">
                <p className="mb-2 text-[11px] text-muted">
                  {simulatedChannel
                    ? "WhatsApp and Instagram replies are recorded internally. They are not sent to the original channel."
                    : "Website replies are recorded in LeadFlow for this conversation."}
                </p>
                <div className="flex gap-2">
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={2}
                    maxLength={5000}
                    placeholder="Write a reply..."
                    className="min-h-[44px] flex-1 border border-line px-3 py-2 text-sm outline-none focus:border-emerald"
                  />
                  <button
                    type="submit"
                    disabled={sending || !reply.trim()}
                    className="self-end bg-emerald px-4 py-2 text-sm text-white disabled:opacity-50"
                  >
                    {sending ? "Saving" : "Record reply"}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>

        <section
          className={`w-full overflow-y-auto border-t border-line lg:w-[300px] lg:border-l lg:border-t-0 ${
            conversation && conversationId
              ? mobilePane === "customer"
                ? "block"
                : "hidden lg:block"
              : "hidden lg:block"
          }`}
        >
          {conversation && conversationId ? (
            <button
              type="button"
              className="px-4 pt-4 text-xs text-muted lg:hidden"
              onClick={() => setMobilePane("thread")}
            >
              ← Back to thread
            </button>
          ) : null}
          {!conversation || !customer?._id ? (
            <p className="p-4 text-sm text-muted">Customer details appear here.</p>
          ) : (
            <CustomerPanel
              key={customer._id}
              customer={customer}
              onUpdated={(next) =>
                setConversation((prev) =>
                  prev ? { ...prev, customerId: next } : prev,
                )
              }
            />
          )}
        </section>
      </div>
    </div>
  );
}

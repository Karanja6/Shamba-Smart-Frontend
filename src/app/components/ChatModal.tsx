import { X, Send, User, PhoneOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type MessageSide = "me" | "them";

interface ChatMessage {
  id?: string;
  from: MessageSide;
  text: string;
  time?: string;
}

interface ChatModalProps {
  open: boolean;
  onClose: () => void;
  recipientName: string;
  recipientType: "seller" | "buyer" | "driver" | "expert";
  subtitle?: string;
  avatarUrl?: string;
  initialMessages?: ChatMessage[];
  autoReply?: string;
  storageKey?: string;
}

export default function ChatModal({
  open,
  onClose,
  recipientName,
  recipientType,
  subtitle,
  avatarUrl,
  initialMessages,
  autoReply = "Thanks for your message! I'll get back to you shortly.",
  storageKey,
}: ChatModalProps) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatEnded, setChatEnded] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    setChatEnded(false);

    if (storageKey) {
      const savedMessages = localStorage.getItem(storageKey);

      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
        return;
      }
    }

    setMessages(
      initialMessages || [
        {
          id: "welcome",
          from: "them",
          text: `Hello! I'm ${recipientName}. How can I help you?`,
          time: "Now",
        },
      ]
    );
  }, [open, recipientName, initialMessages, storageKey]);

  useEffect(() => {
    if (!open) return;

    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, open]);

  const saveMessages = (updatedMessages: ChatMessage[]) => {
    setMessages(updatedMessages);

    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(updatedMessages));
    }
  };

  const handleSend = () => {
    if (!message.trim() || chatEnded) return;

    const sentMessage: ChatMessage = {
      id: Date.now().toString(),
      from: "me",
      text: message,
      time: "Now",
    };

    const updatedMessages = [...messages, sentMessage];

    saveMessages(updatedMessages);
    setMessage("");

    setTimeout(() => {
      const replyMessage: ChatMessage = {
        id: `${Date.now()}-reply`,
        from: "them",
        text: autoReply,
        time: "Now",
      };

      saveMessages([...updatedMessages, replyMessage]);
    }, 700);
  };

  const handleEndChat = () => {
    setMessages([]);
    setMessage("");
    setChatEnded(false);

    if (storageKey) {
      localStorage.removeItem(storageKey);
    }

    onClose();
  };

  if (!open) return null;

  const avatarColor =
    recipientType === "buyer"
      ? "bg-purple-100 text-purple-600"
      : recipientType === "driver"
      ? "bg-blue-100 text-blue-600"
      : recipientType === "expert"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-green-100 text-green-600";

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 bg-white">
          <div className="flex items-center gap-3">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={recipientName}
                className="w-11 h-11 rounded-full object-cover"
              />
            ) : (
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center ${avatarColor}`}
              >
                <User className="w-6 h-6" />
              </div>
            )}

            <div>
              <h3 className="font-bold text-gray-900">{recipientName}</h3>
              <p className="text-xs text-gray-500 capitalize">
                {subtitle || recipientType}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gray-50">
          {messages.length > 0 ? (
            messages.map((msg, idx) => (
              <div
                key={msg.id || idx}
                className={`flex ${
                  msg.from === "me" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                    msg.from === "me"
                      ? "bg-green-600 text-white rounded-br-none"
                      : "bg-white text-gray-900 border rounded-bl-none"
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>

                  {msg.time && (
                    <p
                      className={`text-[10px] mt-1 ${
                        msg.from === "me" ? "text-green-100" : "text-gray-400"
                      }`}
                    >
                      {msg.time}
                    </p>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center text-center text-gray-400 text-sm">
              No messages yet.
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-gray-200 bg-white space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              disabled={chatEnded}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder={chatEnded ? "This chat has ended" : "Type a message..."}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
            />

            <button
              type="button"
              onClick={handleSend}
              disabled={chatEnded}
              className="w-12 h-12 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-xl flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleEndChat}
            className="w-full py-3 border border-red-200 text-red-600 rounded-xl font-medium hover:bg-red-50 flex items-center justify-center gap-2"
          >
            <PhoneOff className="w-4 h-4" />
            End Chat
          </button>
        </div>
      </div>
    </div>
  );
}
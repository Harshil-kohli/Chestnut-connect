"use client";
import React, { useMemo, useState } from "react";
import Image from "next/image";

export default function ChatsSidebar({ chats = [], activeChat, setActiveChat }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!Array.isArray(chats)) return [];
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((c) => {
      const name = (c.name || "").toLowerCase();
      const participants = (c.participants || []).join(" ").toLowerCase();
      const last = (c.lastMessage || "").toLowerCase();
      return name.includes(q) || participants.includes(q) || last.includes(q);
    });
  }, [chats, query]);

  const formatTime = (iso) => {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  return (
    <div className="h-full flex flex-col bg-amber-50">
      <div className="p-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search chats or messages"
          className="w-full bg-white pl-3 pr-3 py-2 rounded-xl border border-amber-200 text-amber-900 text-sm focus:outline-none focus:ring-1 focus:ring-amber-300"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-amber-600 text-sm">
            No conversations
          </div>
        ) : (
          filtered.map((c, idx) => {
            const id = c.id || c._id || idx;
            const isActive =
              String(activeChat?.id || activeChat?._id) === String(id);
            const lastText =
              c.lastMessage ||
              (c.messages && c.messages[c.messages.length - 1]?.text) ||
              "";
            const unread = c.unreadCount || 0;

            return (
              <button
                key={id}
                onClick={() => setActiveChat(c)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl mb-2 text-left transition-all ${
                  isActive ? "bg-amber-200/60" : "hover:bg-amber-50"
                }`}
              >
                <div className="relative flex-shrink-0 flex items-center justify-center">
                  <Image
                    src={"/person.jpg"}
                    width={44}
                    height={44}
                    alt={c.name || "contact"}
                    className="w-11 h-11 rounded-full object-cover"
                  />
                  {c.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-amber-50" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate text-sm font-medium text-amber-900">
                      {c.name || (c.participants || []).join(", ")}
                    </div>
                    <div className="text-xs text-amber-500">
                      {formatTime(
                        c.lastMessageTime || c.lastMessage?.timestamp
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <div className="text-xs text-amber-600 truncate max-w-[70%]">
                      {lastText}
                    </div>
                    {unread > 0 && (
                      <div className="ml-2 inline-flex items-center justify-center min-w-[22px] h-6 px-2 rounded-full bg-amber-600 text-white text-[12px] font-medium">
                        {unread}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

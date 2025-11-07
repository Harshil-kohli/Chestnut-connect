"use client";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";

const ChatArea = ({ chat, sendMessage, currentUser }) => {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [imageZoom, setImageZoom] = useState(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState(chat?.messages || []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setMessages(chat?.messages || []);
    setTimeout(scrollToBottom, 60);
  }, [chat]);

  useEffect(scrollToBottom, [messages]);

  const handleAttachmentClick = (type) => {
    setShowAttachMenu(false);
    if (type === "image") {
      fileInputRef.current.accept = "image/png, image/jpeg, image/jpg, image/gif";
    } else if (type === "document") {
      fileInputRef.current.accept = ".pdf,.doc,.docx,.txt";
    }
    fileInputRef.current.dataset.filetype = type;
    fileInputRef.current.click();
  };

  const handleFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const type = fileInputRef.current.dataset.filetype;

    if (type === "image" && !file.type.startsWith("image/")) {
      alert("Please select an image file (jpg, jpeg, png, gif).");
      e.target.value = "";
      return;
    }
    if (
      type === "document" &&
      ![
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
      ].includes(file.type)
    ) {
      alert("Please select a valid document file (PDF, DOC, DOCX, TXT).");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result;
      await sendMessage({
        text: "",
        file: {
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl,
        },
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const text = (message || "").trim();
    if (!text) return;
    await sendMessage({ text });
    setMessage("");
  };

  const quickSendGif = async (gifUrl) => {
    await sendMessage({ text: "", fileUrl: gifUrl, fileType: "image/gif" });
    setShowGifPicker(false);
  };

  const onImageClick = (dataUrl) => setImageZoom(dataUrl);

  const isMine = (msg) =>
    String(msg.sentBy || msg.from || "") === String(currentUser);

  return (
    <div className="flex-1 flex flex-col h-full relative">
      {!chat ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Image
              src="/nuts.png"
              width={80}
              height={80}
              alt="logo"
              className="mx-auto opacity-50"
            />
            <h3 className="text-xl font-medium mt-4 text-amber-800">
              Welcome to NutChat
            </h3>
            <p className="text-amber-600 mt-1">
              Select a conversation to start messaging
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="p-3 border-b border-amber-200 bg-amber-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Image
                  src={"/person.jpg"}
                  width={36}
                  height={36}
                  alt={chat.name}
                  className="rounded-full object-cover"
                />
                {chat.isOnline && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-amber-50"></div>
                )}
              </div>
              <div>
                <div className="text-sm font-medium text-amber-900">
                  {chat.name}
                </div>
                <div className="text-xs text-amber-600">
                  {chat.isOnline ? "Active now" : "Last active recently"}
                </div>
              </div>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto p-3 bg-amber-50">
            <div className="space-y-3 max-w-3xl mx-auto">
              {messages.map((msg) => {
                const mine = isMine(msg);
                const isImage =
                  msg.fileUrl?.startsWith("data:image") ||
                  msg.fileType?.startsWith("image/");
                const isDoc = msg.fileUrl && !isImage;

                return (
                  <div
                    key={msg._id || msg.id}
                    className={`flex ${
                      mine ? "justify-end" : "justify-start"
                    }`}
                  >
                    {!mine && (
                      <Image
                        src={chat.avatar || "/person.jpg"}
                        width={28}
                        height={28}
                        alt="user"
                        className="rounded-full w-7 h-7 object-cover mr-2 self-end"
                      />
                    )}

                    <div
                      className={`max-w-[75%] p-3 rounded-2xl shadow ${
                        mine
                          ? "bg-amber-600 text-white rounded-br-none"
                          : "bg-white text-amber-900 rounded-bl-none"
                      }`}
                    >
                      {isImage && (
                        <img
                          src={msg.fileUrl}
                          alt="img"
                          onClick={() => onImageClick(msg.fileUrl)}
                          className="max-w-[180px] rounded cursor-zoom-in mb-2"
                        />
                      )}
                      {isDoc && (
                        <div className="flex items-center gap-2 mb-1">
                          <a
                            href={msg.fileUrl}
                            download
                            className="underline text-sm text-amber-700"
                          >
                            {msg.text || "Download file"}
                          </a>
                        </div>
                      )}
                      {msg.text && (
                        <p className="text-sm break-words">{msg.text}</p>
                      )}
                      <div
                        className={`text-[11px] mt-1 text-right ${
                          mine ? "text-amber-100/70" : "text-amber-500"
                        }`}
                      >
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input bar */}
          <div className="border-t border-amber-200 bg-amber-50 p-3 relative">
            <form
              onSubmit={handleSend}
              className="max-w-3xl mx-auto flex items-center gap-2"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 rounded-lg hover:bg-amber-100/60"
                >
                  😊
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAttachMenu(!showAttachMenu)}
                    className="p-2 rounded-lg hover:bg-amber-100/60"
                  >
                    📎
                  </button>
                  {showAttachMenu && (
                    <div className="absolute bottom-full left-0 mb-2 bg-white rounded-xl shadow-lg border border-amber-200 py-2 z-[1000]">
                      <button
                        onClick={() => handleAttachmentClick("image")}
                        className="block w-full px-4 py-2 text-left hover:bg-amber-50 text-sm"
                      >
                        Image
                      </button>
                      <button
                        onClick={() => handleAttachmentClick("document")}
                        className="block w-full px-4 py-2 text-left hover:bg-amber-50 text-sm"
                      >
                        Document
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowGifPicker(!showGifPicker);
                    setShowEmojiPicker(false);
                  }}
                  className="p-2 rounded-lg hidden sm:block hover:bg-amber-100/60"
                >
                  🎞️
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelected}
              />

              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="flex-1 bg-white rounded-2xl px-4 py-2 border border-amber-200 text-sm"
              />
              <button
                type="submit"
                className="p-2 bg-amber-600 text-white rounded-xl"
              >
                ➤
              </button>
            </form>

            {showEmojiPicker && (
              <div className="absolute left-8 bottom-20 bg-white z-[9999] rounded-xl shadow-lg border p-3">
                <div className="grid grid-cols-8 gap-2">
                  {[
                    "😊",
                    "😂",
                    "🥰",
                    "😎",
                    "🤔",
                    "👍",
                    "🎉",
                    "🔥",
                    "🙏",
                    "🙌",
                    "👏",
                    "💯",
                  ].map((em) => (
                    <button
                      key={em}
                      onClick={() => {
                        setMessage((m) => m + em);
                        setShowEmojiPicker(false);
                      }}
                      className="text-2xl"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showGifPicker && (
              <div className="absolute right-8 bottom-20 bg-white z-[9999] rounded-xl shadow-lg border p-3">
                <div className="grid grid-cols-3 gap-2">
                  {[
                    "https://media.giphy.com/media/3oEjI6SIIHBdRxXI40/giphy.gif",
                    "https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif",
                  ].map((g) => (
                    <button key={g} onClick={() => quickSendGif(g)}>
                      <img
                        src={g}
                        alt="gif"
                        className="w-20 h-20 rounded"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {imageZoom && (
            <div
              className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/80"
              onClick={() => setImageZoom(null)}
            >
              <img
                src={imageZoom}
                alt="zoom"
                className="max-h-[90vh] max-w-[90vw] rounded"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChatArea;

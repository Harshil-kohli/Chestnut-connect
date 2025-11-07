"use client";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import ChatsSidebar from "./ChatsSidebar";
import ChatArea from "./ChatArea";
import { useSession } from "next-auth/react";
import { signOut } from "next-auth/react";

/**
 * ChatsUI — updated to work with ChatArea's sendMessage shape:
 * sendMessage(payload) where payload is { text?, file?, fileUrl?, fileType? }
 *
 * Features:
 * - fetch chats for current user
 * - optimistic message send (works with images/docs/gifs)
 * - ensure/create chat on server (calls /api/chats/create-or-get when needed)
 * - polling for active chat updates and chat list updates (unread counts)
 * - Add Nut modal + create-or-get flow
 */

const ChatsUI = ({ user }) => {
  const { data: session } = useSession();
  const currentUser = user?.nut_id || session?.user?.email || null;

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [activeTab, setActiveTab] = useState("chats");
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Add Nut modal state
  const [showAddNutModal, setShowAddNutModal] = useState(false);
  const [addNutValue, setAddNutValue] = useState("");
  const [addNutLoading, setAddNutLoading] = useState(false);
  const [addNutError, setAddNutError] = useState("");
  const [addNutSuccess, setAddNutSuccess] = useState("");

  // polling refs
  const activePollRef = useRef(null);
  const listPollRef = useRef(null);

  // Normalizer: ensure id string and preserve _id
  const normalizeChat = (c) => {
    if (!c) return null;
    const id = c._id ? String(c._id) : c.id ? String(c.id) : undefined;
    return { ...c, id, _id: c._id || c.id || c._id };
  };

  // Fetch chats list
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const userId = user?.nut_id || session?.user?.email;
        if (!userId) return;
        const res = await fetch(`/api/chats?userId=${encodeURIComponent(userId)}`);
        if (!res.ok) throw new Error("Failed to fetch chats");
        const data = await res.json();
        if (!mounted) return;
        const normalized = Array.isArray(data) ? data.map(normalizeChat) : [];
        setChats(normalized);
      } catch (err) {
        console.error("fetch chats error:", err);
      }
    };
    load();
    return () => { mounted = false; };
  }, [user, session]);

  // Upsert chat into local chats array and return normalized
  const upsertChat = (chatObj) => {
    if (!chatObj) return null;
    const n = normalizeChat(chatObj);
    setChats((prev) => {
      const exists = prev.some(c => String(c.id) === String(n.id));
      if (exists) return prev.map(c => (String(c.id) === String(n.id) ? { ...c, ...n } : c));
      return [n, ...prev];
    });
    return n;
  };

  // Ensure chat exists on server: if no _id create-or-get using participants or derive other nut
  const ensureChatExists = async (chatObj) => {
    if (!chatObj) throw new Error("chat object required");
    if (chatObj?._id || chatObj?.id) return normalizeChat(chatObj);

    const participants = Array.isArray(chatObj?.participants) ? chatObj.participants : [];
    let otherNut = null;
    if (participants.length === 2) {
      otherNut = participants.find(p => String(p) !== String(currentUser));
    } else if (chatObj?.partnerNut) {
      otherNut = chatObj.partnerNut;
    }

    if (!otherNut) throw new Error("Cannot determine other participant for chat creation");

    const payload = { nutA: currentUser, nutB: otherNut, requesterEmail: session?.user?.email || null };
    const res = await fetch("/api/chats/create-or-get", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body?.error || "create-or-get failed");
    }
    const chatFromServer = await res.json();
    return upsertChat(chatFromServer);
  };

  // mark chat read locally (server endpoint optional)
  const markChatRead = async (chatId) => {
    setChats(prev => prev.map(c => String(c.id) === String(chatId) ? { ...c, unreadCount: 0 } : c));
    try {
      await fetch(`/api/chats/${encodeURIComponent(String(chatId))}/mark-read`, { method: "POST" });
    } catch (_) {}
  };

  // Main sendMessage: accepts payload object (from ChatArea)
  // payload = { text?, file?, fileUrl?, fileType? }
  const sendMessage = async (payload = {}) => {
    if (!activeChat) {
      console.warn("No active chat selected");
      return;
    }

    // normalize payload
    const textRaw = payload?.text ?? "";
    const text = (typeof textRaw === "string") ? textRaw.trim() : String(textRaw || "").trim();

    // convert incoming file objects into fileMeta (dataUrl/name/type/size/url)
    let fileMeta = null;
    if (payload?.file) {
      // may be { name,type,size,dataUrl } or a File object
      const f = payload.file;
      if (typeof File !== "undefined" && f instanceof File) {
        // should not happen here (ChatArea reads File to dataUrl), but keep guard
        fileMeta = { name: f.name, type: f.type, size: f.size, dataUrl: null };
        // not reading File here
      } else if (f.dataUrl || f.url) {
        fileMeta = { name: f.name || f.filename || "file", type: f.type || "", size: f.size || 0, dataUrl: f.dataUrl || null, url: f.url || null };
      }
    } else if (payload?.fileUrl) {
      fileMeta = { name: payload.name || "file", type: payload.fileType || "", size: 0, dataUrl: null, url: payload.fileUrl };
    }

    if (!text && !(fileMeta && (fileMeta.dataUrl || fileMeta.url))) {
      console.warn("Nothing to send: empty text and no file");
      return;
    }

    // ensure chat exists on server; if not create
    let chatToUse = activeChat;
    try { chatToUse = await ensureChatExists(activeChat); setActiveChat(chatToUse); } catch (e) { /* proceed optimistic */ }

    const chatId = chatToUse?._id || chatToUse?.id;
    // optimistic message
    const tempId = `temp-${Date.now()}`;
    const optimisticMessage = {
      _id: tempId,
      text,
      file: fileMeta ? { name: fileMeta.name, type: fileMeta.type, size: fileMeta.size, dataUrl: fileMeta.dataUrl, url: fileMeta.url } : undefined,
      sentBy: currentUser,
      sent: true,
      timestamp: new Date().toISOString(),
      pending: true,
    };

    // update active chat messages + chats list optimistically
    setActiveChat(prev => prev && String(prev.id) === String(chatToUse.id) ? {
      ...prev,
      messages: [...(prev.messages || []), optimisticMessage],
      lastMessage: text || (fileMeta?.name || "Attachment"),
      lastMessageTime: new Date().toISOString()
    } : prev);

    setChats(prev => prev.map(c => String(c.id) === String(chatToUse.id) ? {
      ...c,
      messages: [...(c.messages || []), optimisticMessage],
      lastMessage: text || (fileMeta?.name || "Attachment"),
      lastMessageTime: new Date().toISOString()
    } : c));

    // build body for server
    const body = {
      text: text || "",
      sentBy: currentUser,
      participants: chatToUse.participants || [],
    };
    if (fileMeta) {
      body.fileUrl = fileMeta.url || fileMeta.dataUrl || null;
      body.fileType = (fileMeta.type || "").toLowerCase().startsWith("image/") ? "image" : "document";
    }

    try {
      // ensure target id (create if missing)
      let targetId = chatId;
      if (!targetId) {
        const created = await ensureChatExists(chatToUse);
        targetId = created._id || created.id;
      }

      let res = await fetch(`/api/chats/${encodeURIComponent(String(targetId))}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      // if server says 404, retry create-or-get then send
      if (res.status === 404) {
        const created = await ensureChatExists(chatToUse);
        res = await fetch(`/api/chats/${encodeURIComponent(String(created._id || created.id))}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody?.error || "Failed to send message");
      }

      const updated = await res.json();
      const normalized = upsertChat(updated);
      setActiveChat(normalized);
      markChatRead(normalized.id);
    } catch (err) {
      console.error("sendMessage error:", err);
      // mark optimistic message as failed
      setActiveChat(prev => prev ? { ...prev, messages: (prev.messages || []).map(m => m._id === tempId ? { ...m, pending:false, failed:true } : m) } : prev);
      setChats(prev => prev.map(c => String(c.id) === String(chatToUse.id) ? { ...c, messages: (c.messages || []).map(m => m._id === tempId ? { ...m, pending:false, failed:true } : m) } : c));
    }
  };

  // open chat (from sidebar)
  const openChat = (chat) => {
    setActiveChat(chat);
    setChats(prev => prev.map(c => String(c.id) === String(chat.id) ? { ...c, unreadCount: 0 } : c));
    markChatRead(chat.id);
    if (window.innerWidth < 768) setShowSidebar(false);
  };

  // poll list for unread counts and latest meta
  useEffect(() => {
    const fetchList = async () => {
      try {
        const userId = user?.nut_id || session?.user?.email;
        if (!userId) return;
        const res = await fetch(`/api/chats?userId=${encodeURIComponent(userId)}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data)) return;
        // merge and compute unread by comparing message lengths (simple)
        setChats(prev => {
          const mapPrev = {};
          prev.forEach(p => { mapPrev[p.id] = p; });
          return data.map(d => {
            const n = normalizeChat(d);
            const prevChat = mapPrev[n.id];
            const prevCount = (prevChat?.messages || []).length || 0;
            const newCount = (n.messages || []).length || 0;
            const unread = prevChat && String(activeChat?.id) !== String(n.id) && newCount > prevCount ? (prevChat.unreadCount || 0) + (newCount - prevCount) : (prevChat?.unreadCount || 0);
            return { ...n, unreadCount: unread };
          });
        });
      } catch (e) { /* ignore */ }
    };

    fetchList();
    listPollRef.current = setInterval(fetchList, 4000);
    return () => { clearInterval(listPollRef.current); };
  }, [user, session, activeChat?.id]);

  // poll active chat for new messages (while viewing)
  useEffect(() => {
    if (activePollRef.current) { clearInterval(activePollRef.current); activePollRef.current = null; }
    if (!activeChat) return;
    const chatId = activeChat._id || activeChat.id;
    if (!chatId) return;

    const fetchActive = async () => {
      try {
        const res = await fetch(`/api/chats/${encodeURIComponent(String(chatId))}`);
        if (!res.ok) return;
        const latest = await res.json();
        const normalized = normalizeChat(latest);
        const oldCount = (activeChat?.messages || []).length;
        const newCount = (normalized?.messages || []).length;
        if (newCount !== oldCount) {
          upsertChat(normalized);
          setActiveChat(normalized);
        } else {
          // update meta
          setChats(prev => prev.map(c => String(c.id) === String(normalized.id) ? { ...c, lastMessage: normalized.lastMessage, lastMessageTime: normalized.lastMessageTime } : c));
        }
      } catch (err) { /* ignore polling errors */ }
    };

    fetchActive();
    activePollRef.current = setInterval(fetchActive, 2000);
    return () => { if (activePollRef.current) clearInterval(activePollRef.current); activePollRef.current = null; };
  }, [activeChat?.id]);

  // create chat helper (manual)
  const createChat = async (payload) => {
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error || "Failed to create chat");
      }
      const saved = await res.json();
      const n = upsertChat(saved);
      setActiveChat(n);
      if (window.innerWidth < 768) setShowSidebar(false);
      return n;
    } catch (err) {
      console.error("createChat error:", err);
      throw err;
    }
  };

  // Add Nut handlers
  const openAddNut = () => { setAddNutValue(""); setAddNutError(""); setAddNutSuccess(""); setShowAddNutModal(true); };

  const handleAddNutSubmit = async (e) => {
    e.preventDefault();
    setAddNutError(""); setAddNutSuccess("");
    const nut_id = (addNutValue || "").trim();
    if (!/^\d{8}$/.test(nut_id)) { setAddNutError("Enter a valid 8-digit Nut ID."); return; }
    setAddNutLoading(true);
    try {
      const checkRes = await fetch("/api/users/find-by-nut", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nut_id }) });
      if (!checkRes.ok) { const errBody = await checkRes.json().catch(()=>({})); throw new Error(errBody?.error || "Nut ID not found"); }
      const chatRes = await fetch("/api/chats/create-or-get", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nutA: user?.nut_id, nutB: nut_id, requesterEmail: session?.user?.email || null }) });
      if (!chatRes.ok) { const errBody = await chatRes.json().catch(()=>({})); throw new Error(errBody?.error || "Failed to create/fetch chat"); }
      const chat = normalizeChat(await chatRes.json());
      setChats(prev => { const exists = prev.some(c => String(c.id) === String(chat.id)); return exists ? prev : [chat, ...prev]; });
      setActiveChat(chat);
      setAddNutSuccess("Chat ready — opened in sidebar.");
      setShowAddNutModal(false);
    } catch (err) {
      setAddNutError(err.message || "Failed to add Nut ID");
    } finally { setAddNutLoading(false); }
  };

  return (
    <div className="h-screen flex overflow-hidden bg-linear-to-br from-amber-50 to-amber-100/80">
      {/* Mobile Menu Button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 text-amber-800 hover:text-amber-900 p-2 rounded-full hover:bg-amber-200/60 transition-all shadow-sm"
        onClick={() => setShowSidebar(!showSidebar)}
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>
      </button>

      {/* Sidebar */}
      <div className={`${showSidebar ? "translate-x-0" : "-translate-x-full"} fixed md:relative md:translate-x-0 z-40 h-full transition-transform duration-300 ease-in-out bg-amber-50 border-r border-amber-200 w-full md:w-[380px] flex flex-col`}>
        <div className="p-4 bg-amber-50 border-b border-amber-200 flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowProfileDropdown(!showProfileDropdown)} className="relative">
              <Image src={session?.user?.image || "/nuts.png"} width={40} height={40} alt="Profile" className="rounded-full ring-2 ring-amber-300 hover:ring-amber-400 transition-all" />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-amber-50"></div>
            </button>
            <div>
              <h2 className="text-amber-900 font-medium text-sm">{user?.name || "User"}</h2>
              <p className="text-amber-600 text-xs">Nut ID: {user?.nut_id || "Loading..."}</p>
            </div>
          </div>

          <div className="flex gap-2 items-center">
            <button onClick={openAddNut} className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-sm">Add Nut</button>
            <button className="p-2 text-amber-700 hover:text-amber-800 hover:bg-amber-200/60 rounded-xl transition-all"></button>
            <button className="p-2 text-amber-700 hover:text-amber-800 hover:bg-amber-200/60 rounded-xl transition-all"></button>
          </div>

          {showProfileDropdown && (
            <div className="absolute top-full right-4 mt-2 w-48 bg-white rounded-xl shadow-lg border border-amber-200 py-1 z-50">
              <button className="w-full px-4 py-2 text-left text-amber-900 hover:bg-amber-50 text-sm">View Profile</button>
              <button className="w-full px-4 py-2 text-left text-amber-900 hover:bg-amber-50 text-sm">Settings</button>
              <button className="w-full px-4 py-2 text-left text-amber-900 hover:bg-amber-50 text-sm">Theme</button>
              <hr className="my-1 border-amber-200" />
              <button onClick={()=>signOut()} className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 text-sm">Sign Out</button>
            </div>
          )}
        </div>

        <div className="flex gap-1 p-2 bg-amber-50 border-b border-amber-200">
          <button onClick={() => setActiveTab("chats")} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === "chats" ? "bg-amber-200/60 text-amber-900" : "text-amber-700 hover:bg-amber-100"}`}>Chats</button>
          <button onClick={() => setActiveTab("channels")} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === "channels" ? "bg-amber-200/60 text-amber-900" : "text-amber-700 hover:bg-amber-100"}`}>Channels</button>
          <button onClick={() => setActiveTab("documents")} className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${activeTab === "documents" ? "bg-amber-200/60 text-amber-900" : "text-amber-700 hover:bg-amber-100"}`}>Files</button>
        </div>

        <div className="p-3 bg-amber-50">
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <input type="text" placeholder="Search..." className="w-full bg-white pl-9 pr-4 py-2 rounded-xl border border-amber-200 text-amber-900 placeholder-amber-400 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400" />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 text-amber-400 absolute left-3 top-2.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>
            </div>
            <button onClick={() => createChat({ name: "New Chat", avatar: "/person_2.jpeg", participants: [user?.nut_id || "me", "another_user_id_here"], messages: [] })} className="p-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl transition-all">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "chats" && (
            <ChatsSidebar chats={chats} activeChat={activeChat} setActiveChat={(chat) => openChat(chat)} />
          )}
          {activeTab === "channels" && (
            <div className="p-4 text-center text-amber-600"><p>Channels feature coming soon!</p></div>
          )}
          {activeTab === "documents" && (
            <div className="p-4 text-center text-amber-600"><p>Documents feature coming soon!</p></div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <main className={`flex-1 ${showSidebar ? "md:ml-0" : "ml-0"} bg-linear-to-br from-amber-50 to-amber-100/80`}>
        <ChatArea chat={activeChat} sendMessage={sendMessage} currentUser={currentUser} />
      </main>

      {/* Add Nut Modal */}
      {showAddNutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6">
            <h3 className="text-lg font-semibold mb-2">Add a Nut ID</h3>
            <p className="text-sm text-gray-600 mb-4">Enter the 8-digit Nut ID of the user you want to message.</p>
            {addNutError && <p className="text-sm text-red-600 mb-2">{addNutError}</p>}
            {addNutSuccess && <p className="text-sm text-green-600 mb-2">{addNutSuccess}</p>}
            <form onSubmit={handleAddNutSubmit} className="space-y-3">
              <input type="text" inputMode="numeric" maxLength={8} value={addNutValue} onChange={(e) => setAddNutValue(e.target.value.replace(/\D/g, "").slice(0,8))} className="w-full px-3 py-2 border rounded-lg" placeholder="e.g. 12345678" autoFocus />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowAddNutModal(false)} className="px-4 py-2 rounded-lg border">Cancel</button>
                <button type="submit" disabled={addNutLoading} className="px-4 py-2 rounded-lg bg-amber-600 text-white">{addNutLoading ? "Adding..." : "Add & Open Chat"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatsUI;

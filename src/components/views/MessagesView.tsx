import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Paperclip, 
  MoreVertical, 
  Search, 
  CheckCheck, 
  Mail, 
  X, 
  ArrowLeft,
  ChevronRight,
  Smile,
  FileText
} from 'lucide-react';
import { Conversation, Message, User } from '../../types';
import { Avatar } from '../common/Avatar';

interface MessagesViewProps {
  conversations: Conversation[];
  currentUser: User;
  onSendMessage: (conversationId: string, text: string, subject?: string, recipientUser?: User) => void;
  contacts?: User[];
  onUserClick?: (user: User) => void;
  onToast?: (msg: string) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  conversations,
  currentUser,
  onSendMessage,
  onUserClick,
  onToast,
}) => {
  const [activeConvId, setActiveConvId] = useState<string>(conversations[0]?.id || '');
  const [topSubjectText, setTopSubjectText] = useState('');
  const [inputText, setInputText] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(true);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);

  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const topSubjectInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConversation = conversations.find((c) => c.id === activeConvId) || conversations[0];

  // Auto-scroll to bottom whenever active conversation or messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConvId, activeConversation?.messages?.length]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || !activeConversation) return;

    let finalMessage = inputText.trim();
    if (attachedFileName) {
      finalMessage += `\n📎 Attachment: ${attachedFileName}`;
    }

    onSendMessage(
      activeConversation.id, 
      finalMessage, 
      topSubjectText.trim() || undefined,
      activeConversation.participant
    );

    setInputText('');
    setAttachedFileName(null);
    // Keep topSubjectText if user wants to keep chatting under that subject,
    // or provide clear button.
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFileName(e.target.files[0].name);
      onToast?.(`Attached: ${e.target.files[0].name}`);
    }
  };

  const handleSelectConv = (convId: string) => {
    setActiveConvId(convId);
    setShowMobileChat(true);
    const selected = conversations.find(c => c.id === convId);
    if (selected?.lastMessageSubject) {
      setTopSubjectText(selected.lastMessageSubject);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.participant.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    c.participant.handle.toLowerCase().includes(searchFilter.toLowerCase()) ||
    (c.lastMessageSubject && c.lastMessageSubject.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  return (
    <div className="w-full max-w-full bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl shadow-xs overflow-hidden h-[calc(100vh-8.5rem)] min-h-[540px] max-h-[750px] flex flex-col md:flex-row relative">
      
      {/* ========================================================
          LEFT COLUMN: CONVERSATION LIST
         ======================================================== */}
      <div 
        className={`w-full md:w-[260px] lg:w-[290px] shrink-0 border-r border-slate-200 dark:border-neutral-800 flex flex-col h-full bg-neutral-50/70 dark:bg-neutral-900/40 select-none ${
          showMobileChat ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Header & Search */}
        <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-neutral-800 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white tracking-tight">
              Messages
            </h2>
            <span className="text-[11px] font-medium text-neutral-400 tabular-nums">
              {conversations.length} {conversations.length === 1 ? 'chat' : 'chats'}
            </span>
          </div>

          <div className="relative min-w-0">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700/80 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] min-w-0"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-neutral-800/60 no-scrollbar">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((conv) => {
              const isActive = conv.id === activeConversation?.id;
              return (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConv(conv.id)}
                  className={`w-full p-3 sm:p-3.5 flex items-start gap-2.5 text-left transition-colors cursor-pointer relative ${
                    isActive
                      ? 'bg-[#FFC928]/15 dark:bg-[#FFC928]/10'
                      : 'hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40'
                  }`}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FFC928] rounded-r-full" />
                  )}

                  <div className="relative shrink-0">
                    <Avatar src={conv.participant.avatar} name={conv.participant.name} size="md" />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#12161D]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                        {conv.participant.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 tabular-nums shrink-0">
                        {conv.lastMessageTime}
                      </span>
                    </div>

                    <p className="text-xs truncate leading-snug text-neutral-500 dark:text-neutral-400">
                      {conv.lastMessageSubject ? (
                        <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                          [{conv.lastMessageSubject}]{' '}
                        </span>
                      ) : null}
                      {conv.lastMessage}
                    </p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-6 text-center text-xs text-neutral-400">
              No matching conversations
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          RIGHT COLUMN: CHAT SECTION (Screenshot 3 layout)
         ======================================================== */}
      {activeConversation ? (
        <div 
          className={`flex-1 min-w-0 flex flex-col h-full bg-white dark:bg-[#12161D] overflow-hidden ${
            !showMobileChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* 1. TOP HEADER: Contact Profile Strip (Screenshot 3) */}
          <div className="p-3 sm:py-3.5 px-4 sm:px-6 border-b border-slate-200 dark:border-neutral-800 flex items-center justify-between bg-white dark:bg-[#12161D] shrink-0 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              {/* Back to chat list button on mobile */}
              <button
                type="button"
                onClick={() => setShowMobileChat(false)}
                className="md:hidden p-1.5 -ml-1 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                title="Back to conversations list"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onUserClick?.(activeConversation.participant)}
                className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
                title={`View ${activeConversation.participant.name}'s profile`}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={activeConversation.participant.avatar}
                    name={activeConversation.participant.name}
                    size="md"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#12161D]" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-neutral-900 dark:text-white truncate group-hover:underline">
                    {activeConversation.participant.name}
                  </h3>
                  <p className="text-xs text-neutral-400 truncate">
                    {activeConversation.participant.role} · @{activeConversation.participant.handle}
                  </p>
                </div>
              </button>
            </div>

            <button 
              type="button"
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
              title="More options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          {/* 2. SUBJECT SECTION ON THE TOP IN THE CHAT SECTION (User requested!) */}
          <div className="px-4 py-2.5 sm:px-6 bg-[#FAFBFD] dark:bg-[#0E1116] border-b border-slate-200/80 dark:border-neutral-800/80 shrink-0">
            <div className="flex items-center gap-2.5 px-3.5 py-2 bg-white dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 rounded-xl focus-within:ring-2 focus-within:ring-[#FFC928]/40 focus-within:border-[#FFC928] transition-all shadow-2xs">
              <Mail className="w-4 h-4 text-[#FFC928] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#B87A00] dark:text-[#FFC928] select-none shrink-0">
                SUBJECT:
              </span>
              <input
                ref={topSubjectInputRef}
                type="text"
                value={topSubjectText}
                onChange={(e) => setTopSubjectText(e.target.value)}
                placeholder="What is this message regarding? (optional)"
                className="flex-1 min-w-0 text-xs sm:text-[13px] bg-transparent text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none font-medium"
              />
              {topSubjectText && (
                <button
                  type="button"
                  onClick={() => setTopSubjectText('')}
                  className="p-1 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors shrink-0 cursor-pointer"
                  title="Clear subject"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 3. CHAT MESSAGES STREAM (Matching Screenshot 3) */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-white dark:bg-[#12161D] min-w-0">
            {activeConversation.messages.map((msg) => {
              const isMine = msg.senderId === currentUser.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} min-w-0`}
                >
                  {/* Message Bubble */}
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] min-w-[80px] p-4 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-xs break-words [overflow-wrap:anywhere] ${
                      isMine
                        ? 'bg-black text-white dark:bg-black dark:text-white rounded-br-xs'
                        : 'bg-[#F2F4F8] dark:bg-[#161B22] text-neutral-900 dark:text-white border border-slate-200/90 dark:border-neutral-800 rounded-bl-xs'
                    }`}
                  >
                    {/* Subject line inside bubble if present (Screenshot 3) */}
                    {msg.subject && (
                      <div
                        className={`mb-2 pb-2 border-b ${
                          isMine
                            ? 'border-neutral-800'
                            : 'border-slate-300/80 dark:border-neutral-800'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[9.5px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-neutral-800 text-[#FFC928] shrink-0">
                            SUBJECT
                          </span>
                          <span
                            className={`font-bold text-xs sm:text-[13px] ${
                              isMine
                                ? 'text-white'
                                : 'text-neutral-900 dark:text-white'
                            }`}
                          >
                            {msg.subject}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Message Text Body */}
                    <div className="whitespace-pre-wrap leading-relaxed select-text font-normal">
                      {msg.text}
                    </div>
                  </div>

                  {/* Timestamp & Delivery Indicator (Screenshot 3) */}
                  <div className="flex items-center gap-1 text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 px-1 tabular-nums select-none">
                    <span>{msg.timestamp}</span>
                    <CheckCheck className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* 4. BOTTOM MESSAGE INPUT & SEND BAR (Screenshot 3) */}
          <form
            onSubmit={handleSend}
            className="p-3 sm:px-5 sm:py-3.5 border-t border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] shrink-0 min-w-0"
          >
            {/* Attachment preview chip if file selected */}
            {attachedFileName && (
              <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-xs text-neutral-700 dark:text-neutral-300">
                <div className="flex items-center gap-1.5 truncate">
                  <FileText className="w-3.5 h-3.5 text-[#FFC928]" />
                  <span className="truncate">{attachedFileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachedFileName(null)}
                  className="hover:text-red-500 ml-2"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            <div className="flex items-center gap-2.5 min-w-0">
              {/* Paperclip button */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileAttach}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2 sm:p-2.5 rounded-xl text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                title="Attach file"
              >
                <Paperclip className="w-5 h-5 stroke-[1.75]" />
              </button>

              {/* Message Input Box */}
              <div className="flex-1 min-w-0">
                <textarea
                  ref={messageInputRef}
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`Message ${activeConversation.participant.name}...`}
                  className="w-full px-4 py-2.5 sm:py-3 text-xs sm:text-[13px] leading-relaxed bg-[#FAFBFD] dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700/80 rounded-2xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none max-h-28 min-h-[42px] block"
                />
              </div>

              {/* Send Button (Yellow circular button from Screenshot 3) */}
              <button
                type="submit"
                disabled={!inputText.trim() && !attachedFileName}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-[#FEE586] hover:bg-[#FCD34D] text-neutral-950 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0 flex items-center justify-center shadow-xs cursor-pointer font-bold"
                title="Send message"
              >
                <Send className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              </button>
            </div>
          </form>

        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center p-8 text-xs text-neutral-400">
          Select a conversation to start messaging.
        </div>
      )}

    </div>
  );
};

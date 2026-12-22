import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { 
  Send, 
  Paperclip, 
  MoreVertical, 
  Search, 
  CheckCheck, 
  Mail, 
  Lock,
  X, 
  ArrowLeft,
  FileText,
  MessageSquarePlus,
  Plus,
  Users,
  Check
} from 'lucide-react';
import { Conversation, User } from '../../types';
import { Avatar } from '../common/Avatar';

interface MessagesViewProps {
  conversations: Conversation[];
  currentUser: User;
  onSendMessage: (conversationId: string, text: string, subject?: string, recipientUser?: User) => void;
  onCreateMailThread?: (recipients: User[], subject: string, text: string, groupTitle?: string) => string;
  contacts?: User[];
  onUserClick?: (user: User) => void;
  onToast?: (msg: string) => void;
  initialConversationId?: string;
  onMarkConversationRead?: (conversationId: string) => void;
}

const getConversationDisplayName = (conv: Conversation): string => {
  if (conv.isGroup && conv.participants && conv.participants.length > 1) {
    return conv.groupTitle || conv.participants.map((p) => p.name.split(' ')[0]).join(', ');
  }
  return conv.participant.name;
};

const isGroupConversation = (conv: Conversation): boolean =>
  Boolean(conv.isGroup && conv.participants && conv.participants.length > 1);

export const MessagesView: React.FC<MessagesViewProps> = ({
  conversations,
  currentUser,
  onSendMessage,
  onCreateMailThread,
  contacts = [],
  onUserClick,
  onToast,
  initialConversationId,
  onMarkConversationRead,
}) => {
  const [activeConvId, setActiveConvId] = useState<string>(initialConversationId || '');
  const [inputText, setInputText] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(Boolean(initialConversationId));
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);

  // New Mail / Group Mail composer state
  const [showNewMailModal, setShowNewMailModal] = useState(false);
  const [contactSearch, setContactSearch] = useState('');
  const [selectedRecipientIds, setSelectedRecipientIds] = useState<string[]>([]);
  const [newMailGroupTitle, setNewMailGroupTitle] = useState('');
  const [newMailSubject, setNewMailSubject] = useState('');
  const [newMailBody, setNewMailBody] = useState('');

  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConversation = useMemo(() => {
    if (!activeConvId) return null;
    return conversations.find((c) => c.id === activeConvId) || null;
  }, [activeConvId, conversations]);

  useEffect(() => {
    if (initialConversationId && conversations.some((c) => c.id === initialConversationId)) {
      setActiveConvId(initialConversationId);
      setShowMobileChat(true);
      onMarkConversationRead?.(initialConversationId);
    }
  }, [initialConversationId]);

  useEffect(() => {
    if (activeConversation) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConvId, activeConversation?.messages?.length]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((!inputText.trim() && !attachedFileName) || !activeConversation) return;

    let finalMessage = inputText.trim();
    if (attachedFileName) {
      finalMessage = finalMessage
        ? `${finalMessage}\n📎 Attachment: ${attachedFileName}`
        : `📎 Attachment: ${attachedFileName}`;
    }

    onSendMessage(
      activeConversation.id,
      finalMessage,
      activeConversation.lastMessageSubject,
      activeConversation.participant
    );

    setInputText('');
    setAttachedFileName(null);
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
    const selected = conversations.find((c) => c.id === convId);
    if (selected?.unreadCount && selected.unreadCount > 0) {
      onMarkConversationRead?.(convId);
    }
  };

  const resetNewMailModal = () => {
    setShowNewMailModal(false);
    setContactSearch('');
    setSelectedRecipientIds([]);
    setNewMailGroupTitle('');
    setNewMailSubject('');
    setNewMailBody('');
  };

  const toggleRecipient = (userId: string) => {
    setSelectedRecipientIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const availableContacts = useMemo(
    () => contacts.filter((u) => u.id !== currentUser.id),
    [contacts, currentUser.id]
  );

  const selectedRecipients = useMemo(
    () =>
      selectedRecipientIds
        .map((id) => availableContacts.find((u) => u.id === id))
        .filter((u): u is User => Boolean(u)),
    [selectedRecipientIds, availableContacts]
  );

  const filteredContacts = useMemo(() => {
    if (!contactSearch.trim()) return availableContacts;
    const q = contactSearch.trim().toLowerCase();
    return availableContacts.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [availableContacts, contactSearch]);

  const handleSubmitNewMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedRecipients.length === 0 || !newMailSubject.trim() || !newMailBody.trim()) return;

    if (onCreateMailThread) {
      const createdId = onCreateMailThread(
        selectedRecipients,
        newMailSubject.trim(),
        newMailBody.trim(),
        selectedRecipients.length > 1 ? newMailGroupTitle.trim() : undefined
      );
      setActiveConvId(createdId);
      setShowMobileChat(true);
    } else {
      onSendMessage(
        `conv_${Date.now()}`,
        newMailBody.trim(),
        newMailSubject.trim(),
        selectedRecipients[0]
      );
    }

    resetNewMailModal();
    setTimeout(() => messageInputRef.current?.focus(), 60);
  };

  const filteredConversations = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const displayName = getConversationDisplayName(c).toLowerCase();
      const participantMatch =
        c.participant.name.toLowerCase().includes(q) ||
        c.participant.handle.toLowerCase().includes(q) ||
        (c.participants?.some(
          (p) => p.name.toLowerCase().includes(q) || p.handle.toLowerCase().includes(q)
        ) ?? false);
      const subjectMatch = c.lastMessageSubject?.toLowerCase().includes(q) ?? false;
      return displayName.includes(q) || participantMatch || subjectMatch;
    });
  }, [conversations, searchFilter]);

  const resolveSender = (senderId: string, conv: Conversation): User | undefined => {
    if (conv.participants) {
      const match = conv.participants.find((p) => p.id === senderId);
      if (match) return match;
    }
    if (conv.participant.id === senderId) return conv.participant;
    return contacts.find((u) => u.id === senderId);
  };

  const canSubmitNewMail =
    selectedRecipients.length > 0 && newMailSubject.trim().length > 0 && newMailBody.trim().length > 0;

  return (
    <div className="w-full max-w-full bg-white dark:bg-[#12161D] border border-slate-200/90 dark:border-neutral-800 rounded-2xl shadow-xs overflow-hidden h-[calc(100vh-8.5rem)] min-h-[540px] max-h-[750px] flex flex-col md:flex-row relative">
      
      {/* ========================================================
          LEFT COLUMN: CONVERSATION LIST (User/Group + Subject only)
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
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-neutral-400 tabular-nums">
                {conversations.length} {conversations.length === 1 ? 'mail' : 'mails'}
              </span>
              <button
                type="button"
                onClick={() => setShowNewMailModal(true)}
                className="p-1.5 rounded-lg bg-[#FFC928]/20 hover:bg-[#FFC928]/35 text-[#B87A00] dark:text-[#FFC928] transition-colors cursor-pointer"
                title="Compose new mail or group mail"
                aria-label="Compose new mail or group mail"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="relative min-w-0">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search mail or subject..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700/80 rounded-xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] min-w-0"
            />
          </div>
        </div>

        {/* Conversations List — ONLY mail subject shown under each name */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-neutral-800/60 no-scrollbar">
          {filteredConversations.length > 0 ? (
            filteredConversations.map((conv) => {
              const isActive = conv.id === activeConversation?.id;
              const isGroup = isGroupConversation(conv);
              const displayName = getConversationDisplayName(conv);
              return (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConv(conv.id)}
                  className={`w-full p-3 sm:p-3.5 flex items-center gap-2.5 text-left transition-colors cursor-pointer relative ${
                    isActive
                      ? 'bg-[#FFC928]/15 dark:bg-[#FFC928]/10'
                      : 'hover:bg-neutral-100/60 dark:hover:bg-neutral-800/40'
                  }`}
                >
                  {isActive && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#FFC928] rounded-r-full" />
                  )}

                  <div className="relative shrink-0">
                    {isGroup ? (
                      <div className="w-10 h-10 rounded-full bg-neutral-900 dark:bg-[#FFC928]/20 text-[#FFC928] flex items-center justify-center ring-1 ring-neutral-200 dark:ring-[#FFC928]/30">
                        <Users className="w-4 h-4" />
                      </div>
                    ) : (
                      <Avatar src={conv.participant.avatar} name={conv.participant.name} size="md" />
                    )}
                    {isGroup ? (
                      <span className="absolute -bottom-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FFC928] text-neutral-950 text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white dark:ring-[#12161D]">
                        {conv.participants!.length}
                      </span>
                    ) : (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#12161D]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                        {displayName}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {conv.unreadCount > 0 && (
                          <span className="w-2 h-2 rounded-full bg-[#FFC928]" />
                        )}
                        <span className="text-[10px] text-neutral-400 tabular-nums">
                          {conv.lastMessageTime}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs font-medium truncate leading-snug text-neutral-700 dark:text-neutral-300">
                      {conv.lastMessageSubject || 'No subject'}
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
          RIGHT COLUMN: CHAT SECTION
         ======================================================== */}
      {activeConversation ? (
        (() => {
          const activeIsGroup = isGroupConversation(activeConversation);
          const activeDisplayName = getConversationDisplayName(activeConversation);
          const activeSubtitle = activeIsGroup
            ? `${activeConversation.participants!.length} recipients · ${activeConversation
                .participants!.map((p) => p.name.split(' ')[0])
                .join(', ')}`
            : `${activeConversation.participant.role} · @${activeConversation.participant.handle}`;

          return (
            <div 
              className={`flex-1 min-w-0 flex flex-col h-full bg-white dark:bg-[#12161D] overflow-hidden ${
                !showMobileChat ? 'hidden md:flex' : 'flex'
              }`}
            >
              {/* 1. TOP HEADER: Contact / Group Profile Strip */}
              <div className="p-3 sm:py-3.5 px-4 sm:px-6 border-b border-slate-200 dark:border-neutral-800 flex items-center justify-between bg-white dark:bg-[#12161D] shrink-0 min-w-0">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowMobileChat(false)}
                    className="md:hidden p-1.5 -ml-1 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                    title="Back to conversations list"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>

                  {activeIsGroup ? (
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <div className="w-10 h-10 rounded-full bg-neutral-900 dark:bg-[#FFC928]/20 text-[#FFC928] flex items-center justify-center ring-1 ring-neutral-200 dark:ring-[#FFC928]/30">
                          <Users className="w-4 h-4" />
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FFC928] text-neutral-950 text-[9px] font-extrabold flex items-center justify-center ring-2 ring-white dark:ring-[#12161D]">
                          {activeConversation.participants!.length}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white truncate">
                          {activeDisplayName}
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                          {activeSubtitle}
                        </p>
                      </div>
                    </div>
                  ) : (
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
                          {activeSubtitle}
                        </p>
                      </div>
                    </button>
                  )}
                </div>

                <button 
                  type="button"
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0 cursor-pointer"
                  title="More options"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>

              {/* 2. READ-ONLY / LOCKED SUBJECT BAR UNDER PROFILE PIC */}
              <div className="px-4 py-2.5 sm:px-6 bg-[#FAFBFD] dark:bg-[#0E1116] border-b border-slate-200/80 dark:border-neutral-800/80 shrink-0">
                <div className="flex items-center gap-2.5 px-3.5 py-2 bg-white dark:bg-[#161B22] border border-slate-200/90 dark:border-neutral-700/80 rounded-xl shadow-2xs select-text">
                  <Mail className="w-4 h-4 text-[#FFC928] shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#B87A00] dark:text-[#FFC928] select-none shrink-0">
                    SUBJECT:
                  </span>
                  <span className="flex-1 min-w-0 text-xs sm:text-[13px] font-semibold text-neutral-900 dark:text-white truncate">
                    {activeConversation.lastMessageSubject || 'No subject'}
                  </span>
                  <Lock
                    className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 shrink-0"
                    aria-label="Subject cannot be changed"
                  />
                </div>
              </div>

              {/* 3. CHAT MESSAGES STREAM (Chat message text only, no subject inside bubbles) */}
              <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-white dark:bg-[#12161D] min-w-0">
                {activeConversation.messages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  const sender = !isMine && activeIsGroup ? resolveSender(msg.senderId, activeConversation) : undefined;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} min-w-0`}
                    >
                      {activeIsGroup && !isMine && sender && (
                        <span className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1 px-1">
                          {sender.name}
                        </span>
                      )}

                      <div
                        className={`max-w-[85%] sm:max-w-[75%] min-w-[80px] px-4 py-3 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-xs break-words [overflow-wrap:anywhere] ${
                          isMine
                            ? 'bg-black text-white dark:bg-black dark:text-white rounded-br-xs'
                            : 'bg-[#F2F4F8] dark:bg-[#161B22] text-neutral-900 dark:text-white border border-slate-200/90 dark:border-neutral-800 rounded-bl-xs'
                        }`}
                      >
                        <div className="whitespace-pre-wrap leading-relaxed select-text font-normal">
                          {msg.text}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 px-1 tabular-nums select-none">
                        <span>{msg.timestamp}</span>
                        <CheckCheck className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* 4. BOTTOM MESSAGE INPUT & SEND BAR */}
              <form
                onSubmit={handleSend}
                className="p-3 sm:px-5 sm:py-3.5 border-t border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#12161D] shrink-0 min-w-0"
              >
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
                      placeholder={`Reply to ${activeDisplayName}...`}
                      className="w-full px-4 py-2.5 sm:py-3 text-xs sm:text-[13px] leading-relaxed bg-[#FAFBFD] dark:bg-neutral-900 border border-slate-200 dark:border-neutral-700/80 rounded-2xl text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none max-h-28 min-h-[42px] block"
                    />
                  </div>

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
          );
        })()
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 sm:p-10 bg-white dark:bg-[#12161D] text-center select-none animate-in fade-in duration-200">
          <div className="relative mb-6">
            <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden ring-4 ring-[#FFC928]/25 dark:ring-[#FFC928]/30 shadow-[0_12px_36px_rgba(255,201,40,0.18)] bg-[#FFE58F] flex items-center justify-center">
              <img
                src="/src/assets/images/messages_welcome_illustration_1797931479377.jpg"
                alt="Start a conversation on Pitchers"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.14]"
              />
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-2">
            Your chats will show up here.
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 max-w-xs leading-relaxed mb-6">
            Get started by tapping the button below or picking a conversation from the left.
          </p>

          <button
            type="button"
            onClick={() => setShowNewMailModal(true)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs sm:text-[13px] font-extrabold uppercase tracking-wide shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            <span className="w-5 h-5 rounded-full bg-neutral-950 text-[#FFC928] flex items-center justify-center">
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
            </span>
            <span>Start Chatting</span>
          </button>
        </div>
      )}

      {/* ========================================================
          NEW MAIL / GROUP MAIL COMPOSER MODAL
         ======================================================== */}
      {showNewMailModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={resetNewMailModal}
          >
            <form
              onSubmit={handleSubmitNewMail}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white dark:bg-[#16171B] border border-gray-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-gray-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFC928]/20 text-[#B87A00] dark:text-[#FFC928] flex items-center justify-center">
                    {selectedRecipients.length > 1 ? (
                      <Users className="w-4 h-4" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-white leading-tight">
                      {selectedRecipients.length > 1 ? 'New Group Mail' : 'Compose New Mail'}
                    </h2>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Select one or more recipients to send the same mail
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetNewMailModal}
                  className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Form Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                {/* Recipients Multi-Select */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      To ({selectedRecipients.length} selected)
                    </label>
                    {selectedRecipients.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSelectedRecipientIds([])}
                        className="text-[11px] font-medium text-[#B87A00] dark:text-[#FFC928] hover:underline cursor-pointer"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  {selectedRecipients.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRecipients.map((person) => (
                        <span
                          key={person.id}
                          className="inline-flex items-center gap-1.5 pl-1 pr-2 py-0.5 rounded-full bg-[#FFC928]/20 text-neutral-900 dark:text-white text-[11px] font-semibold"
                        >
                          <Avatar src={person.avatar} name={person.name} size="xs" />
                          <span className="truncate max-w-[130px]">{person.name}</span>
                          <button
                            type="button"
                            onClick={() => toggleRecipient(person.id)}
                            className="text-neutral-600 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
                            aria-label={`Remove ${person.name}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={contactSearch}
                      onChange={(e) => setContactSearch(e.target.value)}
                      placeholder="Search people to add to this mail..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>

                  <div className="max-h-36 overflow-y-auto border border-gray-200/80 dark:border-neutral-800 rounded-xl divide-y divide-gray-100 dark:divide-neutral-800/70 bg-neutral-50/40 dark:bg-neutral-900/40">
                    {filteredContacts.length > 0 ? (
                      filteredContacts.map((person) => {
                        const isSelected = selectedRecipientIds.includes(person.id);
                        return (
                          <button
                            key={person.id}
                            type="button"
                            onClick={() => toggleRecipient(person.id)}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#FFC928]/15 dark:bg-[#FFC928]/10'
                                : 'hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar src={person.avatar} name={person.name} size="xs" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                                  {person.name}
                                </p>
                                <p className="text-[10.5px] text-neutral-500 dark:text-neutral-400 truncate">
                                  {person.role} · @{person.handle}
                                </p>
                              </div>
                            </div>
                            <div
                              className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'bg-[#FFC928] border-[#FFC928] text-neutral-950'
                                  : 'border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="py-5 text-center text-xs text-neutral-400">
                        No matching contacts found.
                      </div>
                    )}
                  </div>
                </div>

                {/* Optional Group Name when 2+ recipients selected */}
                {selectedRecipients.length > 1 && (
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Group Name <span className="normal-case font-normal text-neutral-400">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={newMailGroupTitle}
                      onChange={(e) => setNewMailGroupTitle(e.target.value)}
                      placeholder="e.g. Seed Round Team, Product Sync..."
                      className="w-full px-3.5 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                    />
                  </div>
                )}

                {/* Subject Field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Subject <span className="text-red-500">*</span>
                    </label>
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-neutral-400">
                      <Lock className="w-3 h-3" />
                      Locked after sending
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={newMailSubject}
                    onChange={(e) => setNewMailSubject(e.target.value)}
                    placeholder="Enter mail subject..."
                    className="w-full px-3.5 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-medium text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928]"
                  />
                </div>

                {/* First Message */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={newMailBody}
                    onChange={(e) => setNewMailBody(e.target.value)}
                    placeholder="Write your message..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1 focus:ring-[#FFC928] resize-none"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3.5 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-end gap-2 shrink-0 bg-neutral-50/50 dark:bg-neutral-900/40">
                <button
                  type="button"
                  onClick={resetNewMailModal}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitNewMail}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FFC928] hover:bg-[#F0BC1F] text-neutral-950 text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {selectedRecipients.length > 1
                      ? `Send to ${selectedRecipients.length} People`
                      : 'Send Mail'}
                  </span>
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};

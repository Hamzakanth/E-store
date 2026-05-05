// ═══════════════════════════════════════
// CHAT MESSAGE — Individual message bubble
// ═══════════════════════════════════════

const ChatMessage = ({ message, isOwn = false }) => {
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex gap-2 mb-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold
        ${isOwn ? 'bg-accent-blue text-white' : 'bg-gray-200 text-gray-600'}`}>
        {isOwn ? 'Y' : 'S'}
      </div>

      {/* Bubble */}
      <div className={`max-w-[75%]`}>
        <div className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed
          ${isOwn
            ? 'bg-accent-blue text-white rounded-br-md'
            : 'bg-gray-100 text-text-primary rounded-bl-md'
          }`}>
          {message.text}
        </div>
        <p className={`text-[10px] text-text-secondary mt-1 ${isOwn ? 'text-right' : ''}`}>
          {time}
        </p>
      </div>
    </div>
  );
};

export default ChatMessage;

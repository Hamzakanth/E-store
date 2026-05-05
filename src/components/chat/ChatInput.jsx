// ═══════════════════════════════════════
// CHAT INPUT — Message input bar
// ═══════════════════════════════════════
import { useState } from 'react';

const ChatInput = ({ onSend, onTyping }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onSend(text.trim());
      setText('');
      onTyping?.(false);
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    onTyping?.(e.target.value.length > 0);
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 p-3 border-t border-gray-100 bg-white">
      {/* Emoji placeholder */}
      <button type="button" className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-text-secondary cursor-pointer">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
        </svg>
      </button>

      <input
        type="text"
        value={text}
        onChange={handleChange}
        placeholder="Type a message..."
        className="flex-1 text-sm text-text-primary placeholder-text-secondary outline-none bg-gray-50 rounded-full px-4 py-2"
      />

      <button
        type="submit"
        disabled={!text.trim()}
        className="p-2 rounded-full bg-accent-blue text-white disabled:opacity-40 hover:bg-blue-700 transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
        </svg>
      </button>
    </form>
  );
};

export default ChatInput;

import { useState, useRef, useEffect } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });
    const data = await res.json();

    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: data.reply || data.error || '오류가 발생했습니다.' },
    ]);
    setLoading(false);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={s.page}>
      <div style={s.window}>

        {/* 상단 헤더 */}
        <div style={s.header}>
          <div style={s.avatar}>🤖</div>
          <div>
            <div style={s.headerName}>AI 어시스턴트</div>
            <div style={s.headerSub}>활성 상태</div>
          </div>
        </div>

        {/* 채팅 영역 */}
        <div style={s.chatArea}>
          {messages.length === 0 && (
            <div style={s.emptyState}>
              <div style={s.emptyAvatar}>🤖</div>
              <div style={s.emptyName}>AI 어시스턴트</div>
              <div style={s.emptySub}>메시지를 보내 대화를 시작해보세요</div>
            </div>
          )}

          {messages.map((msg, i) => {
            const isUser = msg.role === 'user';
            return (
              <div key={i} style={{ ...s.row, justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
                {!isUser && <div style={s.smallAvatar}>🤖</div>}
                <div
                  style={{
                    ...s.bubble,
                    background: isUser
                      ? 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)'
                      : '#efefef',
                    color: isUser ? '#fff' : '#262626',
                    borderBottomRightRadius: isUser ? 4 : 18,
                    borderBottomLeftRadius: isUser ? 18 : 4,
                  }}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}

          {loading && (
            <div style={{ ...s.row, justifyContent: 'flex-start' }}>
              <div style={s.smallAvatar}>🤖</div>
              <div style={{ ...s.bubble, background: '#efefef', color: '#262626', borderBottomLeftRadius: 4 }}>
                <TypingDots />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* 입력창 */}
        <div style={s.inputBar}>
          <input
            style={s.input}
            type="text"
            placeholder="메시지 보내기..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          {input.trim() && (
            <button style={s.sendBtn} onClick={sendMessage} disabled={loading}>
              보내기
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <span style={{ display: 'flex', gap: 4, alignItems: 'center', height: 16 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#aaa',
            animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-5px); }
        }
      `}</style>
    </span>
  );
}

const s = {
  page: {
    minHeight: '100vh',
    background: '#fafafa',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
  window: {
    width: 400,
    height: '85vh',
    maxHeight: 700,
    background: '#fff',
    border: '1px solid #dbdbdb',
    borderRadius: 12,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    borderBottom: '1px solid #dbdbdb',
    background: '#fff',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 22,
    flexShrink: 0,
  },
  headerName: {
    fontWeight: 600,
    fontSize: 14,
    color: '#262626',
  },
  headerSub: {
    fontSize: 12,
    color: '#8e8e8e',
    marginTop: 1,
  },
  chatArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginTop: 40,
    gap: 8,
  },
  emptyAvatar: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 36,
  },
  emptyName: {
    fontWeight: 600,
    fontSize: 15,
    color: '#262626',
    marginTop: 4,
  },
  emptySub: {
    fontSize: 13,
    color: '#8e8e8e',
  },
  row: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: 6,
  },
  smallAvatar: {
    width: 26,
    height: 26,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #833ab4, #fd1d1d, #fcb045)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '72%',
    padding: '10px 14px',
    borderRadius: 18,
    fontSize: 14,
    lineHeight: 1.5,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  inputBar: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderTop: '1px solid #dbdbdb',
    background: '#fff',
  },
  input: {
    flex: 1,
    padding: '9px 14px',
    border: '1px solid #dbdbdb',
    borderRadius: 22,
    fontSize: 14,
    outline: 'none',
    background: '#fff',
    color: '#262626',
  },
  sendBtn: {
    background: 'none',
    border: 'none',
    color: '#0095f6',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
    padding: '4px 2px',
    flexShrink: 0,
  },
};

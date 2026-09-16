import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  offerId: string;
  user: any; // {id, name, role}
}

export const ChatModal: React.FC<ChatModalProps> = ({ isOpen, onClose, offerId, user }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen || !offerId) return;

    // Fetch history
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/messages/${offerId}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.data) {
          setMessages(data.data);
        }
      })
      .catch(console.error);

    // Connect socket
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join_room', offerId);
    });

    newSocket.on('receive_message', (msg: any) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [isOpen, offerId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!inputValue.trim() || !socket) return;
    
    const messageData = {
      offerId,
      senderId: user.id,
      senderName: user.name,
      text: inputValue
    };

    socket.emit('send_message', messageData);
    setInputValue('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div 
          className="bg-white rounded-2xl w-full max-w-md h-[80vh] flex flex-col shadow-2xl overflow-hidden"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
        >
          {/* Header */}
          <div className="bg-primary p-4 flex justify-between items-center text-white">
            <div>
              <h2 className="font-bold text-lg">Negotiation Room</h2>
              <p className="text-xs text-primary-100">End-to-End Encrypted</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 bg-slate-50 overflow-y-auto p-4 flex flex-col gap-3">
            {messages.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-slate-400 text-sm italic">
                No messages yet. Say hi!
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isMe = msg.senderId === user.id;
                return (
                  <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    {!isMe && <span className="text-[10px] text-slate-400 mb-1 ml-1">{msg.senderName}</span>}
                    <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                      isMe ? 'bg-primary text-white rounded-br-none' : 'bg-white border border-slate-200 text-slate-700 rounded-bl-none shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-slate-100 flex items-center gap-2">
            <input 
              type="text" 
              placeholder="Type a message..." 
              className="flex-1 bg-slate-100 border-none rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
              onClick={handleSend}
              className={`p-2 rounded-full transition-colors ${
                inputValue.trim() ? 'bg-primary text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
              disabled={!inputValue.trim()}
            >
              <Send size={18} />
            </button>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};


/**
 * AI Chat Page
 * Chat with Miso, the AI support companion
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePremiumContext } from '@/context/PremiumContext';
import { useAuthGuard, useChat, useReducedMotion } from '@/hooks';
import { Button, Input, PremiumGate } from '@/components/ui';
import { AppLayout, Logo } from '@/components/composed';
import { ChatSkeleton } from '@/components/composed/skeletons';
import { ROUTES } from '@/lib/constants';
import MisoModeChips from '@/components/composed/chat/MisoModeChips';

export default function ChatPage() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const { isAuthenticated, loading: authLoading } = useAuthGuard();
  const { user, profile } = useAuth();
  const {
    messages,
    loading: chatLoading,
    sending,
    sendMessage,
    addGreeting,
  } = useChat(user?.id);
  const [input, setInput] = useState('');
  const [misoMode, setMisoMode] = useState('triggered_now');
  const messagesEndRef = useRef(null);

  // Add initial greeting if no messages loaded
  useEffect(() => {
    if (profile && !chatLoading && messages.length === 0) {
      addGreeting(profile.name);
    }
  }, [profile, chatLoading, messages.length, addGreeting]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, prefersReduced]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    setInput('');

    await sendMessage(userMessage, {
      userName: profile?.name,
      severityLevel: profile?.severity_level,
      misoMode,
    });
  };

  const { isPremium, isLoading: premiumLoading } = usePremiumContext();

  if (authLoading || !isAuthenticated || chatLoading || premiumLoading) {
    return (
      <AppLayout showNav={false}>
        <ChatSkeleton />
      </AppLayout>
    );
  }

  if (!isPremium) {
    return (
      <AppLayout showNav={false}>
        <div className="flex items-center gap-4 px-4 py-3 border-b border-slate-800">
          <button
            onClick={() => router.push(ROUTES.DASHBOARD)}
            aria-label="Go back"
            className="p-3 -ml-3 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-light">MisoCalm AI</h1>
        </div>
        <PremiumGate feature="AI companion chat" />
      </AppLayout>
    );
  }

  return (
    <AppLayout showNav={false}>
      <div className="flex flex-col h-[100dvh]">
        {/* Header */}
        <div className="flex items-center gap-4 px-4 py-3 border-b border-slate-800">
          <button
            onClick={() => router.push(ROUTES.DASHBOARD)}
            aria-label="Go back"
            className="p-3 -ml-3 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Logo size="sm" animate />
          <div className="flex-1">
            <h1 className="text-white font-light">MisoCalm AI</h1>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs text-slate-400">Online</span>
            </div>
          </div>
        </div>

        <MisoModeChips activeMode={misoMode} onChange={setMisoMode} />

        {/* Messages */}
        <div role="log" aria-label="Conversation" tabIndex={0} className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id || msg.createdAt}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`
                  max-w-[80%] px-4 py-3 rounded-2xl
                  ${msg.role === 'user'
                    ? 'bg-primary-cta border border-indigo-500/30 text-white'
                    : msg.isError
                      ? 'bg-rose-500/10 border border-rose-500/20 text-rose-300'
                      : 'bg-slate-700/80 text-white'
                  }
                `}
              >
                <p className="text-sm font-light whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-slate-800 px-4 py-3 rounded-2xl">
                <span className="sr-only">Writing a reply</span>
                <div className="flex gap-1" aria-hidden="true">
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '144ms' }} />
                  <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '233ms' }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-800 bg-deep-space">
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              aria-label="Your message"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              className="flex-1"
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || sending}
              size="icon"
              aria-label="Send message"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

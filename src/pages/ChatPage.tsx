import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, X } from 'lucide-react';
import { getAgent, getChatHistory, sendChatMessage } from '../services/api';
import type { Agent, ChatMessage } from '../types';
import { avatarColor, initials, cn } from '../lib/utils';

export default function ChatPage() {
  const { simulationId, agentId } = useParams<{ simulationId: string; agentId: string }>();
  const navigate = useNavigate();

  const [agent, setAgent] = useState<Agent | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showDetails, setShowDetails] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!agentId || !simulationId) return;
    Promise.all([
      getAgent(agentId),
      getChatHistory(agentId, simulationId),
    ]).then(([agentData, thread]) => {
      setAgent(agentData);
      setMessages(thread.messages);
      setLoading(false);
    });
  }, [agentId, simulationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  async function handleSend() {
    if (!input.trim() || isTyping || !agentId || !simulationId) return;
    const text = input.trim();
    setInput('');
    const userMsg: ChatMessage = {
      message_id: `local_${Date.now()}`,
      role: 'user',
      text,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);
    try {
      const res = await sendChatMessage(agentId, { message: text, simulation_id: simulationId });
      const agentMsg: ChatMessage = {
        message_id: res.message_id,
        role: 'agent',
        text: res.reply,
        created_at: new Date().toISOString(),
      };
      setMessages(prev => [...prev, agentMsg]);
    } finally {
      setIsTyping(false);
    }
  }

  if (loading || !agent) {
    return (
      <div className="h-[calc(100vh-64px)] flex items-center justify-center">
        <div className="w-8 h-8 bg-blue-700 rotate-45 animate-spin-slow" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col animate-fade-up">
      {/* Chat Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate(`/results/${simulationId}`)}
          className="p-2 rounded-full hover:bg-slate-100 transition-all text-slate-500"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
          style={{ backgroundColor: avatarColor(agent.name) }}
        >
          {initials(agent.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-lg font-bold text-slate-900">{agent.name}</div>
          <div className="text-xs text-slate-400 font-medium truncate">
            Age {agent.age} · {agent.occupation} · {agent.location} · {agent.ethnicity} · {agent.income_bracket}
          </div>
        </div>
        <button
          onClick={() => setShowDetails(true)}
          className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
        >
          Persona Details
        </button>
      </div>

      {/* Warning Banner */}
      <div className="bg-amber-50 border-b border-amber-100 py-2 px-6 text-center">
        <p className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">
          ⚠️ {agent.name} is a synthetic AI persona — not a real person. Responses simulate likely viewpoints based on census demographic data.
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-slate-50 px-6 py-8 flex flex-col gap-6">
        {messages.map(msg => (
          <div
            key={msg.message_id}
            className={cn(
              'flex flex-col max-w-2xl',
              msg.role === 'user' ? 'items-end ml-auto' : 'items-start'
            )}
          >
            <div
              className={cn(
                'px-5 py-3.5 rounded-2xl text-sm leading-relaxed shadow-sm',
                msg.role === 'user'
                  ? 'bg-blue-700 text-white rounded-br-none'
                  : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
              )}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex items-start max-w-2xl">
            <div className="bg-white border border-slate-200 px-5 py-3.5 rounded-2xl rounded-bl-none flex gap-1.5">
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full typing-dot" style={{ animationDelay: '0s' }} />
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full typing-dot" style={{ animationDelay: '0.15s' }} />
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full typing-dot" style={{ animationDelay: '0.3s' }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="bg-white border-t border-slate-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex gap-3 items-center">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder={`Ask ${agent.name} a question about this policy...`}
            className="flex-1 h-12 px-5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-600 transition-all text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-12 h-12 rounded-full bg-blue-700 text-white flex items-center justify-center hover:bg-blue-800 transition-all shadow-lg shadow-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Persona Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setShowDetails(false)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-up">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-8 py-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Persona Details</h2>
              <button
                onClick={() => setShowDetails(false)}
                className="p-2 rounded-full hover:bg-slate-100 transition-all text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-8">
              <div className="flex items-center gap-4 mb-8">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-white text-lg font-bold"
                  style={{ backgroundColor: avatarColor(agent.name) }}
                >
                  {initials(agent.name)}
                </div>
                <div>
                  <div className="text-xl font-bold text-slate-900">{agent.name}</div>
                  <div className="text-sm text-slate-500">{agent.occupation}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { label: 'Age', val: String(agent.age) },
                  { label: 'Location', val: agent.location },
                  { label: 'Ethnicity', val: agent.ethnicity },
                  { label: 'Income', val: agent.income_bracket },
                  { label: 'Family Status', val: agent.family_status },
                  { label: 'Policy View', val: agent.policy_sentiment },
                ].map(item => (
                  <div key={item.label} className="p-3 bg-slate-50 rounded-xl">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{item.label}</div>
                    <div className="text-sm font-bold text-slate-700 capitalize">{item.val}</div>
                  </div>
                ))}
              </div>

              <div className="mb-6">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Values</div>
                <div className="flex flex-wrap gap-2">
                  {agent.values.map(v => (
                    <span key={v} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold">
                      {v}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Policy Response Scores</div>
                <div className="space-y-3">
                  {[
                    { label: 'Economic Impact', val: agent.scores.economic_impact },
                    { label: 'Social Equity', val: agent.scores.social_equity },
                    { label: 'Behavioral Change', val: agent.scores.behavioral_change },
                    { label: 'Trust in Gov.', val: agent.scores.trust_in_gov },
                  ].map(score => (
                    <div key={score.label} className="flex items-center gap-3">
                      <div className="w-32 text-xs font-bold text-slate-500">{score.label}</div>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${score.val}%` }}
                        />
                      </div>
                      <div className="w-8 text-right text-xs font-bold text-slate-700">{score.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  Mountain,
  Compass,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { intelligenceApi } from '../services/intelligenceApi';
import { Button } from '../components/ui/Button';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  matchedDestinations?: any[];
  timestamp?: string;
}

const SAMPLE_PROMPTS = [
  'Which destination in India has the best weather right now?',
  'Compare Goa and Alleppey for a relaxing winter vacation.',
  'Is this weekend a good time to visit Manali or Shimla?',
  'Recommend royal heritage destinations in Rajasthan for family travel.',
  'Should I visit Auli or Gulmarg for snowfall?',
];

export function AssistantPage() {
  const [query, setQuery] = useState('');
  const [profile, setProfile] = useState('general');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am your **Raahi360 Travel Intelligence Assistant**. Ask me anything about current destination conditions, upcoming snowfall, best seasons, or comparisons across India. Every answer is grounded in verified weather and atmospheric data.',
      timestamp: 'Ready',
    },
  ]);

  const handleSend = async (questionText?: string) => {
    const text = questionText || query;
    if (!text.trim() || loading) return;

    const userMsg: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);

    try {
      const data = await intelligenceApi.askAssistant(text, profile);
      const assistantMsg: Message = {
        role: 'assistant',
        content: data.response,
        matchedDestinations: data.matched_destinations,
        timestamp: data.timestamp,
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: 'I encountered an error querying the destination telemetry. Please ensure the backend is active.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 pb-24">
      {/* Header */}
      <div className="space-y-2 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200/80">
          <Sparkles className="w-3.5 h-3.5" />
          Grounded AI Assistant
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          AI Travel Intelligence Assistant
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Ask questions in natural language. Get recommendations backed by live weather feeds, visibility forecasts, and verified Raahi Scores.
        </p>
      </div>

      {/* Suggested Prompt Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {SAMPLE_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            className="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-slate-200/90 text-slate-700 hover:border-blue-300 hover:text-blue-600 shadow-2xs transition-all"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col h-[580px]">
        {/* Messages Scroll Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-400 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4.5 text-sm leading-relaxed space-y-3 ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white ml-12 rounded-tr-xs'
                    : 'bg-white border border-slate-200/80 text-slate-800 shadow-2xs rounded-tl-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.content}</div>

                {/* Destination Cards inside assistant message */}
                {msg.matchedDestinations && msg.matchedDestinations.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                    {msg.matchedDestinations.map(d => (
                      <Link
                        key={d.slug}
                        to={`/destination/${d.slug}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors"
                      >
                        <Mountain className="w-3.5 h-3.5 text-blue-600" />
                        {d.name} Dashboard
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                      </Link>
                    ))}
                  </div>
                )}

                {msg.timestamp && (
                  <div className="text-[10px] text-slate-400 text-right pt-1">
                    {msg.timestamp}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 italic p-3">
              <Sparkles className="w-4 h-4 text-teal-500 animate-spin" />
              Retrieving live telemetry and running suitability model...
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-100">
          <form
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Ask about weather, snowfall, best time, or compare destinations..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button type="submit" variant="primary" disabled={!query.trim() || loading}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

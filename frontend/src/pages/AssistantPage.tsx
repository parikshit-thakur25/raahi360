import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Send,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Compass,
  MessageSquare,
  HelpCircle,
  Clock,
  Radio,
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
  { label: 'Best weather right now', query: 'Which destination in India has the best weather right now?' },
  { label: 'Goa vs Alleppey', query: 'Compare Goa and Alleppey for a relaxing winter vacation.' },
  { label: 'Manali or Shimla this weekend', query: 'Is this weekend a good time to visit Manali or Shimla?' },
  { label: 'Rajasthan family trip', query: 'Recommend royal heritage destinations in Rajasthan for family travel.' },
  { label: 'Gulmarg vs Auli snowfall', query: 'Should I visit Auli or Gulmarg for snowfall?' },
];

const TRAVEL_PROFILES = [
  { id: 'general', label: 'Balanced' },
  { id: 'snow_seeker', label: 'Snow Seeker' },
  { id: 'clear_skies', label: 'Clear Skies' },
  { id: 'family', label: 'Family Friendly' },
  { id: 'adventure', label: 'Trekking & Adventure' },
];

export function AssistantPage() {
  const [query, setQuery] = useState('');
  const [profile, setProfile] = useState('general');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        'Hello! I am your **Raahi360 Travel Assistant**. Ask me anything about current destination conditions, snowfall chances, road connectivity, or comparisons across India. All answers are grounded in live Open-Meteo weather data.',
      timestamp: 'Ready',
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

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
          content: 'Sorry, I encountered an issue querying the destination weather service. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
      {/* Compact Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 mb-1">
            <Sparkles className="w-3 h-3 text-blue-600" />
            AI Travel Assistant
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Weather & Travel Q&A
          </h1>
          <p className="text-xs text-slate-500">
            Ask natural language questions about Indian destinations. Answers are verified using live meteorological endpoints.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Open-Meteo Connected
          </span>
        </div>
      </div>

      {/* Main Intact 2-Column Chat Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: Travel Style & Quick Questions (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Quick Prompts Panel */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
                Suggested Questions
              </span>
            </div>

            <div className="space-y-1.5">
              {SAMPLE_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(item.query)}
                  className="w-full text-left p-2.5 rounded-xl text-xs font-medium bg-slate-50 hover:bg-blue-50/70 hover:text-blue-700 border border-slate-200/70 transition-all flex items-center justify-between group"
                >
                  <span className="line-clamp-1">{item.label}</span>
                  <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-blue-600 shrink-0 ml-1.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Travel Style Preference Selector */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs space-y-2.5">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              Travel Preference Profile
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {TRAVEL_PROFILES.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProfile(p.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-center transition-all ${
                    profile === p.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 leading-tight pt-1">
              Suitability answers dynamically adjust weights based on your selected profile.
            </p>
          </div>
        </div>

        {/* Right Side: Chat Container (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col h-[560px]">
          {/* Chat Window Top Bar */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1.5 font-semibold text-slate-800">
              <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
              Conversation Thread
            </span>
            <span className="text-[11px] text-slate-400">
              Profile: <strong className="text-slate-700 capitalize">{profile.replace('_', ' ')}</strong>
            </span>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/40">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-xl rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white ml-8 rounded-tr-xs shadow-xs'
                      : 'bg-white border border-slate-200/80 text-slate-800 shadow-2xs rounded-tl-xs'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>

                  {/* Destination Chips inside assistant message */}
                  {msg.matchedDestinations && msg.matchedDestinations.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {msg.matchedDestinations.map(d => (
                        <Link
                          key={d.slug}
                          to={`/destination/${d.slug}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 transition-colors"
                        >
                          <MapPin className="w-3 h-3 text-blue-600" />
                          View {d.name}
                          <ArrowRight className="w-2.5 h-2.5 text-slate-400" />
                        </Link>
                      ))}
                    </div>
                  )}

                  {msg.timestamp && (
                    <div className="text-[10px] text-slate-400 text-right pt-0.5">
                      {msg.timestamp}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 italic p-2.5 bg-white/80 rounded-xl border border-slate-200/60 w-fit">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                Checking live destination weather and scores...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Integrated Input Bar */}
          <div className="p-3 bg-white border-t border-slate-200">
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
                placeholder="Ask about weather, snowfall, routes, or compare places..."
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!query.trim() || loading}
                className="font-bold px-3.5"
              >
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

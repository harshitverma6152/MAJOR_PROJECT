import React, { useState, useRef, useEffect } from "react";
import { X, Send, MessageSquare, MapPin, Mic, Volume2, VolumeX, Calendar } from "lucide-react";

interface ChatCard {
  id?: string;
  name: string;
  location: string;
  price: string;
  specs?: string;
  image: string;
  note?: string;
}

interface BookingCard {
  reference: string;
  residence: string;
  location: string;
  date: string;
  time: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  sources?: string[];
  cards?: ChatCard[];
  booking_card?: BookingCard | null;
}

interface GeminiChatbotProps {
  activeView: string;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  externalPrompt?: string | null;
  onClearExternalPrompt?: () => void;
  leadId?: string;
  onScoreUpdated?: (score: number, tier: string) => void;
}

const QUICK_PROMPTS = [
  "Mathura me koi villa hai?",
  "Villa in Goa under 15 cr",
  "Mumbai me penthouse chahiye",
  "Show me everything",
];

export const GeminiChatbot: React.FC<GeminiChatbotProps> = ({
  activeView,
  isOpen,
  setIsOpen,
  externalPrompt,
  onClearExternalPrompt,
  leadId,
  onScoreUpdated,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Good day. I am ZYRA, your private residence advisor. How may I assist you?",
      sources: ["Our portfolio"],
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceOutput, setVoiceOutput] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setSpeechSupported(Boolean(SR));
    }
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const speakReply = (text: string) => {
    if (!voiceOutput || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = /\b(hai|hain|mein|me|aap|namaste|kya|nahi)\b/i.test(text) ? "hi-IN" : "en-IN";
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  };

  const startVoiceInput = () => {
    if (typeof window === "undefined") return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const recognition = new SR();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e: any) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
        sendMessage(transcript);
      }
    };
    recognition.start();
  };

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || isLoading) return;

    const userTurn: ChatMessage = { role: "user", content: query };
    const nextMessages = [...messages, userTurn];
    setMessages(nextMessages);
    if (!textToSend) setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/v1/chatbot/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          active_view: activeView,
          lead_id: leadId || null,
          history: nextMessages.slice(-8).map((m) => ({
            role: m.role === "user" ? "user" : "model",
            content: m.content,
          })),
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      setOfflineMode(Boolean(data.offline_mode));
      if (data.updated_score !== null && data.updated_score !== undefined && data.updated_tier) {
        onScoreUpdated?.(data.updated_score, data.updated_tier);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
          sources: data.sources || [],
          cards: data.cards || [],
          booking_card: data.booking_card || null,
        },
      ]);
      speakReply(data.reply);
    } catch {
      setOfflineMode(true);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I am having trouble reaching the advisor service right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && isOpen) {
      sendMessage(externalPrompt);
      onClearExternalPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt, isOpen]);

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open ZYRA Advisor"
          className="fixed bottom-6 right-6 z-50 luxury-gold-btn px-5 py-3 rounded-full flex items-center space-x-2 shadow-xl"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="text-xs font-semibold tracking-wide">ZYRA</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[370px] sm:w-[420px] max-w-[calc(100vw-2rem)] h-[560px] max-h-[calc(100vh-3rem)] rounded-2xl bg-[#111114]/95 backdrop-blur-xl border border-white/15 shadow-2xl flex flex-col overflow-hidden animate-luxury-in">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-serif-luxury text-xl font-semibold text-[#f3efe7] leading-none">
                  ZYRA
                </h3>
                {offlineMode && (
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] text-stone-300 border border-white/10">
                    Offline mode
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#c9a96e] mt-1">
                Private Residence Advisor · English &amp; Hinglish
              </p>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setVoiceOutput((v) => !v)}
                title={voiceOutput ? "Mute voice replies" : "Enable voice replies"}
                className="p-2 rounded-lg text-stone-400 hover:text-[#dfd0b2] hover:bg-white/5 transition"
              >
                {voiceOutput ? <Volume2 className="h-4 w-4 text-[#c9a96e]" /> : <VolumeX className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-2 rounded-lg text-stone-400 hover:text-white hover:bg-white/5 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === "user"
                        ? "bg-[#c9a96e]/20 border border-[#c9a96e]/35 text-[#f5efe4]"
                        : "bg-white/5 border border-white/10 text-stone-200"
                    }`}
                  >
                    {m.content}
                    {m.sources && m.sources.length > 0 && m.role === "assistant" && (
                      <div className="mt-2 pt-1.5 border-t border-white/10 flex flex-wrap gap-1">
                        {m.sources.map((src) => (
                          <span
                            key={src}
                            className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/40 text-[#c9a96e] border border-[#c9a96e]/25"
                          >
                            {src}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {m.booking_card && (
                  <div className="p-3 rounded-xl bg-[#c9a96e]/15 border border-[#c9a96e]/40 text-xs space-y-1">
                    <div className="flex items-center space-x-1.5 font-semibold text-[#dfd0b2]">
                      <Calendar className="h-3.5 w-3.5 text-[#c9a96e]" />
                      <span>Viewing Confirmed · {m.booking_card.reference}</span>
                    </div>
                    <p className="text-white font-medium">{m.booking_card.residence}</p>
                    <p className="text-[11px] text-stone-300">
                      {m.booking_card.date} · {m.booking_card.time} · {m.booking_card.location}
                    </p>
                  </div>
                )}

                {m.cards && m.cards.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {m.cards.map((card) => (
                      <div
                        key={card.name}
                        className="shrink-0 w-48 rounded-lg overflow-hidden bg-black/50 border border-white/10"
                      >
                        <img src={card.image} alt={card.name} className="w-full h-24 object-cover" />
                        <div className="p-2.5 space-y-0.5">
                          <p className="text-[11px] font-medium text-[#f3efe7] truncate">{card.name}</p>
                          <p className="text-[10px] text-stone-400 flex items-center truncate">
                            <MapPin className="h-2.5 w-2.5 mr-1 text-[#c9a96e]" />
                            {card.location}
                          </p>
                          {card.specs && <p className="text-[10px] text-stone-400">{card.specs}</p>}
                          <p className="text-[11px] font-semibold text-[#dfd0b2] pt-0.5">{card.price}</p>
                          {card.note && <p className="text-[10px] text-emerald-300">{card.note}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isLoading && <div className="text-xs text-stone-400 px-1">ZYRA is typing...</div>}
          </div>

          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 text-[11px] px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-stone-300 transition"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-white/10 flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write in English or Hinglish..."
              className="flex-1 bg-black/40 border border-white/10 focus:border-[#c9a96e]/50 rounded-lg px-3.5 py-2 text-xs text-white placeholder-stone-500 outline-none"
            />
            {speechSupported && (
              <button
                type="button"
                onClick={startVoiceInput}
                title="Speak to ZYRA"
                className={`p-2.5 rounded-lg border transition ${
                  isListening
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-300"
                    : "bg-white/5 border-white/10 text-stone-300 hover:text-[#dfd0b2]"
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="luxury-gold-btn p-2.5 rounded-lg disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

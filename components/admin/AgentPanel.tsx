'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, Mic, Sparkles, LayoutDashboard, Map, Network, FileText, AlertTriangle, ExternalLink } from 'lucide-react';
import { useLang } from '@/lib/i18n/context';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/data/store';

interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  action?: 'navigate';
  href?: string;
}

type AgentAction =
  | { type: 'navigate'; href: string; response: string }
  | { type: 'show_detail'; id: string; response: string }
  | { type: 'unknown'; response: string };

const savedPrompts = [
  { label: 'Affiche les réclamations urgentes', icon: AlertTriangle, href: '/complaints' },
  { label: 'Montre la carte des problèmes d\'eau', icon: Map, href: '/map' },
  { label: 'Génère un rapport mensuel', icon: FileText, href: '/reports' },
  { label: 'Résume la réclamation CHK-1001', icon: AlertTriangle, href: '/complaints/CHK-1001' },
  { label: 'Retour au tableau de bord', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Montre le graphe de connaissance', icon: Network, href: '/knowledge-graph' },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const UNKNOWN_RESPONSES = [
  "Je peux uniquement naviguer vers les pages pré-construites : tableau de bord, réclamations, carte, graphe de connaissance, rapports et portail citoyen.",
  "Commande non reconnue. Essayez : « Affiche les réclamations urgentes », « Montre la carte », « Génère un rapport ».",
  "Fonctionnalité non disponible. Je ne peux naviguer que vers les pages existantes de l'application.",
];

const NAV_RESPONSES: Record<string, string[]> = {
  '/dashboard': [
    'Redirection vers le tableau de bord. Toutes les métriques sont affichées.',
    'Tableau de bord. Statistiques et carte disponibles.',
  ],
  '/complaints': [
    'Liste des réclamations. Filtrez par priorité ou catégorie.',
    'Toutes les réclamations. Utilisez les filtres pour affiner.',
  ],
  '/map': [
    'Carte interactive de Merzouga. Changez de couche ou filtrez par catégorie.',
    'Carte affichée. Mode points ou heatmap disponible.',
  ],
  '/knowledge-graph': [
    'Graphe de connaissance. Les nœuds relient réclamations, catégories et lieux.',
    'Visualisation du graphe. Cliquez sur un nœud pour explorer.',
  ],
  '/reports': [
    'Génération de rapport. Sélectionnez période et catégorie.',
    'Section rapports. Créez un PDF avec les filtres souhaités.',
  ],
  '/citizen': [
    'Portail citoyen. Déposez un nouveau signalement.',
    'Interface citoyenne. Formulaire de signalement prêt.',
  ],
};

function routeCommand(input: string): AgentAction {
  const lower = input.toLowerCase().trim();

  // Match complaint detail: "CHK-1001" or "chk-1001" pattern
  const idMatch = lower.match(/(chk[ -]?\d{3,4})/i);
  if (idMatch) {
    const id = idMatch[1].replace(/[ -]/g, '').toUpperCase();
    return {
      type: 'show_detail',
      id,
      response: `Affichage du détail de la réclamation ${id}.`,
    };
  }

  // Match specific keywords
  if (/dashboard|tableau de bord|accueil|home/i.test(lower)) {
    return { type: 'navigate', href: '/dashboard', response: pick(NAV_RESPONSES['/dashboard']) };
  }
  if (/carte|map|géo|cartographie/i.test(lower)) {
    return { type: 'navigate', href: '/map', response: pick(NAV_RESPONSES['/map']) };
  }
  if (/graphe|graph|knowledge|connaissance|réseau|network/i.test(lower)) {
    return { type: 'navigate', href: '/knowledge-graph', response: pick(NAV_RESPONSES['/knowledge-graph']) };
  }
  if (/rapport|report|pdf|export/i.test(lower)) {
    return { type: 'navigate', href: '/reports', response: pick(NAV_RESPONSES['/reports']) };
  }
  if (/citoyen|citizen|signalement|portail/i.test(lower)) {
    return { type: 'navigate', href: '/citizen', response: pick(NAV_RESPONSES['/citizen']) };
  }
  if (/réclamation|plainte|complaint|reclamation|liste/i.test(lower)) {
    return { type: 'navigate', href: '/complaints', response: pick(NAV_RESPONSES['/complaints']) };
  }

  return { type: 'unknown', response: pick(UNKNOWN_RESPONSES) };
}

export function AgentPanel() {
  const router = useRouter();
  const { t } = useLang();
  const complaints = useStore((s) => s.complaints);

  const [isOpen, setIsOpen] = useState(false);
  const [showPrompts, setShowPrompts] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [micBlocked, setMicBlocked] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  function safeId() {
    try { return crypto.randomUUID(); } catch { return Math.random().toString(36).slice(2, 9); }
  }

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const isLocalhost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!window.isSecureContext && !isLocalhost) {
      setMicBlocked('https');
      return;
    }
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicBlocked('nosupport');
      return;
    }
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'fr-FR';

    recognitionRef.current.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        interim += event.results[i][0].transcript;
      }
      setInput(interim);
    };

    recognitionRef.current.onerror = () => setIsRecording(false);
    recognitionRef.current.onend = () => setIsRecording(false);
  }, []);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setInput('');
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const speakText = (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const voice = voices.find((v) => v.lang.includes('fr') || v.lang.includes('ar')) || voices[0];
        if (voice) utterance.voice = voice;
        window.speechSynthesis.speak(utterance);
      }
    } catch {
      // TTS unavailable — silently skip
    }
  };

  const handleCommand = useCallback(
    (text: string) => {
      if (!text.trim() || isProcessing) return;

      setIsProcessing(true);
      setInput('');

      const userMsg: ChatMessage = { id: safeId(), role: 'user', text: text.trim() };
      setMessages((prev) => [...prev, userMsg]);

      setTimeout(() => {
        const action = routeCommand(text.trim());

        if (action.type === 'navigate') {
          const msg: ChatMessage = {
            id: safeId(),
            role: 'agent',
            text: action.response,
            action: 'navigate',
            href: action.href,
          };
          setMessages((prev) => [...prev, msg]);
          speakText(action.response);
          setTimeout(() => router.push(action.href), 600);
        } else if (action.type === 'show_detail') {
          const exists = complaints.some((c) => c.id === action.id);
          const response = exists
            ? action.response
            : `Réclamation ${action.id} introuvable. Essayez une autre.`;
          const msg: ChatMessage = {
            id: safeId(),
            role: 'agent',
            text: response,
            ...(exists ? { action: 'navigate' as const, href: `/complaints/${action.id}` } : {}),
          };
          setMessages((prev) => [...prev, msg]);
          speakText(response);
          if (exists) {
            setTimeout(() => router.push(`/complaints/${action.id}`), 600);
          }
        } else {
          const msg: ChatMessage = {
            id: safeId(),
            role: 'agent',
            text: action.response,
          };
          setMessages((prev) => [...prev, msg]);
          speakText(action.response);
        }

        setIsProcessing(false);
      }, 400);
    },
    [isProcessing, router, complaints],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCommand(input);
  };

  const onPromptClick = (href: string) => {
    setShowPrompts(false);
    router.push(href);
  };

  return (
    <>
      {!isOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
          className="fixed bottom-8 right-8 h-14 px-6 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 text-slate-950 flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(20,184,166,0.4)] z-50 font-bold tracking-wide hover:scale-105 transition-transform"
        >
          <Sparkles size={24} />
          <span className="text-lg">Nidaa AI</span>
        </motion.button>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '-100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '-100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 w-96 h-screen bg-slate-900/90 backdrop-blur-2xl border-r border-teal-500/20 shadow-2xl z-50 flex flex-col"
            dir="ltr"
          >
            <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400">
                  <Sparkles size={18} />
                </div>
                <h3 className="font-bold text-white tracking-wider">CHIKA-OS // NAV</h3>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowPrompts(!showPrompts)}
                  className="text-slate-400 hover:text-teal-400 transition-colors text-sm font-semibold"
                >
                  {t('agent.prompts')}
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden flex relative">
              <AnimatePresence>
                {showPrompts && (
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '-100%' }}
                    className="absolute inset-y-0 left-0 w-72 bg-slate-900 border-r border-white/10 z-10 p-4 overflow-y-auto"
                  >
                    <h4 className="text-slate-400 font-bold mb-4 uppercase text-xs tracking-widest">
                      {t('agent.prompts')}
                    </h4>
                    <div className="space-y-2">
                      {savedPrompts.map((p, i) => {
                        const Icon = p.icon;
                        return (
                          <button
                            key={i}
                            onClick={() => {
                              setShowPrompts(false);
                              setInput(p.label);
                              handleCommand(p.label);
                            }}
                            className="w-full text-left p-3 rounded-lg bg-white/5 hover:bg-teal-500/20 text-sm text-slate-300 hover:text-teal-400 transition-colors border border-transparent hover:border-teal-500/30 flex items-center gap-3"
                          >
                            <Icon size={16} className="shrink-0" />
                            <span>{p.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.length === 0 && (
                  <div className="text-center text-slate-500 mt-10">
                    <Bot size={48} className="mx-auto mb-4 opacity-20" />
                    <p>{t('agent.waiting')}</p>
                    <div className="mt-6 space-y-2">
                      {savedPrompts.slice(0, 3).map((p, i) => (
                        <button
                          key={i}
                          onClick={() => handleCommand(p.label)}
                          className="block w-full text-left px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-400 hover:text-teal-400 transition-colors"
                        >
                          &rarr; {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((m) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={m.id}
                    className={`flex flex-col gap-2 ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[90%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        m.role === 'user'
                          ? 'bg-white/10 text-white rounded-tr-sm'
                          : 'text-slate-300 bg-slate-800/50 border border-white/5 rounded-tl-sm'
                      }`}
                    >
                      {m.text}
                      {m.action === 'navigate' && m.href && (
                        <div className="mt-2 pt-2 border-t border-white/10">
                          <span className="text-teal-400 text-xs flex items-center gap-1">
                            <ExternalLink size={12} />
                            Navigation vers {m.href}
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}

                {isProcessing && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800/50 px-4 py-3 rounded-2xl border border-white/5 flex gap-1">
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, delay: 0 }}
                        className="w-2 h-2 bg-teal-500 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, delay: 0.2 }}
                        className="w-2 h-2 bg-teal-500 rounded-full"
                      />
                      <motion.div
                        animate={{ y: [0, -5, 0] }}
                        transition={{ repeat: Infinity, delay: 0.4 }}
                        className="w-2 h-2 bg-teal-500 rounded-full"
                      />
                    </div>
                  </div>
                )}

                <div ref={endOfMessagesRef} />
              </div>
            </div>

            <div className="p-4 border-t border-white/10 bg-slate-900">
              <form onSubmit={onSubmit} className="relative flex items-center">
                <button
                  type="button"
                  onClick={micBlocked ? undefined : toggleRecording}
                  className={`absolute left-3 transition-colors ${
                    micBlocked ? 'text-slate-600 cursor-not-allowed' :
                    isRecording ? 'text-red-500 animate-pulse' : 'text-slate-400 hover:text-teal-400'
                  }`}
                  title={micBlocked === 'https' ? 'Micro nécessite HTTPS ou localhost' : ''}
                >
                  <Mic size={20} />
                </button>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isRecording ? t('agent.listening') : t('agent.placeholder')}
                  className="w-full bg-slate-800 border border-white/10 rounded-full py-3 pl-12 pr-12 text-sm text-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isProcessing}
                  className="absolute right-2 p-2 bg-teal-500 text-slate-900 rounded-full hover:bg-teal-400 disabled:opacity-50 transition-colors"
                >
                  <Send size={16} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

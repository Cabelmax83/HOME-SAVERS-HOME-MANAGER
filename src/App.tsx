import React, { useState, useEffect, useRef } from "react";
import { 
  ShoppingCart, 
  Calendar, 
  Scale, 
  Gamepad2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Activity, 
  Clock, 
  User, 
  Baby, 
  Utensils, 
  ChevronRight, 
  Info, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  Fingerprint, 
  Mail, 
  Heart, 
  Wifi, 
  Coffee, 
  Tv, 
  Zap, 
  Check, 
  Lock, 
  Home, 
  Users,
  PieChart,
  Moon,
  Volume2,
  X,
  Menu
} from "lucide-react";

// --- TYPES & INTERFACES ---
interface Agent {
  id: string;
  name: string;
  title: string;
  role: string;
  color: string;
  icon: React.ReactNode;
  accentClass: string;
  avatarBg: string;
  borderColor: string;
  dialogue: string;
  detail: string;
  impact: string;
}

interface PerformanceMetric {
  label: string;
  before: string;
  after: string;
  improvement: string;
}

export default function App() {
  // --- STATES ---
  const [activeAgentIndex, setActiveAgentIndex] = useState<number>(0);
  const [isAgentLooping, setIsAgentLooping] = useState<boolean>(true);
  
  const [activeSprintPhase, setActiveSprintPhase] = useState<number>(0); // 0: L'Avant, 1: Le Pendant, 2: L'Après
  const [isSprintLooping, setIsSprintLooping] = useState<boolean>(true);
  
  // Progress states for fine-grained progress bars (cinematic look)
  const [agentProgress, setAgentProgress] = useState<number>(0);
  const [sprintProgress, setSprintProgress] = useState<number>(0);

  // Persona Selection State
  const [selectedPersona, setSelectedPersona] = useState<"emilie" | "thomas">("emilie");

  // Interactive Mental Load Calculator States
  const [familyType, setFamilyType] = useState<"couple_kids" | "garde_alternee" | "couple_no_kids" | "coloc">("couple_kids");
  const [hoursSpentLogistics, setHoursSpentLogistics] = useState<number>(8); // hours per week
  const [disputesLevel, setDisputesLevel] = useState<number>(3); // 1 to 5 scale
  
  // Tabs for the Objection cards
  const [activeObjection, setActiveObjection] = useState<number>(0);

  // Mobile navigation drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // --- REFS & TIMER CONSTANTS ---
  const agentTimerRef = useRef<number | null>(null);
  const sprintTimerRef = useRef<number | null>(null);

  // --- AGENTS DEFINITIONS ---
  const agents: Agent[] = [
    {
      id: "inspirateur",
      name: "L'Inspirateur",
      title: "IA Gestion des Stocks & Cuisine Prédictive",
      role: "Analyse passive des habitudes alimentaires et anticipation des besoins pour pré-remplir les paniers drive.",
      color: "from-sky-400 to-blue-500",
      icon: <ShoppingCart className="h-5 w-5 text-sky-400" />,
      accentClass: "text-sky-400",
      avatarBg: "bg-sky-950/50 border-sky-500/30 text-sky-400",
      borderColor: "border-sky-500/30",
      dialogue: "Analyse de la vitesse de consommation de café et couches : Alerte stock bas. 7 articles pré-remplis sur votre drive.",
      detail: "Se connecte de manière chiffrée à votre historique d'achats pour anticiper le moment exact où le café ou le lait infantile va s'épuiser.",
      impact: "-95% de pannes d'ingrédients majeurs"
    },
    {
      id: "synchroniseur",
      name: "Le Synchroniseur",
      title: "IA Ingestion Passive & Agendas",
      role: "Extraction automatique des rendez-vous et des tâches domestiques à partir de vos courriels ou de vos SMS.",
      color: "from-emerald-400 to-teal-500",
      icon: <Calendar className="h-5 w-5 text-emerald-400" />,
      accentClass: "text-emerald-400",
      avatarBg: "bg-emerald-950/50 border-emerald-500/30 text-emerald-400",
      borderColor: "border-emerald-500/30",
      dialogue: "Courriel de l'école analysé : Sortie nature de Lucas ce jeudi. Événement créé, pique-nique ajouté au panier de courses.",
      detail: "Identifie instantanément les directives logistiques (ex. 'Payer la cantine avant vendredi', 'Pique-nique à prévoir') sans saisie manuelle.",
      impact: "Zéro oubli administratif"
    },
    {
      id: "arbitre",
      name: "L'Arbitre",
      title: "IA d'Opération Équitable de la Maison",
      role: "Arbitrage neutre des tâches basé sur vos calendriers et scores d'énergie personnels, éliminant les négociations.",
      color: "from-violet-400 to-indigo-500",
      icon: <Scale className="h-5 w-5 text-violet-400" />,
      accentClass: "text-violet-400",
      avatarBg: "bg-violet-950/50 border-violet-500/30 text-violet-400",
      borderColor: "border-violet-500/30",
      dialogue: "Émilie a 14h de réunions professionnelles cette semaine. Rééquilibrage de 40% : Thomas prend le relais sur les repas.",
      detail: "Régule la balance domestique de manière dynamique et bienveillante en croisant vos agendas de travail et votre niveau de fatigue déclaré.",
      impact: "Disparition totale des disputes de corvées"
    },
    {
      id: "grandmage",
      name: "Le Grand Mage",
      title: "IA Quêtes & Gamification Familiale",
      role: "Traduction des corvées ennuyeuses en quêtes ludiques de jeu de rôle pour engager durablement les enfants.",
      color: "from-amber-400 to-rose-500",
      icon: <Gamepad2 className="h-5 w-5 text-amber-400" />,
      accentClass: "text-amber-400",
      avatarBg: "bg-amber-950/50 border-amber-500/30 text-amber-400",
      borderColor: "border-amber-500/30",
      dialogue: "Quête validée pour Lucas : 'Le Donjon de la Chambre Propre'. Récompense accordée : +15 min de temps de jeu via routeur.",
      detail: "Attribue des quêtes quotidiennes à vos enfants et automatise les récompenses validées (temps d'écran régulé, argent de poche, sorties).",
      impact: "+80% d'autonomie chez les enfants"
    }
  ];

  // --- LOOPS EFFECTS (AUTO PLAY) ---
  
  // Agent Loop
  useEffect(() => {
    if (!isAgentLooping) return;

    const interval = 100; // Track progress every 100ms
    const stepDuration = 5000; // 5 seconds per Agent
    const increment = (interval / stepDuration) * 100;

    const timer = setInterval(() => {
      setAgentProgress((prev) => {
        if (prev >= 100) {
          setActiveAgentIndex((current) => (current + 1) % agents.length);
          return 0;
        }
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isAgentLooping, agents.length]);

  // Sprint Phase Loop
  useEffect(() => {
    if (!isSprintLooping) return;

    const interval = 100;
    const stepDuration = 10000; // 10 seconds per Sprint phase
    const increment = (interval / stepDuration) * 100;

    const timer = setInterval(() => {
      setSprintProgress((prev) => {
        if (prev >= 100) {
          setActiveSprintPhase((current) => (current + 1) % 3);
          return 0;
        }
        return prev + increment;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isSprintLooping]);

  // Handle Manual Selection of Agents
  const selectAgentManual = (index: number) => {
    setIsAgentLooping(false);
    setAgentProgress(100);
    setActiveAgentIndex(index);
  };

  // Handle Manual Selection of Sprint Phases
  const selectPhaseManual = (index: number) => {
    setIsSprintLooping(false);
    setSprintProgress(100);
    setActiveSprintPhase(index);
  };

  // --- CALCULATOR SAVINGS DATA ---
  const calculateSavings = () => {
    let baseTimeSaved = 4; // base 4 hours
    let serenityFactor = 60; // base 60%
    
    if (familyType === "couple_kids") {
      baseTimeSaved = hoursSpentLogistics * 0.7 + disputesLevel * 1.2;
      serenityFactor = 55 + disputesLevel * 8;
    } else if (familyType === "garde_alternee") {
      baseTimeSaved = hoursSpentLogistics * 0.75 + disputesLevel * 1.5;
      serenityFactor = 65 + disputesLevel * 6;
    } else if (familyType === "couple_no_kids") {
      baseTimeSaved = hoursSpentLogistics * 0.6 + disputesLevel * 0.8;
      serenityFactor = 50 + disputesLevel * 7;
    } else {
      baseTimeSaved = hoursSpentLogistics * 0.5 + disputesLevel * 0.9;
      serenityFactor = 60 + disputesLevel * 6;
    }

    // Caps
    const timeSaved = Math.min(Math.round(baseTimeSaved * 10) / 10, 18);
    const serenity = Math.min(Math.round(serenityFactor), 98);
    const disputesAvoided = Math.round(disputesLevel * 3.5);

    return { timeSaved, serenity, disputesAvoided };
  };

  const currentSavings = calculateSavings();

  return (
    <div id="home-manager-app" className="min-h-screen bg-[#090b11] text-slate-100 font-sans selection:bg-sky-500 selection:text-white overflow-x-hidden relative">
      
      {/* BACKGROUND GRAPHICS & AMBIENT GLOWS */}
      <div className="absolute top-0 left-0 right-0 h-[800px] bg-gradient-to-b from-sky-950/15 via-[#090b11]/5 to-transparent pointer-events-none" />
      <div className="absolute top-[200px] left-[10%] w-[300px] h-[300px] bg-sky-500/5 blur-[120px] rounded-full pointer-events-none animate-pulse-ring" />
      <div className="absolute top-[500px] right-[10%] w-[400px] h-[400px] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[1000px] left-[5%] w-[450px] h-[450px] bg-indigo-500/5 blur-[180px] rounded-full pointer-events-none animate-pulse-ring" />

      {/* HEADER NAVIGATION */}
      <header id="main-header" className="sticky top-0 z-50 backdrop-blur-xl bg-[#090b11]/80 border-b border-slate-900/80 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex justify-between items-center">
          
          {/* Logo Brand SVG recreating the premium F&M brand layout */}
          <a href="#hero-section" id="brand-logo" className="flex items-center space-x-3 group">
            <div className="relative w-10 h-10 flex items-center justify-center bg-slate-950 rounded-xl border border-slate-800 shadow-inner group-hover:border-sky-500/40 transition-colors">
              <svg className="w-8 h-8" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="logo-blue-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                  <linearGradient id="logo-light-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#6366F1" />
                  </linearGradient>
                </defs>
                {/* Roof path and letter F */}
                <path d="M25 65 V35 H50 M25 50 H45" stroke="url(#logo-blue-grad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                {/* Letter M */}
                <path d="M52 65 V38 L65 52 L78 38 V65" stroke="url(#logo-light-grad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                {/* Minimalist Roof Line joining them */}
                <path d="M20 38 L50 20 L80 38" stroke="url(#logo-blue-grad)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                {/* 4 Windows square inside the roof */}
                <g stroke="url(#logo-light-grad)" strokeWidth="3" opacity="0.8">
                  <rect x="46" y="27" width="4" height="4" rx="0.5" />
                  <rect x="52" y="27" width="4" height="4" rx="0.5" />
                  <rect x="46" y="33" width="4" height="4" rx="0.5" />
                  <rect x="52" y="33" width="4" height="4" rx="0.5" />
                </g>
              </svg>
              <div className="absolute inset-0 bg-sky-500/10 rounded-xl filter blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg tracking-wider text-slate-100 group-hover:text-white transition-colors">
                HOME <span className="text-sky-400 font-medium">MANAGER</span>
              </span>
              <span className="text-[9px] font-mono tracking-widest text-[#0EA5E9] uppercase">
                GÉREZ. OPTIMISEZ. VIVEZ MIEUX.
              </span>
            </div>
          </a>

          {/* Desktop Nav */}
          <nav id="desktop-nav" className="hidden md:flex items-center space-x-10 text-sm font-medium">
            <a href="#concept-agents" className="text-slate-400 hover:text-slate-100 hover:shadow-glow transition-all duration-200">
              Nos 4 Agents IA
            </a>
            <a href="#sprint-chronology" className="text-slate-400 hover:text-slate-100 hover:shadow-glow transition-all duration-200">
              Scénario Démo
            </a>
            <a href="#mental-load-simulator" className="text-slate-400 hover:text-slate-100 hover:shadow-glow transition-all duration-200">
              Simulateur Charge Mentale
            </a>
            <a href="#arguments-anatomy" className="text-slate-400 hover:text-slate-100 hover:shadow-glow transition-all duration-200">
              Privacy &amp; Humain
            </a>
          </nav>

          {/* Right Header Controls / State Indicator */}
          <div className="hidden lg:flex items-center space-x-5">
            <div className="flex items-center space-x-2.5 px-3 py-1.5 bg-slate-900/60 border border-slate-800/80 rounded-full text-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-slate-300 font-mono text-[11px] font-medium leading-none">
                4/4 Agents Actifs
              </span>
            </div>
            <a 
              href="#mental-load-simulator" 
              id="cta-nav-button"
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold px-4 py-2 rounded-xl text-xs tracking-wide transition-all shadow-[0_0_20px_rgba(14,165,233,0.25)] hover:shadow-[0_0_25px_rgba(14,165,233,0.45)]"
            >
              Évaluer ma Charge Mentale
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            id="mobile-menu-btn"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden flex p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-900/50 rounded-lg transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </header>

      {/* MOBILE NAVIGATION SIDE DRAWER */}
      {isMobileMenuOpen && (
        <div id="mobile-nav-panel" className="fixed inset-0 z-40 bg-[#090b11]/95 backdrop-blur-2xl flex flex-col pt-24 px-6 space-y-6 md:hidden">
          <a 
            href="#concept-agents" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-lg font-medium text-slate-300 hover:text-white border-b border-slate-900 pb-3"
          >
            Les 4 Agents Copilotes
          </a>
          <a 
            href="#sprint-chronology" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-lg font-medium text-slate-300 hover:text-white border-b border-slate-900 pb-3"
          >
            Scénario de Présentation (Sprint)
          </a>
          <a 
            href="#mental-load-simulator" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-lg font-medium text-slate-300 hover:text-white border-b border-slate-900 pb-3"
          >
            Simulateur de Charge Mentale
          </a>
          <a 
            href="#arguments-anatomy" 
            onClick={() => setIsMobileMenuOpen(false)}
            className="text-lg font-medium text-slate-300 hover:text-white border-b border-slate-900 pb-3"
          >
            Confidentialité &amp; Spontanéité
          </a>
          
          <div className="pt-6 flex flex-col space-y-4">
            <div className="flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-sm font-mono text-slate-400">Hub local connecté • Privacy Guard Actif</span>
            </div>
            <a 
              href="#mental-load-simulator" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="bg-sky-500 text-slate-950 font-bold py-3.5 rounded-xl text-center text-sm shadow-lg shadow-sky-500/20"
            >
              Calculer ma Charge Mentale
            </a>
          </div>
        </div>
      )}

      {/* HERO SECTION - PRESENTATION OF CONCEPT & ACTIVE CORE */}
      <section id="hero-section" className="relative pt-10 pb-20 md:pt-16 md:pb-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* UPPER ANNOUNCEMENT TAG */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-slate-950 rounded-full border border-slate-800 shadow-inner">
            <span className="flex h-1.5 w-1.5 rounded-full bg-sky-400"></span>
            <span className="text-[11px] font-mono tracking-wider text-slate-400 uppercase font-medium">
              Intelligence Artificielle Décentralisée (Edge AI)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero text side */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
              L’infrastructure numérique <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-sky-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                invisible du foyer
              </span>
            </h1>
            
            <p className="text-slate-400 text-base sm:text-lg lg:text-xl font-light leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Home Manager éradique la charge mentale logistique et synchronise votre famille en arrière-plan. Notre groupe de 4 agents autonomes gère la maison et anticipe les besoins de chacun — sans aucun flicage ni fardeau mental.
            </p>

            {/* Live Core Features Pill Box */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-md mx-auto lg:mx-0 pt-2 text-left">
              <div className="flex items-center space-x-2 px-3.5 py-2.5 bg-slate-950/70 border border-slate-900 rounded-xl">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-300">Zéro Saisie Manuelle</span>
              </div>
              <div className="flex items-center space-x-2 px-3.5 py-2.5 bg-slate-950/70 border border-slate-900 rounded-xl">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-300">Privacy by Design</span>
              </div>
              <div className="flex items-center space-x-2 px-3.5 py-2.5 bg-slate-950/70 border border-slate-900 rounded-xl col-span-2 sm:col-span-1">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-300">Répartition Neutre</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <a 
                href="#sprint-chronology" 
                className="w-full sm:w-auto bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-bold px-8 py-4 rounded-xl shadow-[0_4px_20px_rgba(14,165,233,0.3)] hover:shadow-[0_4px_25px_rgba(14,165,233,0.5)] transition-all text-center flex items-center justify-center space-x-2 group shrink-0"
              >
                <span>Lancer la Démo Interactivité</span>
                <ArrowRight className="h-4 w-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
              </a>
              <a 
                href="#concept-agents" 
                className="w-full sm:w-auto bg-slate-950/50 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white font-semibold px-8 py-4 rounded-xl transition-all text-center shrink-0"
              >
                Explorer nos 4 Experts
              </a>
            </div>

            {/* Quick trust metric or tag */}
            <div className="flex items-center justify-center lg:justify-start space-x-4 pt-4 text-xs text-slate-500">
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Sparkles key={star} className="h-3 w-3 text-sky-400 fill-sky-400" />
                ))}
              </div>
              <span>Le projet le plus innovant récompensé par les familles en Design Sprint</span>
            </div>
          </div>

          {/* RIGHT SIDE: HERO LOOPER - REALTIME AGENTS ORCHESTRATION DOCK */}
          <div className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-sky-500/10 to-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />
            
            {/* The Orchestrator Panel Wrapper */}
            <div className="relative bg-slate-950/80 border border-slate-800/80 rounded-2xl p-6 shadow-2xl overflow-hidden">
              
              {/* Header inside Panel */}
              <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-900">
                <div className="flex items-center space-x-2">
                  <Activity className="h-4 w-4 text-sky-400 animate-pulse" />
                  <span className="font-mono text-xs tracking-wider text-slate-400 uppercase font-bold">
                    Supervision Hub • Flux IA Sync
                  </span>
                </div>
                <button 
                  onClick={() => setIsAgentLooping(!isAgentLooping)} 
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-mono border transition-all ${
                    isAgentLooping 
                      ? "bg-sky-500/10 text-sky-400 border-sky-500/20" 
                      : "bg-slate-900 text-slate-500 border-slate-800/80"
                  }`}
                >
                  {isAgentLooping ? <Pause className="h-2 w-2 fill-sky-400" /> : <Play className="h-2.5 w-2.5 fill-slate-500" />}
                  <span>{isAgentLooping ? "Boucle Live Actived" : "Boucle Suspendue"}</span>
                </button>
              </div>

              {/* Central Core Connection Lines View */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                
                {agents.map((agent, i) => {
                  const isActive = activeAgentIndex === i;
                  return (
                    <button
                      key={agent.id}
                      onClick={() => selectAgentManual(i)}
                      className={`relative flex flex-col justify-between p-4 rounded-xl text-left border transition-all duration-300 group ${
                        isActive 
                          ? "bg-slate-900 border-slate-700 shadow-[0_0_20px_rgba(56,189,248,0.06)]"
                          : "bg-slate-950/40 border-slate-900 hover:border-slate-800 hover:bg-slate-950"
                      }`}
                    >
                      <div className="flex justify-between items-start w-full">
                        <div className={`p-1.5 rounded-lg border ${agent.avatarBg} transition-colors duration-300`}>
                          {agent.icon}
                        </div>
                        {isActive && (
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-400"></span>
                          </span>
                        )}
                      </div>

                      <div className="mt-4">
                        <h3 className={`font-display font-bold text-xs uppercase tracking-wider ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`}>
                          {agent.name}
                        </h3>
                        <p className="text-[10px] font-mono text-slate-500 truncate mt-0.5" title={agent.title}>
                          {agent.title}
                        </p>
                      </div>

                      {/* Moving progress layer if active */}
                      {isActive && isAgentLooping && (
                        <div className="absolute bottom-0 left-0 h-[2px] bg-sky-400 rounded-b-xl" style={{ width: `${agentProgress}%` }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Real-Time Active System Bus Terminal */}
              <div className="bg-[#05060a] border border-slate-900/80 rounded-xl p-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1.5 pointer-events-none opacity-40">
                  <Fingerprint className="h-8 w-8 text-sky-400/20" />
                </div>
                
                <div className="flex items-center space-x-2 text-[10px] font-mono text-[#0EA5E9] font-bold">
                  <span>COPILOTE ACTIF:</span>
                  <span className="px-1.5 py-0.5 bg-sky-500/10 text-sky-400 rounded">
                    {agents[activeAgentIndex].name.toUpperCase()}
                  </span>
                </div>

                <div className="mt-3 relative min-h-[52px]">
                  <p className="text-xs font-mono text-slate-300 leading-relaxed font-light">
                    &ldquo;{agents[activeAgentIndex].dialogue}&rdquo;
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-950 flex justify-between items-center text-[10px] text-slate-500">
                  <span className="font-mono text-slate-500">
                    Sérénité d'équipe: <span className="text-emerald-400 font-bold">95%</span>
                  </span>
                  <div className="flex items-center space-x-1 bg-slate-900 px-2 py-0.5 rounded-full">
                    <Zap className="h-3 w-3 text-amber-400" />
                    <span className="font-mono text-slate-400 text-[9px]">Impact: {agents[activeAgentIndex].impact}</span>
                  </div>
                </div>
              </div>

              {/* Interactive prompt trigger */}
              <p className="text-[10px] text-center text-slate-500 font-mono mt-3">
                👉 Cliquez sur un agent pour l'isoler et découvrir ses capacités.
              </p>

            </div>
          </div>
        </div>
      </section>

      {/* CONCEPT DESCRIPTION & THE FOUR AGENTS (DETAILED BENTO GRID) */}
      <section id="concept-agents" className="bg-[#0c0f17] border-y border-slate-900/60 py-24 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent via-sky-500/20 to-transparent" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header block */}
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-xs font-mono tracking-widest text-sky-400 uppercase font-semibold">
              Des Agents Spécialisés à Votre Service
            </h2>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Gérer la maison comme une entreprise performante
            </p>
            <p className="text-slate-400 font-light max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
              Nous avons optimisé la productivité au travail avec des outils extraordinaires. Home Manager apporte enfin cette révolution d'efficacité à votre vie privée.
            </p>
          </div>

          {/* Grid of 4 agents with precise specifications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {agents.map((agent, i) => (
              <div 
                key={agent.id} 
                className="bg-slate-950/60 border border-slate-900 rounded-2xl p-6 hover:border-slate-800 transition-all duration-300 relative group flex flex-col justify-between"
              >
                <div>
                  {/* Top line */}
                  <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center space-x-3.5">
                      <div className={`p-2.5 rounded-xl border ${agent.avatarBg} shadow-inner`}>
                        {agent.icon}
                      </div>
                      <div>
                        <h4 className="font-display font-medium text-lg text-slate-200">
                          {agent.name}
                        </h4>
                        <span className="text-[10px] font-mono text-[#0EA5E9] tracking-wider uppercase">
                          {agent.id === "inspirateur" ? "Food Master" : agent.id === "synchroniseur" ? "Logistics Lead" : agent.id === "arbitre" ? "Justice Algorithm" : "Kids Motivator"}
                        </span>
                      </div>
                    </div>
                    
                    <span className="text-xs font-semibold px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-full text-slate-400">
                      Edge AI active
                    </span>
                  </div>

                  <p className="font-display text-xl font-bold text-slate-100 tracking-tight leading-snug mb-3">
                    {agent.title}
                  </p>
                  
                  <p className="text-slate-400 text-sm font-light leading-relaxed mb-6">
                    {agent.role}
                  </p>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-950">
                  <div className="flex items-start space-x-2.5">
                    <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                    <p className="text-xs text-slate-400 font-mono italic leading-relaxed">
                      {agent.detail}
                    </p>
                  </div>
                  
                  <div className="flex justify-between items-center bg-[#07090e] px-4 py-2.5 border border-slate-900 rounded-xl">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">
                      Impact clé :
                    </span>
                    <span className="text-xs font-bold text-sky-400 font-mono">
                      {agent.impact}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* SPRINT DESIGN DEMONSTRATION TIMELINE (AUTOMATIC PITCH LOOPER) */}
      <section id="sprint-chronology" className="py-24 relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <h2 className="text-xs font-mono tracking-widest text-[#0EA5E9] uppercase font-semibold">
            Pitch Sprint 1-Minute Chrono
          </h2>
          <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Une Expérience Quotidienne Fluide &amp; Intuitive
          </p>
          <p className="text-slate-400 font-light text-sm sm:text-base">
            Découvrez comment Home Manager s'active au long de la journée de votre foyer. Les étapes s'enchaînent automatiquement en boucle pour simuler le système réel.
          </p>
        </div>

        {/* Phase Selectors Bar */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex flex-wrap md:flex-nowrap bg-slate-950 p-1.5 border border-slate-900 rounded-2xl w-full max-w-3xl">
            {[
              { label: "1. L'AVANT — Anticipation Zen", id: 0, color: "border-sky-500/20" },
              { label: "2. LE PENDANT — Plan B en 1 Clic", id: 1, color: "border-emerald-500/20" },
              { label: "3. L'APRÈS — Reconnexion Totale", id: 2, color: "border-violet-500/20" }
            ].map((phase, i) => {
              const works = activeSprintPhase === i;
              return (
                <button
                  key={phase.id}
                  onClick={() => selectPhaseManual(i)}
                  className={`w-full md:w-1/3 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold tracking-wide transition-all text-center relative ${
                    works 
                      ? "bg-slate-900 text-white shadow-md border border-slate-800" 
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  <div className="z-10 relative flex justify-center items-center space-x-2">
                    <span>{phase.label}</span>
                    {works && <span className="h-1.5 w-1.5 bg-sky-400 rounded-full animate-pulse" />}
                  </div>

                  {works && isSprintLooping && (
                    <div className="absolute bottom-0 left-0 h-[2px] bg-sky-400 rounded-b-xl" style={{ width: `${sprintProgress}%` }} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Play / Pause Sprint Controller */}
        <div className="flex justify-center mb-10 -mt-6">
          <button 
            onClick={() => {
              setIsSprintLooping(!isSprintLooping);
              if (!isSprintLooping) {
                // reset progress smoothly
                setSprintProgress(0);
              }
            }}
            className="flex items-center space-x-2 bg-slate-950 border border-slate-900 hover:border-slate-800 px-4 py-1.5 rounded-full text-xs font-mono text-slate-400 hover:text-slate-200 transition-colors"
          >
            {isSprintLooping ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-slate-300" />}
            <span>{isSprintLooping ? "Pause du Scénario Auto" : "Lancer le Scénario Auto"}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping"></span>
          </button>
        </div>

        {/* Phase Sliding Visualization */}
        <div className="bg-[#0c0f17] border border-slate-900/80 rounded-3xl p-6 md:p-12 shadow-2xl relative overflow-hidden transition-all duration-300 min-h-[480px]">
          
          {/* Phase 1 Details */}
          {activeSprintPhase === 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center space-x-2 px-3 py-1 bg-sky-500/10 rounded-full border border-sky-500/20">
                  <Clock className="h-3.5 w-3.5 text-sky-400" />
                  <span className="text-[10px] font-mono tracking-wider text-sky-400 font-bold uppercase">
                    Mardi Matin • Anticipation Invisible
                  </span>
                </div>
                
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  L'AVANT — Éviter la planification usante
                </h3>
                
                <p className="text-slate-400 text-sm sm:text-base font-light leading-relaxed">
                  Au réveil, l'esprit est libéré. L'IA a analysé les stocks de la maison à l'aide de l'historique et de l'agenda. Elle sait que vous manquez de couches de taille 3, de dosettes de café et de lait de soja pour la semaine.
                </p>

                <div className="space-y-3 bg-slate-950 p-4 border border-slate-900 rounded-xl font-mono text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Statut :</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> Sécurisé &amp; Pré-structuré
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Temps de saisie évité :</span>
                    <span className="text-sky-400 font-bold">23 min sauvées (0 clic requis)</span>
                  </div>
                  <p className="border-t border-slate-900 pt-2 text-[11px] text-slate-500 italic">
                    🚀 &ldquo;L'Inspirateur&rdquo; remplit le panier Leclerc Drive en tâche de fond. Vous n'avez qu'à glisser votre doigt pour valider au moment idéal.
                  </p>
                </div>
              </div>

              {/* Phase 1 Visual Simulator Phone Screen */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-full max-w-sm bg-slate-950 border border-slate-800 rounded-[3rem] p-4 shadow-xl relative overflow-hidden">
                  
                  {/* Speaker and notch top */}
                  <div className="flex justify-center mb-6">
                    <div className="w-24 h-4 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800/50">
                      <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse-ring mr-2" />
                      <span className="text-[8px] font-mono text-slate-500">Home Controller</span>
                    </div>
                  </div>

                  {/* Inside Display Content */}
                  <div className="space-y-4">
                    
                    {/* Header metrics */}
                    <div className="bg-[#0a0c12] border border-slate-900 p-4 rounded-2xl flex justify-between items-center">
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">SCORE SÉRÉNITÉ</span>
                        <span className="text-xl font-display font-bold text-emerald-400">95%</span>
                      </div>
                      <div className="bg-sky-500/10 px-3 py-1 bg-radial-glow border border-sky-500/20 rounded-lg text-right">
                        <span className="text-[8px] block text-sky-400 font-mono">PANIER DRIVE</span>
                        <span className="text-xs font-bold font-mono text-sky-300">7 articles prévus</span>
                      </div>
                    </div>

                    {/* Shopping Basket Simulated Itemized view */}
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Détail du Panier Auto :</span>
                      
                      <div className="p-2 bg-slate-900/60 border border-slate-900 rounded-xl flex justify-between items-center text-xs">
                        <div className="flex items-center space-x-2">
                          <Coffee className="h-4 w-4 text-amber-400 shrink-0" />
                          <span className="text-slate-200">Dosettes Café Bio (x40)</span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-900">Épuisé</span>
                      </div>

                      <div className="p-2 bg-slate-900/60 border border-slate-900 rounded-xl flex justify-between items-center text-xs">
                        <div className="flex items-center space-x-2">
                          <Baby className="h-4 w-4 text-sky-400 shrink-0" />
                          <span className="text-slate-200">Couches Taille 3 Éco</span>
                        </div>
                        <span className="font-mono text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-900">Prédit</span>
                      </div>

                      <div className="p-2 bg-slate-900/60 border border-slate-900 rounded-xl flex justify-between items-center text-xs">
                        <div className="flex items-center space-x-2">
                          <Utensils className="h-4 w-4 text-[#0EA5E9] shrink-0" />
                          <span className="text-slate-200">Lait de soja bio (x6)</span>
                        </div>
                        <span className="font-mono text-[10px] text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 font-bold">Foyer Bas</span>
                      </div>
                    </div>

                    {/* Simulated Swipe Button confirmation */}
                    <div className="mt-4 p-3 bg-slate-900/40 border border-slate-900 rounded-2xl relative overflow-hidden">
                      <div className="absolute inset-y-0 left-0 bg-sky-500/10 w-2/3 transition-all duration-300" />
                      <div className="flex justify-between items-center text-xs relative z-10">
                        <div className="flex items-center space-x-2">
                          <div className="h-7 w-7 rounded-lg bg-sky-500 flex items-center justify-center text-slate-950 animate-bounce">
                            <ChevronRight className="h-4 w-4 stroke-[3]" />
                          </div>
                          <span className="text-[11px] font-semibold text-sky-400 animate-pulse">Validation automatique en cours...</span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500">Glisser</span>
                      </div>
                    </div>

                    {/* Secure notification from Synchronizer */}
                    <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl flex items-start space-x-2 text-[11px]">
                      <span className="bg-emerald-500/20 text-emerald-400 p-1 rounded font-bold font-mono">IA</span>
                      <p className="text-slate-400 leading-normal">
                        <strong>Synchroniseur :</strong> Agenda de Théo décrypté. Salade tomate mozzarella ajoutée aux repas pour mardi soir.
                      </p>
                    </div>

                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Phase 2 Details */}
          {activeSprintPhase === 1 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                  <span className="text-[10px] font-mono tracking-wider text-amber-400 font-bold uppercase">
                    Mardi 17h00 • Gestion de Crise
                  </span>
                </div>
                
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  LE PENDANT — Déploiement du Plan B
                </h3>
                
                <p className="text-slate-400 text-sm sm:text-base font-light leading-relaxed">
                  L'imprévu arrive : Émilie reçoit une alerte de réunion de crise majeure au travail. Au lieu de céder à la panique domestique (SMS furieux, oublis), elle clique sur un seul bouton pour basculer la maison en plan B.
                </p>

                <div className="space-y-3 bg-slate-950 p-4 border border-slate-900 rounded-xl font-mono text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Ajustement Système :</span>
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      Mode Plan B Sécurisé <Wifi className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Résolution du dîner :</span>
                    <span className="text-emerald-400 font-medium">Recette Expresse (10 min)</span>
                  </div>
                  <p className="border-t border-slate-900 pt-2 text-[11px] text-slate-500 italic">
                    ⚡ Thomas (conjoint) reçoit automatiquement ses assignations. L'enfant débloque sa &ldquo;Quête de Cuisine&rdquo; pour participer de façon positive.
                  </p>
                </div>
              </div>

              {/* Phase 2 Visual Simulator Phone Screen */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-full max-w-sm bg-slate-950 border border-amber-500/30 rounded-[3rem] p-4 shadow-xl relative overflow-hidden">
                  
                  {/* Speaker and notch top */}
                  <div className="flex justify-center mb-6">
                    <div className="w-24 h-4 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800/50">
                      <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse mr-2" />
                      <span className="text-[8px] font-mono text-slate-500">Alerte Pro Log</span>
                    </div>
                  </div>

                  {/* Inside Display Content */}
                  <div className="space-y-4">
                    
                    {/* Urgency Header */}
                    <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl flex items-center space-x-3">
                      <AlertCircle className="h-5 w-5 text-amber-400 shrink-0" />
                      <div>
                        <span className="text-[8px] text-amber-400 font-mono block font-bold">ALERTE CONFLIT AGENDA</span>
                        <span className="text-xs text-slate-300">Émilie : Réunion de crise (17h30 - 19h00)</span>
                      </div>
                    </div>

                    {/* Activated Plan B Card Options */}
                    <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl relative">
                      <div className="absolute top-3 right-3 px-2 py-0.5 bg-amber-500 text-slate-950 text-[9px] font-bold rounded-full font-mono">
                        PLAN B ACTIF
                      </div>
                      
                      <span className="text-[10px] text-slate-500 font-mono block">AJUSTEMENTS AUTOMATISÉS</span>
                      
                      {/* Sub tasks list */}
                      <div className="mt-3 space-y-2.5">
                        
                        <div className="flex items-center space-x-3.5 text-xs">
                          <div className="p-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded">
                            <Check className="h-3 w-3" />
                          </div>
                          <div>
                            <span className="text-slate-300 font-medium block">Notification Conjoint</span>
                            <span className="text-[9px] text-slate-500">Thomas prévenu &amp; assigné au dîner</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3.5 text-xs">
                          <div className="p-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                            <Check className="h-3 w-3" />
                          </div>
                          <div>
                            <span className="text-slate-300 font-medium block">Simplification Recette</span>
                            <span className="text-[9px] text-slate-500">Pâtes fraîches pesto (10m) au lieu de ragoût</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3.5 text-xs">
                          <div className="p-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                            <Check className="h-3 w-3" />
                          </div>
                          <div>
                            <span className="text-slate-300 font-medium block">Quête Écran Enfant</span>
                            <span className="text-[9px] text-slate-500">Envoyée à Lucas : Dressing de table (+10 XP)</span>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Quest Card sent preview */}
                    <div className="p-3 bg-gradient-to-r from-amber-950/40 to-rose-950/40 border border-amber-500/20 rounded-xl">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[9px] font-bold text-amber-400 font-mono flex items-center gap-1">
                          <Gamepad2 className="h-3.5 w-3.5" /> JEU DE RÔLE : GRAND MAGE
                        </span>
                        <span className="text-[8px] text-slate-500 font-mono">Mobile Lucas</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug">
                        &ldquo;Lucas, Théo a besoin de ton aide ! Prépare la table de fête pour obtenir la gemme de l'Agilité (+15 min de temps d'écran autorisé ce soir).&rdquo;
                      </p>
                    </div>

                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Phase 3 Details */}
          {activeSprintPhase === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center space-x-2 px-3 py-1 bg-violet-500/10 rounded-full border border-violet-500/20">
                  <Heart className="h-3.5 w-3.5 text-violet-400 animate-pulse" />
                  <span className="text-[10px] font-mono tracking-wider text-violet-400 font-bold uppercase">
                    Mardi Soirée • Reconnexion Sereine
                  </span>
                </div>
                
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  L'APRÈS — Le Sanctuaire Retrouvé
                </h3>
                
                <p className="text-slate-400 text-sm sm:text-base font-light leading-relaxed">
                  Le repas s'est déroulé dans la politesse et la complicité. Zéro dispute, zéro rappel logistique acrimonieux. Thomas et Émilie se retrouvent sur le canapé sans dossier logistique à trier.
                </p>

                <div className="space-y-3 bg-slate-950 p-4 border border-slate-900 rounded-xl font-mono text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Charge Domestique Totale :</span>
                    <span className="text-violet-400 font-bold">52% Thomas / 48% Émilie</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Sensation du Foyer :</span>
                    <span className="text-emerald-400 font-bold">Harmonieux, calme (Zéro friction)</span>
                  </div>
                  <p className="border-t border-slate-900 pt-2 text-[11px] text-slate-500 italic">
                    ✨ Le Hub a repéré que votre vendredi est libre. Il a contacté votre baby-sitter habituelle et pré-réservé le restaurant.
                  </p>
                </div>
              </div>

              {/* Phase 3 Visual Simulator Phone Screen */}
              <div className="lg:col-span-6 flex justify-center">
                <div className="w-full max-w-sm bg-slate-950 border border-violet-500/30 rounded-[3rem] p-4 shadow-xl relative overflow-hidden">
                  
                  {/* Speaker and notch top */}
                  <div className="flex justify-center mb-6">
                    <div className="w-24 h-4 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800/50">
                      <div className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-pulse mr-2" />
                      <span className="text-[8px] font-mono text-slate-500">Soirée Détente</span>
                    </div>
                  </div>

                  {/* Inside Display Content */}
                  <div className="space-y-4">
                    
                    {/* Evening Harmony stats */}
                    <div className="bg-[#0a0c12] border border-slate-900 p-4 rounded-2xl text-center">
                      <span className="text-[9px] text-slate-500 font-mono uppercase tracking-widest block">RAPPORT DE SYNC MENSUELLE</span>
                      <span className="text-lg font-display font-semibold text-slate-200 mt-1 block">Foyer Zen d'Émilie &amp; Thomas</span>
                      
                      {/* Bar chart representing fair share */}
                      <div className="mt-4 flex h-6 rounded-full overflow-hidden border border-slate-900">
                        <div className="bg-gradient-to-r from-violet-500 to-indigo-500 w-[52%] flex items-center justify-center text-[9px] font-bold text-white font-mono">
                          Thomas 52%
                        </div>
                        <div className="bg-gradient-to-r from-sky-500 to-blue-500 w-[48%] flex items-center justify-center text-[9px] font-bold text-white font-mono">
                          Émilie 48%
                        </div>
                      </div>
                      <span className="text-[9px] text-emerald-400 font-mono mt-2 block">✓ Équilibrage Neutre Sans Reproche</span>
                    </div>

                    {/* Premium Proactive suggestion card */}
                    <div className="p-3.5 bg-gradient-to-br from-indigo-950/40 via-violet-950/30 to-slate-950 border border-violet-500/20 rounded-2xl shadow-lg relative">
                      <div className="absolute top-3 right-3 text-[#0EA5E9]">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      
                      <span className="text-[9px] text-violet-400 font-mono font-bold uppercase tracking-wide block">INTELLIGENCE PROACTIVE</span>
                      <p className="text-xs text-slate-200 mt-2 font-medium">Recommandation Couple : Vendredi Soir</p>
                      
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        &ldquo;Votre agenda professionnel indique un vendredi calme. La baby-sitter Marie est disponible de 19h à 23h. Voulez-vous confirmer la garde et réserver une table au restaurant 'Le Cocon' ?&rdquo;
                      </p>

                      <div className="mt-3 flex space-x-2">
                        <button className="flex-1 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-slate-950 font-bold py-1.5 rounded-lg text-[10px] shadow transition-all">
                          Réserver Restaurant &amp; Marie
                        </button>
                        <button className="bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 px-3 py-1.5 rounded-lg text-[10px] transition-all">
                          Plus tard
                        </button>
                      </div>
                    </div>

                    {/* Small success log bar */}
                    <div className="p-2.5 bg-slate-900/60 border border-slate-900 rounded-xl flex items-center space-x-2 text-[10px] font-mono text-slate-400 justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span>Total temps libéré de corvées: <strong>4.5 heures</strong> cette semaine.</span>
                    </div>

                  </div>
                </div>
              </div>

            </div>
          )}

        </div>

      </section>

      {/* INTERACTIVE MENTAL LOAD CALCULATOR SECTION (PRACTICAL EXPERIENCE) */}
      <section id="mental-load-simulator" className="bg-[#080a0f] border-y border-slate-900 py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Col: Explanations + Calculator Controls */}
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs font-mono tracking-widest text-[#0EA5E9] uppercase font-semibold">
                Simulateur Tactique Interactif
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Évaluez les heures et la sérénité que vous allez récupérer
              </h2>
              <p className="text-slate-400 text-sm sm:text-base font-light leading-relaxed">
                Modifiez vos paramètres familiaux actuels ci-dessous. Notre algorithme calcule en temps réel de quelle quantité de charge mentale vos experts IA vont vous délester.
              </p>

              {/* Controls Wrapper Card */}
              <div className="bg-slate-950/80 border border-slate-900 p-6 rounded-2xl space-y-6">
                
                {/* 1. Foyer Type Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">
                    1. Configuration Familiale :
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "couple_kids", label: "Couple + Enfants", icon: <Users className="h-3.5 w-3.5" /> },
                      { id: "garde_alternee", label: "Garde Alternée", icon: <Baby className="h-3.5 w-3.5" /> },
                      { id: "couple_no_kids", label: "Couple Seul", icon: <User className="h-3.5 w-3.5" /> },
                      { id: "coloc", label: "Colocation / Coloc", icon: <Home className="h-3.5 w-3.5" /> }
                    ].map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setFamilyType(type.id as any)}
                        className={`py-2 px-3 rounded-lg text-xs font-medium border flex items-center justify-center space-x-1.5 transition-all ${
                          familyType === type.id 
                            ? "bg-sky-500/10 text-sky-400 border-sky-500/30" 
                            : "bg-slate-900 text-slate-400 border-slate-800/60 hover:border-slate-800"
                        }`}
                      >
                        {type.icon}
                        <span>{type.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Slider Hours Spent in Logistics list-making */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono text-slate-400 uppercase tracking-wider">
                    <span>2. Heures de saisie/logistique par semaine :</span>
                    <span className="text-sky-400 font-bold">{hoursSpentLogistics} heures</span>
                  </div>
                  <input 
                    type="range" 
                    min="2" 
                    max="20" 
                    step="1"
                    value={hoursSpentLogistics} 
                    onChange={(e) => setHoursSpentLogistics(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-sky-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                    <span>Léger (2h)</span>
                    <span>Modéré (10h)</span>
                    <span>Extrême charge (20h)</span>
                  </div>
                </div>

                {/* 3. Slider disputes tension level */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-mono text-slate-400 uppercase tracking-wider">
                    <span>3. Niveau d'irritation / charge mentale lié aux corvées :</span>
                    <span className="text-amber-400 font-bold">{disputesLevel} / 5</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="5" 
                    step="1"
                    value={disputesLevel} 
                    onChange={(e) => setDisputesLevel(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 font-mono">
                    <span>Serein (1)</span>
                    <span>Discussions tendues (3)</span>
                    <span>Tensions quotidiennes (5)</span>
                  </div>
                </div>

              </div>
            </div>

            {/* Right Col: Instant Results Panel */}
            <div className="lg:col-span-5">
              <div className="relative bg-gradient-to-b from-slate-950 via-[#0a0d15] to-[#07090e] border border-slate-800/80 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-sky-500/10 blur-3xl rounded-full" />
                
                {/* Result Tag */}
                <span className="px-2.5 py-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] font-mono rounded-full font-bold uppercase tracking-wider">
                  Impact Économique estimé du Foyer
                </span>

                <div className="mt-8 space-y-6">
                  
                  {/* Metric 1 - Time Saved */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-900">
                    <div>
                      <span className="text-[11px] text-slate-400 font-mono uppercase tracking-wider block">Temps de logistique gagné :</span>
                      <span className="text-3xl font-display font-extrabold text-white">{currentSavings.timeSaved}h <span className="text-xs text-slate-400 font-normal">/ semaine</span></span>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                      <Clock className="h-6 w-6" />
                    </div>
                  </div>

                  {/* Metric 2 - Serenity Gain */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-900">
                    <div>
                      <span className="text-[11px] text-slate-400 font-mono uppercase tracking-wider block">Gain de sérénité familiale :</span>
                      <span className="text-3xl font-display font-extrabold text-emerald-400">+{currentSavings.serenity}% <span className="text-xs text-slate-500 font-normal">de paix</span></span>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Heart className="h-6 w-6" />
                    </div>
                  </div>

                  {/* Metric 3 - Friction disputes reduction */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-slate-400 font-mono uppercase tracking-wider block">Frictions évitées (estimé) :</span>
                      <span className="text-2xl font-display font-bold text-amber-400">-{currentSavings.disputesAvoided} <span className="text-xs text-slate-400 font-normal">micro-disputes / mois</span></span>
                    </div>
                    <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                      <Users className="h-6 w-6" />
                    </div>
                  </div>

                </div>

                {/* Integration Strategy Text Recommendation */}
                <div className="mt-8 p-4 bg-slate-950 border border-slate-900 rounded-2xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-sky-400" />
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase block mb-1">
                    Synergie IA recommandée :
                  </span>
                  <p className="text-xs text-slate-400 italic leading-relaxed">
                    {familyType === "couple_kids" && "Les agents 'L'Inspirateur' et 'Le Synchroniseur' automatiseront 80% des tâches répétitives de vos enfants et des listes d'épicerie."}
                    {familyType === "garde_alternee" && "L'Arbitre créera un pont d'information neutre et chiffré pour le bien-être de vos enfants sans nécessiter d'échanges tendus."}
                    {familyType === "couple_no_kids" && "Le Synchroniseur synchronisera de manière transparente vos agendas de travail pour équilibrer la charge domestique sainement."}
                    {familyType === "coloc" && "L'Arbitre fournira un tableau impartial pour assigner équitablement les corvées de la colocation en fonction des périodes d'examens."}
                  </p>
                </div>

                {/* Call to action on the calculator */}
                <div className="mt-6">
                  <a
                    href="#concept-agents"
                    className="w-full bg-slate-900 border border-slate-800 text-slate-300 py-3.5 rounded-xl text-xs font-mono font-bold tracking-wider text-center block hover:text-white hover:border-slate-700 transition-colors"
                  >
                    RÉSERVER UN APPEL DE CADRAGE CLIENT DÉMO
                  </a>
                </div>

              </div>
            </div>

          </div>

        </div>
      </section>

      {/* DETAILED PERSONA CARD STUDY */}
      <section id="personas-showroom" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <h2 className="text-xs font-mono tracking-widest text-sky-400 uppercase font-semibold">
            Étude de Personas Réels
          </h2>
          <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Conçu pour s'adapter à Vos Réalités Familiales
          </p>
          <p className="text-slate-400 font-light text-sm sm:text-base">
            Parcourez nos deux profils types et découvrez comment Home Manager surmonte leurs difficultés au quotidien de manière autonome et personnalisée.
          </p>
        </div>

        {/* Persona Toggles */}
        <div className="flex justify-center space-x-4 mb-12">
          <button
            onClick={() => setSelectedPersona("emilie")}
            className={`px-6 py-3.5 rounded-2xl flex items-center space-x-3 border transition-all ${
              selectedPersona === "emilie"
                ? "bg-sky-500/10 text-sky-400 border-sky-500/30 shadow-md"
                : "bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300"
            }`}
          >
            <User className="h-5 w-5" />
            <div className="text-left">
              <span className="text-[10px] uppercase font-mono tracking-wider block opacity-75">Persona 1</span>
              <span className="text-sm font-bold">Émilie (Mère Débordée)</span>
            </div>
          </button>
          
          <button
            onClick={() => setSelectedPersona("thomas")}
            className={`px-6 py-3.5 rounded-2xl flex items-center space-x-3 border transition-all ${
              selectedPersona === "thomas"
                ? "bg-sky-500/10 text-sky-400 border-sky-500/30 shadow-md animate-pulse-ring"
                : "bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300"
            }`}
          >
            <User className="h-5 w-5" />
            <div className="text-left">
              <span className="text-[10px] uppercase font-mono tracking-wider block opacity-75">Persona 2</span>
              <span className="text-sm font-bold">Thomas (Garde Alternée)</span>
            </div>
          </button>
        </div>

        {/* Selected Persona Content Layout */}
        <div className="bg-slate-950/40 border border-slate-900 rounded-3xl p-8 transition-all duration-300">
          {selectedPersona === "emilie" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-4 space-y-6">
                <div className="relative h-48 w-48 mx-auto lg:mx-0 rounded-2xl overflow-hidden border border-slate-800">
                  {/* Simulated premium avatar profile placeholder */}
                  <div className="absolute inset-0 bg-[#0c0f17] flex items-center justify-center">
                    <div className="flex flex-col items-center">
                      <div className="h-20 w-20 rounded-full bg-sky-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-display text-4xl font-bold mb-2">E</div>
                      <span className="text-sm font-semibold text-slate-200">Émilie, 38 ans</span>
                      <span className="text-[10px] text-slate-500 font-mono uppercase mt-0.5">Directrice Marketing</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 text-center lg:text-left">
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase block">SITUATION :</span>
                    <p className="text-sm text-slate-300">Monoparentale / Conjoint impliqué, 2 enfants de 6 et 10 ans.</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase block">SYNDROME MAJEUR :</span>
                    <p className="text-sm text-amber-400 font-mono font-medium">Hyper-connexion au travail &amp; fatigue décisionnelle explosive le soir.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-6 border-t lg:border-t-0 lg:border-l border-slate-900 pt-6 lg:pt-0 lg:pl-12">
                
                <h3 className="font-display text-2xl font-bold text-white leading-snug">
                  &ldquo;Je passe mon temps à faire des listes mentales et à relancer mon conjoint. J'ai l'impression d'être le flic de la maison.&rdquo;
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Challenge card */}
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl">
                    <span className="text-xs font-mono font-bold text-rose-400 uppercase block mb-1">Le Problème Relevé :</span>
                    <p className="text-xs text-slate-400 leading-normal font-light">
                      Émilie doit tout anticiper : les rendez-vous médicaux, les devoirs, la lessive, l'épicerie. L'exécution de la tâche est moins épuisante que d'y penser en permanence.
                    </p>
                  </div>

                  {/* Solution card */}
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 blur-xl rounded-full" />
                    <span className="text-xs font-mono font-bold text-emerald-400 uppercase block mb-1">La Résolution Home Manager :</span>
                    <p className="text-xs text-slate-400 leading-normal font-light">
                      Home Manager centralise silencieusement l'agenda pro/perso et filtre les emails scolaires de manière autonome. Les rappels et tâches sont adressés directement aux bonnes personnes sans qu'Émilie n'ait à prononcer un mot.
                    </p>
                  </div>
                </div>

                {/* Applied agents in synergy block */}
                <div className="p-4 bg-[#080d19] border border-sky-500/10 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <Zap className="h-5 w-5 text-sky-400" />
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">Synergie active d'Agents IA :</span>
                      <span className="text-[10px] text-sky-400 font-mono">Le Synchroniseur + L'Inspirateur</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                    -90% de micro-décisions quotidiennes
                  </span>
                </div>

              </div>
              
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-4 space-y-6">
                <div className="relative h-48 w-48 mx-auto lg:mx-0 rounded-2xl overflow-hidden border border-slate-800">
                  {/* Simulated premium avatar profile placeholder */}
                  <div className="absolute inset-0 bg-[#0c0f17] flex items-center justify-center">
                    <div className="flex flex-col items-center">
                      <div className="h-20 w-20 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-violet-400 font-display text-4xl font-bold mb-2">T</div>
                      <span className="text-sm font-semibold text-slate-200">Thomas, 41 ans</span>
                      <span className="text-[10px] text-slate-500 font-mono uppercase mt-0.5">Développeur Back-End</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 text-center lg:text-left">
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase block">SITUATION :</span>
                    <p className="text-sm text-slate-300">Garde alternée, 1 enfant de 8 ans une semaine sur deux.</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-mono uppercase block">SYNDROME MAJEUR :</span>
                    <p className="text-sm text-amber-400 font-mono font-medium">Pertes d'informations répétées &amp; stress lors de la transition d'habitation.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-6 border-t lg:border-t-0 lg:border-l border-slate-900 pt-6 lg:pt-0 lg:pl-12">
                
                <h3 className="font-display text-2xl font-bold text-white leading-snug">
                  &ldquo;La transition de garde avec mon ex-conjointe est source d'angoisses. Les informations vitales se perdent de manière permanente.&rdquo;
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Challenge card */}
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl">
                    <span className="text-xs font-mono font-bold text-rose-400 uppercase block mb-1">Le Problème Relevé :</span>
                    <p className="text-xs text-slate-400 leading-normal font-light">
                      Les devoirs du jour, les rendez-vous chez le pédiatre et les fiches scolaires sont dispersés entre les foyers. Thomas passe les trois premiers jours à reconstituer les détails pratiques.
                    </p>
                  </div>

                  {/* Solution card */}
                  <div className="p-4 bg-slate-950 border border-slate-900 rounded-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 blur-xl rounded-full" />
                    <span className="text-xs font-mono font-bold text-emerald-400 uppercase block mb-1">La Résolution Home Manager :</span>
                    <p className="text-xs text-slate-400 leading-normal font-light">
                      Le mode coopératif &ldquo;Garde Partagée&rdquo; dresse un pont d'échange d'informations logistiques parfaitement neutre et hermétique entre les parents sans besoin de discussions directes et stressantes.
                    </p>
                  </div>
                </div>

                {/* Applied agents in synergy block */}
                <div className="p-4 bg-[#080d19] border border-sky-500/10 rounded-2xl flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center space-x-3">
                    <Zap className="h-5 w-5 text-indigo-400" />
                    <div>
                      <span className="text-xs font-bold text-slate-200 block">Synergie active d'Agents IA :</span>
                      <span className="text-[10px] text-indigo-400 font-mono">L'Arbitre + Le Grand Mage</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                    Transition douce &amp; Pont de communication Neutre
                  </span>
                </div>

              </div>
              
            </div>
          )}
        </div>

      </section>

      {/* DISINTEGRATING THE 2 OBJECTIONS (CONFIDENTIALITY & DEHUMANISATION SUMMARY) */}
      <section id="arguments-anatomy" className="bg-[#0c0f17] border-t border-slate-900 py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
            <h2 className="text-xs font-mono tracking-widest text-[#0EA5E9] uppercase font-semibold">
              Architecture Honnête &amp; Engagée
            </h2>
            <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white animate-pulse-ring">
              Désintégration d'Objections Légitimes
            </p>
            <p className="text-slate-400 font-light text-sm sm:text-base leading-relaxed">
              Nous entendons et respectons toutes les craintes liées à l'introduction d'intelligences artificielles chez vous. Voici pourquoi nos choix d'ingénierie apportent la réponse parfaite.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            
            {/* Objection 1 card */}
            <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 md:p-8 space-y-6 relative hover:border-slate-800 transition-all">
              <div className="flex items-center space-x-3.5 pb-4 border-b border-slate-900">
                <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                  <Lock className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] text-rose-400 font-mono uppercase block">SÉCURITÉ &amp; VIE PRIVÉE</span>
                  <h3 className="font-display font-bold text-slate-200">L'intrusion technologique suspectée</h3>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-slate-500 italic font-mono">
                  &ldquo;Laisser une IA lire nos courriels, nos agendas et gérer note maison est trop intrusif. Nos secrets vont être vendus.&rdquo;
                </p>

                <div className="p-4 bg-sky-950/20 border border-sky-500/15 rounded-2xl relative">
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase block mb-1">
                    DÉSINTÉGRATION STRUCTURALE :
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    Home Manager est fondé sur l'architecture <strong>Privacy by Design</strong>. Le traitement entier de vos données textuelles se déroule en <strong>local (Edge AI / Hub Domestique local)</strong> sans jamais s'exporter sur des serveurs hébergeurs tiers. De plus, notre base technologique assure une souveraineté offline complète en cas de coupure de réseau internet. Vous êtes pleinement protégés.
                  </p>
                </div>
              </div>
            </div>

            {/* Objection 2 card */}
            <div className="bg-slate-950 border border-slate-900 rounded-3xl p-6 md:p-8 space-y-6 relative hover:border-slate-800 transition-all">
              <div className="flex items-center space-x-3.5 pb-4 border-b border-slate-900">
                <div className="h-10 w-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400">
                  <Heart className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[9px] text-violet-400 font-mono uppercase block">HUMANISATION DES CONVERSATIONS</span>
                  <h3 className="font-display font-bold text-slate-200">La peur de la déshumanisation par l'algorithme</h3>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-slate-500 italic font-mono">
                  &ldquo;Si c'est une machine qui nous dit quand nous parler et quoi exécuter, la complicité du couple s'écroule et s'automatise.&rdquo;
                </p>

                <div className="p-4 bg-sky-950/20 border border-sky-500/15 rounded-2xl relative">
                  <span className="text-[10px] font-mono text-sky-400 font-bold uppercase block mb-1">
                    DÉSINTÉGRATION RELATIONNELLE :
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    C'est l'inverse absolu qui se produit. Aujourd'hui, 85% des discussions de foyer en soirée tournent autour d'ordres logistiques fatigants (&ldquo;Qui achète le lait ?&rdquo;, &ldquo;Tu as pensé au médecin ?&rdquo;). En automatisant ce protocole de tâches logistiques froides, Home Manager libère votre esprit. Le temps passé ensemble redevient un espace libre, spontané et qualitatif de pur complicité humaine.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* CORE MOTIVATIVE BANNER AND PITCH CALL TO ACTION */}
      <section className="py-20 relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="bg-gradient-to-br from-slate-950 via-[#0a0d15] to-[#04060a] border border-slate-900 rounded-3xl p-8 md:p-14 text-center relative overflow-hidden">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-sky-500 via-indigo-500 to-sky-500 animate-pulse-ring" />
          
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-white leading-tight">
              Rejoignez les familles qui ont éradiqué la charge mentale !
            </h2>
            
            <p className="text-slate-400 text-sm sm:text-base font-light font-sans leading-relaxed">
              Ne laissez plus l'organisation archaïque d'un autre siècle user la cohésion de votre famille. Offrez-vous enfin le copilote invisible de la maison.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <a 
                href="#mental-load-simulator" 
                className="w-full sm:w-auto bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-slate-950 font-bold px-8 py-4 rounded-xl shadow-lg transition-all"
              >
                Calculer Mon Économie Immédiate
              </a>
              <a 
                href="#concept-agents" 
                className="w-full sm:w-auto bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 px-8 py-4 rounded-xl transition-all font-semibold"
              >
                Découvrir l'Architecture Local AI
              </a>
            </div>

            <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider block mt-4">
              ✓ Open-source, Privacy focused, Edge Computing Enabled.
            </span>
          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="bg-[#05060a] border-t border-slate-900/80 py-12 text-xs text-slate-400 font-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
          
          {/* Logo brand footer reproducing premium brand */}
          <div className="flex items-center space-x-3">
            <svg className="w-6 h-6" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M25 65 V35 H50 M25 50 H45" stroke="#0ea5e9" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M52 65 V38 L65 52 L78 38 V65" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M20 38 L50 20 L80 38" stroke="#0ea5e9" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div className="flex flex-col">
              <span className="font-display font-medium text-slate-200 tracking-wider">
                HOME <span className="text-sky-400 font-semibold">MANAGER</span>
              </span>
              <span className="text-[8px] text-slate-500 tracking-wider">GÉREZ. OPTIMISEZ. VIVEZ MIEUX.</span>
            </div>
          </div>

          {/* Links or details */}
          <p className="font-mono text-[10px] text-slate-600 text-center md:text-right">
            © {new Date().getFullYear()} Home Manager. Conçu en France par une équipe engagée pour le bien-être familial.
          </p>

        </div>
      </footer>

    </div>
  );
}

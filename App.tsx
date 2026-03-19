import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import StatsCard from "./components/StatsCard";
import AnalyticsChart from "./components/AnalyticsChart";
import CustomerSegment from "./components/CustomerSegment";
import SupportHub from "./components/SupportHub";
import MarketingStudio from "./components/MarketingStudio";
import AIChatbot from "./components/AIChatbot";
import LoginPage from "./components/LoginPage";
import DraggableNotifications from "./components/DraggableNotifications";
import PipelineBoard from "./components/PipelineBoard";
import ContactsPage from "./components/ContactsPage";
import LeadsPage from "./components/LeadsPage";
import CommunicationHub from "./components/CommunicationHub";
import DocumentHub from "./components/DocumentHub";
import InteractiveCalendar from "./components/InteractiveCalendar";
import AutomationHub from "./components/AutomationHub";
import UserProfile from "./components/UserProfile";
import LeadAnalytics from "./components/LeadAnalytics";
import NexusSearch from "./components/NexusSearch";
import EntityDetailView from "./components/EntityDetailView";
import IVRStudio from "./components/IVRStudio";
import { api } from "./services/api";
import {
  Users,
  DollarSign,
  Activity,
  ShoppingCart,
  BarChart3,
  Plus,
  BellRing,
  Sparkles,
  AlertCircle,
  ArrowRight,
  Zap,
  Search,
  LayoutDashboard,
  Cpu,
  Rocket,
  ShieldCheck,
  Globe,
  Bot,
  Clock,
  MessageSquare,
  UserPlus,
  TrendingUp,
  Loader2,
  LifeBuoy,
  Mail,
  Smartphone,
  X,
  TrendingDown,
  Target,
  Layers,
} from "lucide-react";
import {
  Customer,
  AnalyticData,
  Notification,
  Lead,
  Contact,
  DocumentFile,
  LeadStatus,
  Reminder,
  CRMTask,
  AutomationRule,
} from "./types";

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [selectedDashboardMetric, setSelectedDashboardMetric] = useState<
    "pipeline" | "growth" | "outreach" | null
  >(null);

  // New Selection State
  const [selectedEntity, setSelectedEntity] = useState<{
    id: string;
    type: "lead" | "contact";
  } | null>(null);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [files, setFiles] = useState<DocumentFile[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Orchestration & Task State
  const [tasks, setTasks] = useState<CRMTask[]>([
    {
      id: "t1",
      title: "Technical Review: NovaCorp",
      dueDate: "12",
      priority: "high",
      isCompleted: false,
      linkedEntity: "NovaCorp",
    },
    {
      id: "t2",
      title: "Draft MSA: Aether Security",
      dueDate: "15",
      priority: "medium",
      isCompleted: true,
      linkedEntity: "Aether",
    },
    {
      id: "t3",
      title: "Quarterly Check-in",
      dueDate: "22",
      priority: "low",
      isCompleted: false,
    },
  ]);

  const [automationRules, setAutomationRules] = useState<AutomationRule[]>([
    {
      id: "1",
      name: "Stale Lead Revival",
      trigger: "Inactivity > 7 Days",
      channel: "Multi-Channel",
      type: "Recurring",
      frequency: "Weekly",
      isActive: true,
      stats: { sent: 142, conversion: "12%" },
    },
    {
      id: "2",
      name: "VIP Onboarding Drip",
      trigger: "Lead Phase: Closed",
      channel: "Email",
      type: "Drip",
      isActive: true,
      stats: { sent: 45, conversion: "88%" },
    },
    {
      id: "3",
      name: "Proposal Reminder",
      trigger: "Proposal Unsigned > 24h",
      channel: "WhatsApp",
      type: "Recurring",
      frequency: "Daily",
      isActive: false,
      stats: { sent: 89, conversion: "24%" },
    },
    {
      id: "4",
      name: "Email Nurture Sequence",
      trigger: "Status: Qualified",
      channel: "Email",
      type: "Drip",
      isActive: true,
      stats: { sent: 212, conversion: "36%" },
    },
  ]);

  // Theme Sync
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
  }, [theme]);

  // Initialize Data
  useEffect(() => {
    if (isLoggedIn) {
      const initData = async () => {
        setIsLoading(true);
        try {
          const [fetchedLeads, fetchedContacts] = await Promise.all([
            api.getLeads(),
            api.getContacts(),
          ]);
          setLeads(fetchedLeads || []);
          setContacts(fetchedContacts || []);
        } catch (error) {
          console.error("Critical Data Sync Failure:", error);
          setLeads([]);
          setContacts([]);
        } finally {
          setTimeout(() => setIsLoading(false), 800);
        }
      };
      initData();
    }
  }, [isLoggedIn]);

  // --- Neural Watchdog: Check for Due Reminders ---
  useEffect(() => {
    if (!isLoggedIn) return;

    const checkReminders = async () => {
      const reminders = await api.getReminders();
      const now = new Date();

      const dueReminders = reminders.filter(
        (r) => !r.triggered && new Date(r.dueDate) <= now,
      );

      if (dueReminders.length > 0) {
        const newNotifications: Notification[] = dueReminders.map((r) => ({
          id: `notif-${r.id}`,
          type: "reminder",
          title: "Follow-up Signal Active",
          content: `${r.title} with ${r.entityName}`,
          isUrgent: true,
          dueDate: r.dueDate,
          timestamp: now.toISOString(),
          channel: r.channel,
          linkId: r.entityId,
        }));

        setNotifications((prev) => [...newNotifications, ...prev]);

        for (const r of dueReminders) {
          await api.markReminderTriggered(r.id);
        }
      }
    };

    const interval = setInterval(checkReminders, 30000);
    return () => clearInterval(interval);
  }, [isLoggedIn]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!isLoggedIn) return <LoginPage onLogin={() => setIsLoggedIn(true)} />;

  const toggleTheme = () =>
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  const handleLogout = () => {
    if (confirm("Terminate neural link and logout?")) {
      setIsLoggedIn(false);
    }
  };

  const handleEngage = (id: string, type: "email" | "whatsapp" | "ivr") => {
    const threadId = type === "email" ? `e-${id}` : id;
    setSelectedThreadId(threadId);
    setSelectedEntity(null);
    if (type === "ivr") {
      setActiveTab("ivr");
    } else {
      setActiveTab(type === "email" ? "email-hub" : "whatsapp-hub");
    }
  };

  const handleNotificationClick = (notif: Notification) => {
    if (!notif.linkId) return;
    const isLead = leads.some((l) => l.id === notif.linkId);
    const isContact = contacts.some((c) => c.id === notif.linkId);

    if (isLead) {
      setActiveTab("pipeline");
      setSelectedEntity({ id: notif.linkId, type: "lead" });
    } else if (isContact) {
      setActiveTab("contacts");
      setSelectedEntity({ id: notif.linkId, type: "contact" });
    } else if (notif.type === "message") {
      setActiveTab("whatsapp-hub");
    } else if (notif.type === "email") {
      setActiveTab("email-hub");
    }
    setNotifications((prev) => prev.filter((n) => n.id !== notif.id));
  };

  const handleAddLead = async (leadData: Partial<Lead>) => {
    try {
      const savedLead = await api.createLead({
        ...leadData,
        status: leadData.status || "Prospect",
        priority: leadData.priority || "medium",
      });
      setLeads((prev) => [savedLead, ...prev]);
    } catch (e) {
      console.error("Failed to save lead");
    }
  };

  const handleUpdateLead = async (id: string, updates: Partial<Lead>) => {
    try {
      const updated = await api.updateLead(id, updates);
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...updated } : l)),
      );
    } catch (e) {
      console.error("Lead update failed");
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!confirm("Purge this lead signal from the matrix?")) return;
    try {
      setLeads((prev) => prev.filter((l) => l.id !== id));
    } catch (e) {
      console.error("Lead deletion failed");
    }
  };

  const handleImportLeads = async (newLeads: Partial<Lead>[]) => {
    try {
      const savedLeads = await api.bulkCreateLeads(newLeads);
      if (Array.isArray(savedLeads)) {
        setLeads((prev) => [...savedLeads, ...prev]);
      }
    } catch (e) {
      console.error("Bulk lead synchronization failed:", e);
    }
  };

  const handleUpdateContact = async (id: string, updates: Partial<Contact>) => {
    try {
      const updated = await api.updateContact(id, updates);
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updated } : c)),
      );
    } catch (e) {
      console.error("Failed to sync contact update");
    }
  };

  const handleMoveLead = async (id: string, status: LeadStatus) => {
    const updates: Partial<Lead> = { status };
    if (status === "Closed") updates.closedDate = new Date().toISOString();

    try {
      const updated = await api.updateLead(id, updates);
      setLeads((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...updated } : l)),
      );
    } catch (e) {
      console.error("Failed to sync lead phase transition");
    }
  };

  const renderDashboardDetail = () => {
    if (!selectedDashboardMetric) return null;

    const isPipeline = selectedDashboardMetric === "pipeline";
    const isGrowth = selectedDashboardMetric === "growth";
    const isOutreach = selectedDashboardMetric === "outreach";

    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
        <div
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300"
          onClick={() => setSelectedDashboardMetric(null)}
        ></div>
        <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full -mr-32 -mt-32"></div>

          <div className="flex justify-between items-start mb-8">
            <div className="flex items-center gap-4">
              <div
                className={`p-4 rounded-2xl ${isPipeline ? "bg-indigo-500/10 text-indigo-400" : isGrowth ? "bg-emerald-500/10 text-emerald-400" : "bg-purple-500/10 text-purple-400"}`}
              >
                {isPipeline ? (
                  <Layers size={32} />
                ) : isGrowth ? (
                  <TrendingUp size={32} />
                ) : (
                  <Zap size={32} />
                )}
              </div>
              <div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">
                  {isPipeline
                    ? "Pipeline Inventory"
                    : isGrowth
                      ? "Realized Real-Time"
                      : "Neural Outreach Log"}
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                  In-Depth Signal Analysis
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedDashboardMetric(null)}
              className="p-2 text-slate-500 hover:text-white bg-slate-800 rounded-xl transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-6">
            {isPipeline && (
              <div className="grid grid-cols-1 gap-4">
                {["Prospect", "Qualified", "Proposal", "Negotiation"].map(
                  (status) => {
                    const count = leads.filter(
                      (l) => l.status === status,
                    ).length;
                    const val = leads
                      .filter((l) => l.status === status)
                      .reduce((a, b) => a + b.value, 0);
                    return (
                      <div
                        key={status}
                        className="flex items-center justify-between p-4 bg-slate-800/40 rounded-2xl border border-slate-700/50"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                          <span className="text-sm font-bold text-white uppercase tracking-widest">
                            {status}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black text-white">
                            ${(val / 1000).toFixed(1)}K
                          </p>
                          <p className="text-[9px] text-slate-500 uppercase font-bold">
                            {count} Nodes Active
                          </p>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            )}

            {isGrowth && (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                  Recent high-value conversions successfully dematerialized into
                  realized growth.
                </p>
                {leads
                  .filter((l) => l.status === "Closed")
                  .slice(0, 4)
                  .map((l) => (
                    <div
                      key={l.id}
                      className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex justify-between items-center"
                    >
                      <div>
                        <p className="text-sm font-bold text-white leading-none mb-1">
                          {l.company}
                        </p>
                        <p className="text-[10px] text-slate-500 uppercase font-black">
                          {new Date(l.closedDate || "").toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-lg font-black text-emerald-400 font-mono">
                        +${(l.value / 1000).toFixed(1)}K
                      </span>
                    </div>
                  ))}
              </div>
            )}

            {isOutreach && (
              <div className="space-y-4">
                <div className="flex justify-between items-end mb-4">
                  <span className="text-[10px] font-black text-slate-500 uppercase">
                    Automation Autonomy
                  </span>
                  <span className="text-xl font-black text-purple-400">
                    84%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-6">
                  <div className="h-full bg-purple-500 w-[84%] shadow-[0_0_10px_#a855f7]"></div>
                </div>
                <div className="space-y-2">
                  {[
                    { label: "Automated Follow-ups", val: 142 },
                    { label: "Sentiment Scans", val: 890 },
                    { label: "Neural Drafts Composed", val: 56 },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl"
                    >
                      <span className="text-xs font-medium text-slate-300">
                        {item.label}
                      </span>
                      <span className="text-xs font-black text-white">
                        {item.val}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-10 pt-8 border-t border-slate-800">
            <button
              onClick={() => {
                setActiveTab(
                  isPipeline
                    ? "pipeline"
                    : isGrowth
                      ? "analytics"
                      : "automation",
                );
                setSelectedDashboardMetric(null);
              }}
              className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-indigo-500/20"
            >
              Access Full Report
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-10 animate-in fade-in duration-700 pb-20">
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-600/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
                    <Bot size={20} />
                  </div>
                  <h1
                    className={`text-4xl font-black tracking-tighter uppercase leading-none ${theme === "dark" ? "text-white" : "text-slate-900"}`}
                  >
                    Intelligence Hub
                  </h1>
                </div>
                <p className="text-indigo-400 text-xs font-bold tracking-[0.4em] uppercase mt-2 animate-pulse">
                  Neural Synchronization Optimized
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setActiveTab("leads")}
                  className={`border px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:border-indigo-500/50 transition-all flex items-center gap-2 ${theme === "dark" ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-600 shadow-sm"}`}
                >
                  <Zap size={14} className="text-indigo-400" /> Quick Add
                </button>
                <button
                  onClick={() => setIsSearchOpen(true)}
                  className={`border px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:border-indigo-500/50 transition-all flex items-center gap-2 ${theme === "dark" ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-slate-200 text-slate-600 shadow-sm"}`}
                >
                  <Search size={14} /> Search Matrix
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  id: "pipeline",
                  title: "Pipeline Capacity",
                  icon: DollarSign,
                  value: `$${(leads.filter((l) => l.status !== "Closed").reduce((a, b) => a + (b.value || 0), 0) / 1000).toFixed(1)}K`,
                  desc: "Active signals in market.",
                  color: "text-indigo-400",
                  bg: "bg-indigo-500/10",
                },
                {
                  id: "growth",
                  title: "Realized Growth",
                  icon: ShoppingCart,
                  value: `$${(leads.filter((l) => l.status === "Closed").reduce((a, b) => a + (b.value || 0), 0) / 1000).toFixed(1)}K`,
                  desc: "Finalized conversion cycles.",
                  color: "text-emerald-400",
                  bg: "bg-emerald-500/10",
                },
                {
                  id: "outreach",
                  title: "Neural Outreach",
                  icon: Cpu,
                  value: `${leads.length * 4}+`,
                  desc: "Autonomous touchpoints synchronized.",
                  color: "text-purple-400",
                  bg: "bg-purple-500/10",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => setSelectedDashboardMetric(item.id as any)}
                  className={`border p-8 rounded-[2.5rem] hover:border-indigo-500/50 transition-all group cursor-pointer relative overflow-hidden ${theme === "dark" ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200 shadow-xl"}`}
                >
                  <div
                    className={`p-4 rounded-2xl ${item.bg} ${item.color} w-fit mb-6 shadow-xl group-hover:scale-110 transition-transform`}
                  >
                    <item.icon size={28} />
                  </div>
                  <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">
                    {item.title}
                  </h3>
                  <div
                    className={`text-4xl font-black tracking-tighter mb-4 ${theme === "dark" ? "text-white" : "text-slate-900"}`}
                  >
                    {item.value}
                  </div>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">
                    {item.desc}
                  </p>
                  <div className="absolute bottom-4 right-8 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all text-indigo-400 flex items-center gap-1 text-[9px] font-black uppercase">
                    View Nodes <ArrowRight size={10} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div
                className={`border rounded-[3rem] p-8 flex flex-col shadow-xl ${theme === "dark" ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200 shadow-sm"}`}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3
                    className={`font-black flex items-center gap-3 uppercase tracking-tighter text-lg ${theme === "dark" ? "text-white" : "text-slate-800"}`}
                  >
                    <Activity size={20} className="text-indigo-400" />{" "}
                    Operational Signals
                  </h3>
                  <button
                    onClick={() => setActiveTab("leads")}
                    className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-600"
                  >
                    Full Report →
                  </button>
                </div>
                <div className="space-y-4 flex-1 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                  {leads.length > 0 ? (
                    leads.slice(0, 5).map((lead, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-4 p-4 border rounded-2xl transition-all group cursor-pointer ${theme === "dark" ? "bg-slate-800/20 border-slate-800/50 hover:bg-slate-800/40" : "bg-slate-50 border-slate-100 hover:bg-slate-100 shadow-sm"}`}
                        onClick={() =>
                          setSelectedEntity({ id: lead.id, type: "lead" })
                        }
                      >
                        <div
                          className={`p-3 rounded-xl border text-indigo-400 ${theme === "dark" ? "bg-slate-900 border-slate-700" : "bg-white border-slate-200 shadow-sm"}`}
                        >
                          <UserPlus size={18} />
                        </div>
                        <div className="flex-1">
                          <p
                            className={`text-sm font-bold transition-colors ${theme === "dark" ? "text-slate-200 group-hover:text-white" : "text-slate-700 group-hover:text-slate-950"}`}
                          >
                            {lead.company} detected in {lead.status}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-black uppercase">
                            <Clock size={10} />{" "}
                            {new Date(lead.createdDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-10 text-center opacity-20">
                      <Zap className="mx-auto mb-4" /> NO ACTIVE SIGNALS
                    </div>
                  )}
                </div>
              </div>

              <div
                className={`border rounded-[3rem] p-8 flex flex-col shadow-xl ${theme === "dark" ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200 shadow-sm"}`}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3
                    className={`font-black flex items-center gap-3 uppercase tracking-tighter text-lg ${theme === "dark" ? "text-white" : "text-slate-800"}`}
                  >
                    <Zap size={20} className="text-amber-400" /> High-Priority
                    Nodes
                  </h3>
                  <span className="text-[10px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 uppercase tracking-widest">
                    Immediate Action
                  </span>
                </div>
                <div className="space-y-4">
                  {leads.filter(
                    (l) => l.priority === "high" && l.status !== "Closed",
                  ).length > 0 ? (
                    leads
                      .filter(
                        (l) => l.priority === "high" && l.status !== "Closed",
                      )
                      .slice(0, 4)
                      .map((lead, idx) => (
                        <div
                          key={idx}
                          className={`p-5 border rounded-3xl transition-all group cursor-pointer ${theme === "dark" ? "bg-slate-800/40 border-slate-800 hover:border-indigo-500/30" : "bg-slate-50 border-slate-100 hover:border-indigo-500/30 shadow-sm"}`}
                          onClick={() =>
                            setSelectedEntity({ id: lead.id, type: "lead" })
                          }
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                              {lead.company}
                            </span>
                            <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-1">
                              <AlertCircle size={12} /> Critical
                            </span>
                          </div>
                          <h4
                            className={`text-lg font-black group-hover:text-indigo-400 transition-colors leading-tight mb-4 ${theme === "dark" ? "text-white" : "text-slate-900"}`}
                          >
                            {lead.title}
                          </h4>
                          <div
                            className={`flex items-center justify-between pt-4 border-t ${theme === "dark" ? "border-slate-800/50" : "border-slate-200"}`}
                          >
                            <div className="text-emerald-500 font-mono font-bold">
                              ${lead.value.toLocaleString()}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEngage(lead.id, "whatsapp");
                                }}
                                className="px-3 py-1.5 bg-indigo-600 rounded-lg text-[9px] font-black uppercase text-white hover:bg-indigo-500 transition-all"
                              >
                                WhatsApp
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEngage(lead.id, "email");
                                }}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${theme === "dark" ? "bg-slate-700 text-slate-300 hover:text-white" : "bg-slate-200 text-slate-600 hover:bg-slate-300"}`}
                              >
                                Email
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                  ) : (
                    <div className="p-10 text-center opacity-20">
                      <ShieldCheck className="mx-auto mb-4" /> ALL NODES STABLE
                    </div>
                  )}
                </div>
              </div>
            </div>
            {renderDashboardDetail()}
          </div>
        );
      case "pipeline":
        return (
          <PipelineBoard
            leads={leads}
            onMoveLead={handleMoveLead}
            onGenerateProposal={() => {}}
            onLeadClick={(id) => setSelectedEntity({ id, type: "lead" })}
            theme={theme}
          />
        );
      case "leads":
        return (
          <LeadsPage
            leads={leads}
            onAddLead={handleAddLead}
            onImportLeads={handleImportLeads}
            onLeadClick={(id) => setSelectedEntity({ id, type: "lead" })}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            theme={theme}
          />
        );
      case "marketing":
        return <MarketingStudio theme={theme} />;
      case "contacts":
        return (
          <ContactsPage
            contacts={contacts}
            onAddContact={() => {}}
            onUpdateContact={handleUpdateContact}
            onContactClick={(id) => setSelectedEntity({ id, type: "contact" })}
            theme={theme}
          />
        );
      case "email-hub":
        return (
          <CommunicationHub
            type="email"
            leads={leads}
            contacts={contacts}
            initialThreadId={selectedThreadId}
            onThreadSelected={setSelectedThreadId}
            theme={theme}
          />
        );
      case "whatsapp-hub":
        return (
          <CommunicationHub
            type="whatsapp"
            leads={leads}
            contacts={contacts}
            initialThreadId={selectedThreadId}
            onThreadSelected={setSelectedThreadId}
            theme={theme}
          />
        );
      case "ivr":
        return <IVRStudio theme={theme} />;
      case "support":
        return <SupportHub theme={theme} />;
      case "automation":
        return (
          <AutomationHub
            rules={automationRules}
            onUpdateRules={setAutomationRules}
            theme={theme}
          />
        );
      case "calendar":
        return (
          <InteractiveCalendar
            tasks={tasks}
            onUpdateTasks={setTasks}
            theme={theme}
          />
        );
      case "analytics":
        return <LeadAnalytics leads={leads} theme={theme} />;
      case "profile":
        return <UserProfile theme={theme} />;
      default:
        return (
          <div className="p-20 text-center text-slate-500 uppercase font-black tracking-widest opacity-20">
            Secure Instance Core
          </div>
        );
    }
  };

  const getActiveEntityData = () => {
    if (!selectedEntity) return null;
    return selectedEntity.type === "lead"
      ? leads.find((l) => l.id === selectedEntity.id)
      : contacts.find((c) => c.id === selectedEntity.id);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 selection:bg-indigo-500/30 ${theme === "dark" ? "bg-[#020617] text-slate-200" : "bg-slate-50 text-slate-900 light"}`}
    >
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        theme={theme}
        onThemeToggle={toggleTheme}
        onLogout={handleLogout}
      />
      <NexusSearch
        leads={leads}
        contacts={contacts}
        files={files}
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectTab={setActiveTab}
      />

      <EntityDetailView
        entity={getActiveEntityData() as any}
        type={selectedEntity?.type as any}
        isOpen={!!selectedEntity}
        onClose={() => setSelectedEntity(null)}
        onEngage={handleEngage}
        theme={theme}
      />

      <main className="lg:pl-64 min-h-screen transition-all duration-300">
        <div className="max-w-7xl mx-auto p-6 md:p-8 pt-24 lg:pt-8">
          {renderContent()}
        </div>
      </main>
      <AIChatbot />
      <DraggableNotifications
        notifications={notifications}
        onNotificationClick={handleNotificationClick}
      />
    </div>
  );
};

export default App;

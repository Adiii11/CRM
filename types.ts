export enum Segment {
  VIP = "VIP",
  New = "New",
  AtRisk = "At Risk",
  Loyal = "Loyal",
}

export type LeadStatus =
  | "Prospect"
  | "Qualified"
  | "Proposal"
  | "Negotiation"
  | "Closed";

export interface Activity {
  id: string;
  type: "email" | "call" | "meeting" | "note" | "status_change" | "whatsapp";
  title: string;
  description: string;
  timestamp: string;
  performedBy: string;
}

export interface CustomProperty {
  key: string;
  label: string;
  value: string;
  type: "text" | "date" | "number" | "boolean";
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  segment: Segment;
  spent: number;
  sentimentScore: number;
  lastActive: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "agent" | "system" | "me" | "client";
  text: string;
  timestamp: Date | string;
  sentiment?: "positive" | "neutral" | "negative";
}

export interface TeamMessage extends ChatMessage {
  authorName: string;
  authorAvatar?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  status: "Open" | "In Progress" | "Resolved" | "Closed";
  priority: "low" | "medium" | "high" | "critical";
  customerName: string;
  assignedAgent: string;
  lastUpdated: string;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  category: string;
  relevance: number;
}

export interface Lead {
  id: string;
  title: string;
  company: string;
  value: number;
  status: LeadStatus;
  priority: "low" | "medium" | "high";
  createdDate: string;
  closedDate?: string;
  source?: string;
  industry?: string;
  website?: string;
  email?: string;
  phone?: string;
  activities?: Activity[];
  customProperties?: CustomProperty[];
}

export interface Contact {
  id: string;
  name: string;
  company: string;
  role: string;
  email: string;
  phone: string;
  description?: string;
  address?: string;
  industry?: string;
  lastInteraction?: string;
  interactionCount: number;
  statusText?: string;
  isOnline?: boolean;
  activities?: Activity[];
  customProperties?: CustomProperty[];
  sentiment?: {
    score: number;
    label: "positive" | "neutral" | "negative";
    suggestion: string;
  };
}

export interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  channel: "Email" | "WhatsApp" | "Multi-Channel";
  type: "Recurring" | "Event-Based" | "Drip";
  frequency?: string;
  isActive: boolean;
  stats: { sent: number; conversion: string };
}

export interface CRMTask {
  id: string;
  title: string;
  dueDate: string;
  priority: "low" | "medium" | "high";
  isCompleted: boolean;
  linkedEntity?: string;
}

export interface WhatsAppMessage {
  id: string;
  contactId: string;
  text: string;
  timestamp: string;
  sender: "me" | "client";
  status: "sent" | "delivered" | "read";
  isTemplate?: boolean;
}

export interface EmailMessage {
  id: string;
  leadId?: string;
  subject: string;
  preview: string;
  timestamp: string;
  isRead: boolean;
  type: "inbound" | "outbound";
}

export interface DocumentFile {
  id: string;
  name: string;
  category: "Contract" | "Proposal" | "Deck" | "Invoice";
  size: string;
  date: string;
}

export interface Reminder {
  id: string;
  entityId: string;
  entityName: string;
  title: string;
  dueDate: string;
  channel: "Email" | "WhatsApp";
  triggered: boolean;
}

export interface Notification {
  id: string;
  type: "email" | "message" | "task" | "meeting" | "whatsapp" | "reminder";
  title: string;
  content: string;
  isUrgent: boolean;
  dueDate?: string;
  timestamp: string;
  channel?: "Email" | "WhatsApp";
  linkId?: string;
}

export interface AnalyticData {
  name: string;
  value: number;
  amt?: number;
}

export interface MarketingCampaign {
  id: string;
  name: string;
  segment: Segment;
  trigger: string;
  status: "Draft" | "Deployed" | "Active";
  content: string;
  channel: "Email" | "WhatsApp" | "Cross-Channel";
}

// IVR Types
export type IVRNodeAction =
  | "menu"
  | "transfer"
  | "voicemail"
  | "hangup"
  | "queue"
  | "play_message"
  | "collect_input"
  | "webhook";

export interface IVRMenuNode {
  id: string;
  label: string;
  keyPress: string; // '1', '2', '3', etc.
  action: IVRNodeAction;
  prompt: string; // The voice prompt text
  targetAgentGroup?: string;
  children?: IVRMenuNode[];
  color?: string;
}

export interface IVRFlow {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  greetingPrompt: string;
  rootNodes: IVRMenuNode[];
  createdAt: string;
  updatedAt: string;
  stats: {
    totalCalls: number;
    avgDuration: string;
    satisfactionRate: number;
  };
}

export interface IVRCallLog {
  id: string;
  callerName: string;
  callerNumber: string;
  linkedEntityId?: string;
  linkedEntityType?: "lead" | "contact";
  startTime: string;
  duration: string;
  status: "completed" | "missed" | "in-progress" | "voicemail" | "abandoned";
  assignedAgent: string;
  menuPath: string[]; // e.g. ['Main Menu', 'Sales', 'New Business']
  recording?: boolean;
  notes?: string;
  sentiment?: "positive" | "neutral" | "negative";
  resolution?: "resolved" | "follow-up" | "escalated" | "unresolved";
}

export interface IVRAgent {
  id: string;
  name: string;
  extension: string;
  group: string;
  status: "available" | "on-call" | "break" | "offline" | "wrap-up";
  currentCall?: string;
  callsTaken: number;
  avgHandleTime: string;
  avatar?: string;
}

export interface IVRQueueEntry {
  id: string;
  callerName: string;
  callerNumber: string;
  waitTime: string;
  priority: "normal" | "high" | "vip";
  menuPath: string;
  position: number;
}

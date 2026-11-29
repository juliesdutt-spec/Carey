export type CommitmentLevel =
  | "none"
  | "suggested"
  | "offered"
  | "accepted"
  | "confirmed";

export type TaskStatus = "pending" | "completed";

export interface Person {
  id: string;
  name: string;
  relation: string;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  isCoordinator?: boolean;
}

export interface Task {
  id: string;
  updateId: string;
  title: string;
  dueDate: string | null; // YYYY-MM-DD in Asia/Kolkata, or null if unclear
  dueDateText: string; // raw phrase from source or user
  ownerId: string | null;
  commitment: CommitmentLevel;
  commitmentCue: string; // exact verbatim substring from source text
  status: TaskStatus;
  ambiguities: string[];
  confirmedBy: string | null;
  confirmedAt: string | null;
}

export interface Update {
  id: string;
  personId: string | null;
  speakerId: string;
  createdAt: string; // ISO string
  sourceText: string;
  summary: string;
  eventDate: string | null; // YYYY-MM-DD in Asia/Kolkata
  eventDateText?: string;
  deleted: boolean;
}

export interface CareCircleState {
  circleName: string;
  people: Person[];
  members: Member[];
  activeMemberId: string;
  selectedPersonId: string;
  updates: Update[];
  tasks: Task[];
}

export interface ExtractedTaskDraft {
  title: string;
  dueDateText: string;
  dueDate: string | null;
  ownerId: string | null;
  ownerNameRaw: string | null;
  commitment: CommitmentLevel;
  commitmentCue: string;
  status: TaskStatus;
  ambiguities: string[];
}

export interface ExtractionDraft {
  personId: string | null;
  personNameRaw: string | null;
  summary: string;
  eventDateText: string;
  eventDate: string | null;
  tasks: ExtractedTaskDraft[];
  ambiguities: string[];
  mode: "llm" | "demo";
  fallbackReason?: string;
}

export interface AskResult {
  found: boolean;
  answer: string;
  citationIds: string[];
  uncertainty: string;
  mode: "llm" | "demo";
  fallbackReason?: string;
}

export interface HandoffTaskItem {
  task: Task;
  update: Update;
  ownerName: string | null;
  note?: string;
}

export interface HandoffReport {
  personId: string;
  personName: string;
  startDate: string;
  endDate: string;
  generatedAt: string;
  whatHappened: Update[];
  completed: HandoffTaskItem[];
  pending: HandoffTaskItem[];
  upcomingDeadlines: HandoffTaskItem[];
  confirmedResponsibility: HandoffTaskItem[];
  needsClarification: HandoffTaskItem[];
}

export interface AppStatus {
  llm: boolean;
  transcribe: boolean;
  model: string | null;
  supabaseConfigured?: boolean;
}

export type VoiceTier = "V1" | "V2" | "V3" | "V4";

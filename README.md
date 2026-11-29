<div align="center">

# Carey 🏡

### Your family's shared memory for care.

**Less coordination chaos. More meaningful care.**

Carey helps families coordinate elderly care by turning everyday voice conversations and text updates into organized, actionable information that everyone can understand.

[Overview](#-the-problem) · [Features](#-features) · [How It Works](#-how-it-works) · [Getting Started](#-getting-started) · [Roadmap](#-roadmap)

<br/>

**Built with empathy. Designed for families.**

</div>

---

## 🌱 The Problem

Caring for an elderly parent is often a shared responsibility, especially in Indian families where children may live in different cities while their parents live independently or with another family member.

But coordinating care is rarely simple.

Important information gets scattered across phone calls, WhatsApp messages, and everyday conversations.

- Someone knows that Dad has a doctor's appointment, but another family member doesn't.
- Mom's medicines are running low, but nobody knows who is responsible for buying them.
- A family member completes a task but forgets to inform everyone else.
- Relatives repeatedly call one another just to find out what has happened.
- Important responsibilities get missed because there is no shared, reliable record.

The problem isn't that families don't care.

**It's that the information needed to provide care is fragmented.**

## 💡 The Solution

Carey is a family care coordination companion that turns everyday conversations into a shared memory of care.

Instead of manually documenting every update, a family member can communicate naturally:

> "Mom's medicines are running low. Rahul will buy them tomorrow."

Or:

> "Dad's doctor appointment is on Saturday."

Carey is designed to identify the relevant information, organize updates into a shared care timeline, and help family members understand what has happened and what still needs attention.

Family members can ask questions such as:

- What tasks are pending for Dad?
- Did anyone buy Mom's medicines?
- When is the next doctor's appointment?
- What should I know before taking over Dad's care?

The goal is simple: **help families spend less time coordinating information and more time caring for the people who matter.**

## ✨ Features

### 🎙️ Voice-First Interaction

Caregiving happens while people are cooking, travelling, working, or attending to someone.

Carey prioritizes natural voice interaction so that sharing an update can be easier than filling out forms or navigating multiple screens.

Text-based interaction also provides an alternative.

### 👨‍👩‍👧 Shared Family Care

Carey is designed around a family's shared responsibility for an elderly parent.

The experience organizes care-related information around the person receiving care, helping relatives understand the current situation.

### 🧠 Structured Care Updates

Natural-language updates can be represented as organized information, such as:

- Tasks and responsibilities.
- Relevant family members.
- Dates and deadlines.
- Care-related events.
- Confirmation and completion status.

The intended experience is to turn unstructured conversations into information that families can act on.

### 🗓️ Care Timeline

A chronological view helps family members understand what has happened over time.

Updates can provide context about completed activities, outstanding responsibilities, and relevant events.

### 💬 Ask Carey

A conversational interface lets family members ask questions about recorded care updates without manually searching through conversations.

The long-term goal is to provide useful answers grounded in the family's available information.

### 🤝 Family Handoff

Care responsibilities frequently pass from one family member to another.

Carey is designed to make these transitions easier by organizing relevant updates, outstanding tasks, and upcoming responsibilities into a readable handoff.

### 🔔 Task and Deadline Awareness

Carey aims to help families notice unfinished responsibilities, outstanding confirmations, and approaching deadlines before they become sources of confusion.

### 🌏 Designed for Indian Families

Carey's interaction model is designed around the realities of Indian family caregiving, including geographically distributed relatives, conversational communication, and the need for accessible digital experiences.

The design system also provides fallbacks for Telugu and Devanagari text.

---

## 🔄 How It Works

Carey's intended workflow follows five steps.

**1. Share an update**

A family member speaks naturally or enters a text update.

**2. Interpret the information**

The system identifies relevant details, such as the event, responsible person, deadline, and associated family member, where those details can be determined.

**3. Review when necessary**

Ambiguous information can be reviewed or confirmed rather than silently treated as fact.

**4. Organize the information**

The update becomes part of the family's care history, with tasks and deadlines represented according to the application's supported functionality.

**5. Retrieve and coordinate**

Family members can review the timeline, check outstanding responsibilities, ask questions, and prepare for a handoff.

The objective is to create a shared source of context for everyday family care.

---

## 🎨 Design Philosophy

Carey follows a design philosophy centered on clarity, accessibility, and trust.

### The Haldi & Neel Design System

The interface uses a restrained palette inspired by familiar Indian colors.

| Token | Color | Purpose |
|---|---|---|
| Kora | `#F4EEE2` | Warm page background |
| Card | `#FFFDF8` | Content surfaces |
| Ink | `#1B1B3A` | Primary text and dark sections |
| Neel | `#3338A8` | Primary actions |
| Neel Soft | `#E3E4F6` | Pending-state backgrounds |
| Haldi | `#F2B705` | Highlight fills and selected states |
| Haldi Soft | `#FBE7A1` | Confirmation-state backgrounds |
| Tulsi | `#1F6F4A` | Completed states |
| Tulsi Soft | `#D5EADB` | Completed-state backgrounds |
| Sindoor | `#C2331F` | Error and warning emphasis |
| Sindoor Soft | `#F6D6CE` | Error-state backgrounds |
| Mist | `#5A5772` | Secondary text |
| Stone | `#8A8068` | Input and control borders |
| Line | `#D8CDB6` | Decorative dividers |

### Design Principles

- **Clarity over clutter:** prioritize information that helps families take action.
- **Voice before friction:** make sharing information as natural as possible.
- **Accessible by design:** use readable typography, clear labels, and visible focus states.
- **Meaningful status indicators:** communicate status through text and icons, not color alone.
- **Trust through transparency:** distinguish confirmed information from uncertainty.
- **Human-centered interaction:** design for families, not just technically experienced users.

---

## 🖥️ Current Prototype

Carey currently has a frontend prototype demonstrating the core product experience.

The interface includes:

- A family care dashboard.
- A Dad/Mom member selector.
- Add Update.
- Timeline.
- Ask Carey.
- Handoff.
- Care-status summaries.
- Demo data and demo reset functionality.
- Voice and text interaction entry points.

The current prototype uses synthetic demonstration data and browser-local storage.

**Important:** the prototype is not yet a complete, production-ready family care platform. A shared, multi-user backend, persistent cross-device synchronization, and production-grade notifications are future development goals rather than capabilities to assume are already available.

Voice capabilities and AI-assisted processing depend on the currently configured implementation.

---

## 🛠️ Technology

Carey is being developed as a web-based application.

The implementation is organized around the existing frontend, its user interactions, and its care-coordination workflows.

The exact framework, dependencies, and build commands should be taken from the current repository configuration rather than assumed from the product description.

The project is deployed through Vercel.

---

## 🚀 Getting Started

### Prerequisites

Install:

- Git.
- Node.js and npm, if required by the repository's package configuration.
- A code editor of your choice.

### 1. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

Replace the placeholders with your repository URL and project directory.

### 2. Install dependencies

If the project uses npm:

```bash
npm install
```

### 3. Configure environment variables

Inspect the project's environment-variable documentation and configuration files.

If external AI or voice services are configured, supply the required credentials through local environment variables or your deployment platform's environment settings.

Do not commit API keys, passwords, or other secrets to GitHub.

The current demo mode is intended to work with synthetic data and without requiring a configured AI API key for the demo experience.

### 4. Start the development server

Use the development command defined in the project's `package.json`.

For example, if the project defines the standard Vite development script:

```bash
npm run dev
```

Open the local address printed by the development server.

### 5. Create a production build

Run the build script defined by the project:

```bash
npm run build
```

Confirm that the production build completes successfully before deploying.

---

## ☁️ Deployment

Carey is deployed through Vercel.

To deploy your own instance:

1. Push the project to a GitHub repository.
2. Import the repository into Vercel.
3. Verify the framework preset and build settings against the actual project configuration.
4. Configure any required environment variables.
5. Deploy and inspect the generated application.
6. Test the primary user flows on desktop and mobile.

For projects using Vite, the usual build command is `npm run build`, with `dist` as the output directory. Verify these settings against the repository before using them.

A successful deployment confirms that the application builds and is served. It does not, by itself, establish that external services, multi-user synchronization, or production backend functionality are configured.

---

## 🗺️ Roadmap

Carey's development roadmap focuses on moving from a compelling prototype to a dependable family care coordination product.

### Phase 1 — Product Experience

- [x] Establish the core product concept.
- [x] Develop the initial care dashboard.
- [x] Introduce the Haldi & Neel design system.
- [x] Build the primary application screens.
- [ ] Refine responsive layouts and accessibility.
- [ ] Validate the core interaction flows.

### Phase 2 — Reliable Data and Backend

- [ ] Design a persistent backend data model.
- [ ] Implement secure family accounts and authentication.
- [ ] Enable shared family data across devices.
- [ ] Implement authorization and family membership permissions.
- [ ] Persist care updates, tasks, and deadlines.
- [ ] Add appropriate data validation and error handling.

### Phase 3 — Voice and AI Workflows

- [ ] Strengthen voice-to-text workflows.
- [ ] Extract structured information from natural-language updates.
- [ ] Support review and correction of ambiguous information.
- [ ] Ground Ask Carey responses in recorded family updates.
- [ ] Improve handling of dates, responsibilities, and contextual references.
- [ ] Add clear explanations when information is unavailable or uncertain.

### Phase 4 — Coordination and Reminders

- [ ] Introduce reliable deadline tracking.
- [ ] Implement configurable reminders.
- [ ] Improve the family handoff workflow.
- [ ] Track task ownership and completion.
- [ ] Provide clear confirmation and correction flows.

### Phase 5 — Privacy, Accessibility, and Reliability

- [ ] Strengthen privacy and access controls.
- [ ] Define appropriate data retention and deletion policies.
- [ ] Improve keyboard and screen-reader accessibility.
- [ ] Validate contrast and responsive behavior.
- [ ] Add automated tests for critical workflows.
- [ ] Prepare deployment monitoring and operational safeguards.

*Roadmap items describe development goals, not necessarily existing functionality.*

---

## 🔐 Privacy and Safety

Carey is intended to support care coordination, not replace professional medical care.

The application must not be treated as a medical diagnostic system, an emergency response service, or a substitute for advice from qualified healthcare professionals.

Important principles for development include:

- Protecting sensitive family information.
- Restricting access to authorized family members.
- Avoiding unsupported medical conclusions.
- Making uncertainty visible.
- Preserving the distinction between a recorded update and a verified fact.
- Avoiding misleading claims about monitoring, reminders, or synchronization.

The current prototype uses synthetic demonstration data and browser-local storage. It does not, by itself, provide production-grade multi-user synchronization or live monitoring.

---

## 🤝 Contributing

Contributions that improve Carey's accessibility, usability, reliability, and maintainability are welcome.

Before proposing significant changes:

1. Review the existing implementation.
2. Preserve established behavior unless a change is explicitly intended.
3. Keep components consistent with the design system.
4. Avoid introducing unnecessary dependencies.
5. Test changes against the existing workflows.
6. Document any new environment variables or setup requirements.

For substantial changes, open an issue or discuss the proposed approach before submitting a pull request.

---

## 📌 Project Status

Carey is an evolving prototype focused on simplifying family caregiving coordination.

The current priority is to refine the user experience, validate the core workflows, and establish a reliable foundation for backend development.

Features and integrations may change as the project evolves.

---

## ❤️ The Vision

Caregiving should not depend on one person remembering every appointment, every medicine refill, and every conversation.

Families deserve a better way to stay informed and share responsibility.

Carey aims to make everyday care easier to coordinate, easier to understand, and easier to share.

**Because caring for someone should bring families together, not leave them chasing information.**

---

<div align="center">

### Carey — Your family's shared memory for care.

*Less confusion. Better coordination. More meaningful care.*

</div>

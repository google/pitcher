# Pitcher

**Pitch Your Ideas Like a Pitcher**: a lightweight, code-first, glassmorphic presentation framework built on [Lit 3](https://lit.dev/), TypeScript, and modern web standards.

This is not an officially supported Google product.

## Key Capabilities

- **1 Slide = 1 TypeScript File:** Author slides as clean, modular TypeScript and Lit components with full Git history, code review, and AI agent maintainability.
- **Zero-Backend Dual-Tab Presenter Sync:** Share clean slides in one browser tab while viewing private full-screen speaker notes, pacing timers, and upcoming slide previews in another tab via the browser's `BroadcastChannel` API.
- **Instant Spotlight Search (`/`):** Zero-latency client-side keyword and token indexing across slide titles, categories, presenter notes, and code snippets with sub-millisecond response time and zero network calls.
- **Native SVG Architecture & Sequence Diagrams (`<pitch-diagram>`):** Render glassmorphic architecture diagrams with animated photon packets directly from declarative JSON or Mermaid syntax.
- **Syntax-Highlighted Code Blocks (`<pitch-code>`):** Built-in dark terminal code blocks with line numbers, copy-to-clipboard, and multi-language highlighting.
- **Hardware-Accelerated Ambient Visuals (`<pitch-ambient-visualizer>`):** Smooth particle swarms with automatic zero-CPU idle sleep.

## Quickstart

```bash
# Install dependencies
npm install

# Start local development server with hot reload
npm run dev

# Build production static bundle (dist/site)
npm run build

# Build npm library bundle and declarations (dist/lib + dist/styles)
npm run build:lib
```

## Project Structure

```text
pitcher/
├── core/
│   ├── components/   # Lit UI components (top bar, search dialog, diagrams, code blocks, logo)
│   ├── engine/       # Deck orchestrator, keyboard controller, router, BroadcastChannel sync
│   └── styles/       # Theme custom properties, glassmorphic surfaces, and transitions
├── examples/
│   └── pitcher/      # Interactive 10-slide showcase presentation about Pitcher
├── LICENSE           # Apache License 2.0
├── CONTRIBUTING.md   # Contributor License Agreement & PR guidelines
├── SECURITY.md       # Vulnerability reporting guidelines
└── CODE_OF_CONDUCT.md
```

## Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request. All contributors must sign the Google Contributor License Agreement (CLA).

## Security & Vulnerability Reporting

Eligibility for the [Google Open Source Software Vulnerability Rewards Program](https://bughunters.google.com/open-source-security) is determined by the [Google Open Source Software Vulnerability Reward Program Rules](https://bughunters.google.com/about/rules/open-source/google-open-source-software-vulnerability-reward-program-rules).

## License

Apache License 2.0. See [LICENSE](LICENSE) for full details.

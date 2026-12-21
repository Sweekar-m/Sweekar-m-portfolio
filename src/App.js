import React, { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail, Menu, Sparkles, Terminal, X } from "lucide-react";
import FlappyBirdGame from "./FlappyBirdGame";
import "./App.css";

const skills = {
  "CORE": ["Python", "JavaScript", "C", "AsyncIO", "SQL"],
  "LLM SYSTEMS": ["RAG", "Agents", "Tool Calling", "Prompt Engineering", "OpenRouter", "Gemini"],
  "BACKEND": ["FastAPI", "Flask", "WebSockets", "JWT", "Supabase / PostgreSQL", "Redis"],
  "AI / VISION": ["PyTorch", "TensorFlow", "OpenCV", "FasterWhisper", "OCR", "NLP"],
  "SHIP": ["Git", "Linux", "Vercel", "Prometheus", "Swagger", "PyQt5 / 6"],
};

const projects = [
  {
    title: "Personal AI Developer Knowledge Base",
    code: "KB-01",
    signal: "MEMORY",
    tech: ["Python", "SQLite", "Vector Search", "Nemotron"],
    points: [
      "Local-first AI developer assistant indexing source code, docs, and persistent conversation history.",
      "Hybrid retrieval combines keyword, semantic/vector search, and metadata filtering.",
      "A context engine merges code, prior conversations, and project knowledge before inference.",
      "Incremental file hashing avoids re-indexing unchanged files.",
    ],
  },
  {
    title: "SoulOS — Multi-LLM Desktop AI Assistant",
    code: "OS-02",
    signal: "AGENT",
    tech: ["Python", "PyQt5", "Flask", "OpenRouter"],
    points: [
      "Desktop AI assistant with multi-model routing, tool execution, and persistent session memory.",
      "Custom intent-routing pipeline handling 200+ categorized user actions.",
      "Dynamic model selection with real-time frontend/backend communication.",
      "QR-based remote connectivity for cross-device interaction.",
    ],
  },
  {
    title: "AI Portfolio Assistant",
    code: "RAG-03",
    signal: "VOICE",
    tech: ["Python", "Flask", "RAG", "Whisper"],
    points: [
      "Real-time voice and text interaction assistant.",
      "RAG pipeline for document ingestion, semantic retrieval, and contextual responses.",
      "Streaming responses and conversational querying through Flask APIs.",
    ],
  },
  {
    title: "Stealth Multimodal Assistant",
    code: "MM-04",
    signal: "VISION",
    tech: ["Python", "FasterWhisper", "OCR", "WebSockets"],
    points: [
      "Background AI assistant combining real-time speech transcription with OCR-based screen understanding.",
      "VAD audio processing with real-time WebSocket streaming.",
      "Context-aware routing across multiple interaction modes.",
    ],
  },
  {
    title: "SlideNova — AI Presentation Generator",
    code: "GEN-05",
    signal: "CREATE",
    tech: ["Python", "Gemini", "PyQt6"],
    points: [
      "Desktop app generating structured PowerPoint presentations from natural-language prompts.",
      "Multiple slide themes and an automated end-to-end generation workflow.",
      "Packaged for standalone desktop distribution.",
    ],
  },
];

const sections = ["ABOUT", "STACK", "EXPERIENCE", "WORK", "LAB", "EDUCATION", "CONTACT"];
const systemLines = [
  "retrieving project memory…",
  "routing intent → builder",
  "tool call: ship(product)",
  "context window: persistent",
  "status: learning in public",
];

export default function App() {
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [systemLine, setSystemLine] = useState(0);
  const [cursor, setCursor] = useState({ x: 50, y: 30 });

  useEffect(() => {
    const timer = window.setInterval(() => setSystemLine((v) => (v + 1) % systemLines.length), 2200);
    const move = (event) => {
      setCursor({
        x: Math.round((event.clientX / window.innerWidth) * 100),
        y: Math.round((event.clientY / window.innerHeight) * 100),
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const now = useMemo(() => new Date().getFullYear(), []);

  const scrollTo = (label) => {
    document.getElementById(label.toLowerCase())?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div className="site" style={{ "--mx": `${cursor.x}%`, "--my": `${cursor.y}%` }}>
      <div className="noise" aria-hidden="true" />
      <div className="cursor-aura" aria-hidden="true" />

      <header className="nav">
        <button className="wordmark" onClick={() => scrollTo("home")} aria-label="Back to home">
          <span className="wordmark-mark">S/</span>
          <span>SWEEKAR.M</span>
        </button>

        <div className="system-status"><i /> SYSTEM ONLINE</div>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          {sections.map((item) => <button key={item} onClick={() => scrollTo(item)}>{item}</button>)}
          <a className="contact-nav" href="mailto:sweekar.m.work@gmail.com">PING ME <ArrowUpRight size={14} /></a>
        </nav>

        <button className="mobile-nav" onClick={() => setMenuOpen((v) => !v)} aria-label="Toggle navigation">
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </header>

      <main>
        <section id="home" className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-index">00 / ENTRY_NODE</div>

          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="prompt-sign">&gt;_</span>
              <span>AI SOFTWARE ENGINEER / BUILDER</span>
            </div>

            <h1>
              I build software
              <span className="hero-glitch" data-text="that thinks.">that thinks.</span>
            </h1>

            <p className="hero-lead">
              LLM systems, agents, retrieval, backend infrastructure and weird experiments —
              engineered into products people can actually use.
            </p>

            <div className="hero-actions">
              <button className="signal-button" onClick={() => scrollTo("work")}>
                <span>ENTER WORK INDEX</span><ArrowDownRight size={17} />
              </button>
              <a className="ghost-link" href="mailto:sweekar.m.work@gmail.com">OPEN CHANNEL <Mail size={15} /></a>
            </div>
          </div>

          <aside className="ai-console" aria-label="AI system status">
            <div className="console-head">
              <span><Terminal size={14} /> SWEK-01</span>
              <span className="console-dots"><i /><i /><i /></span>
            </div>
            <div className="console-body">
              <p><b>MODEL</b><span>builder / experimental</span></p>
              <p><b>FOCUS</b><span>LLMs + backend systems</span></p>
              <p><b>LOCATION</b><span>Bengaluru, IN</span></p>
              <div className="console-divider" />
              <div className="console-stream"><span>$</span> {systemLines[systemLine]}<i /></div>
            </div>
          </aside>

          <div className="hero-orbit" aria-hidden="true">
            <span>RAG</span><span>TOOLS</span><span>AGENTS</span><span>ASYNC</span>
            <div className="orbit-core"><Sparkles size={28} /></div>
          </div>

          <div className="hero-meta">
            <span>SCROLL / EXPLORE THE SYSTEM</span>
            <span>AVAILABLE FOR INTERESTING PROBLEMS</span>
          </div>
        </section>

        <section id="about" className="section">
          <div className="section-rail">
            <span>01</span><span>IDENTITY</span><span className="rail-line" />
          </div>
          <div className="about-layout">
            <div className="statement">
              Not an “AI guy.”<br />
              A software engineer who uses <em>AI as a material.</em>
            </div>
            <div className="about-copy">
              <p>I work where AI systems meet production software: retrieval, agents, APIs, async services, streaming, authentication, observability and the unglamorous plumbing that makes ambitious ideas survive contact with users.</p>
              <div className="micro-terminal">
                <span>current_mode</span>
                <strong>BUILD → BREAK → LEARN → SHIP</strong>
              </div>
            </div>
          </div>
        </section>

        <section id="stack" className="section stack-section">
          <div className="section-rail">
            <span>02</span><span>CAPABILITIES</span><span className="rail-line" />
          </div>
          <div className="stack-intro">
            <h2>My toolchain is a <span>routing graph</span>, not a badge wall.</h2>
            <p>I choose the boring thing when it works. I reach for the weird thing when it earns its complexity.</p>
          </div>
          <div className="skill-map">
            {Object.entries(skills).map(([group, items], index) => (
              <div className="skill-node" key={group}>
                <div className="node-index">0{index + 1}</div>
                <h3>{group}</h3>
                <div>{items.map((item) => <span key={item}>{item}</span>)}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="experience" className="section">
          <div className="section-rail">
            <span>03</span><span>FIELD LOG</span><span className="rail-line" />
          </div>
          <div className="experience-shell">
            <div className="experience-side">
              <span className="live-pill"><i /> ACTIVE NODE</span>
              <p>2026 — PRESENT</p>
            </div>
            <div className="experience-main">
              <p className="eyebrow">BACKEND ENGINEER INTERN / CYBERARC MSP · CARCMAIL</p>
              <h2>Making backend systems less fragile.</h2>
              <div className="experience-tech">PYTHON / FASTAPI / SUPABASE / JWT / PROMETHEUS / ASYNCIO</div>
              <div className="experience-grid">
                <p><span>01</span>Refactored a monolith into a feature-first architecture spanning 10+ domain modules.</p>
                <p><span>02</span>Improved authentication reliability and asynchronous request handling.</p>
                <p><span>03</span>Added Prometheus-compatible metrics for latency, errors and service health.</p>
                <p><span>04</span>Validated APIs and shipped production-ready changes through collaborative Git workflows.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="work" className="section work-section">
          <div className="section-rail">
            <span>04</span><span>WORK INDEX</span><span className="rail-line" />
          </div>

          <div className="work-head">
            <h2>Selected systems.</h2>
            <p>Click a record to inspect its internal logic.</p>
          </div>

          <div className="project-list">
            {projects.map((project, index) => (
              <button className="project-row" key={project.title} onClick={() => setSelected(project)}>
                <span className="project-code">{project.code}</span>
                <div className="project-main">
                  <span className="project-signal">{project.signal}</span>
                  <h3>{project.title}</h3>
                  <p>{project.points[0]}</p>
                </div>
                <div className="project-side">
                  <span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
                  <span className="open-project">INSPECT <ArrowUpRight size={17} /></span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="lab" className="section lab-section">
          <div className="section-rail">
            <span>05</span><span>PLAYGROUND</span><span className="rail-line" />
          </div>
          <div className="lab-head">
            <div>
              <p className="eyebrow">SANDBOX / NO PRODUCT REQUIREMENTS</p>
              <h2>Neural Flight.</h2>
            </div>
            <p>A tiny game because portfolios should prove there is a human behind the system.</p>
          </div>
          <FlappyBirdGame />
        </section>

        <section id="education" className="section education-section">
          <div className="section-rail">
            <span>06</span><span>TRAINING DATA</span><span className="rail-line" />
          </div>
          <div className="education-list">
            <div className="education-row">
              <span>2022 — 2025</span>
              <div><small>FOUNDATION_01</small><h2>Bachelor of Computer Applications</h2><p>SDM College, Ujire · CGPA 8.0</p></div>
            </div>
            <div className="education-row">
              <span>2025 — 2027</span>
              <div><small>FOUNDATION_02</small><h2>Master of Computer Applications</h2><p>PES University</p></div>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div className="contact-scanline" aria-hidden="true" />
          <p className="eyebrow">07 / OPEN CHANNEL</p>
          <h2>Have a difficult<br />problem?</h2>
          <a className="contact-mail" href="mailto:sweekar.m.work@gmail.com">
            <span>sweekar.m.work@gmail.com</span><ArrowUpRight size={28} />
          </a>

          <div className="contact-footer">
            <span>© {now} SWEEKAR M / HUMAN-MADE WITH MACHINE ASSISTANCE</span>
            <div>
              <a href="https://github.com/Sweekar-m" target="_blank" rel="noreferrer"><Github size={16} /> GITHUB</a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer"><Linkedin size={16} /> LINKEDIN</a>
            </div>
          </div>
        </section>
      </main>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)} aria-label="Close project"><X size={18} /></button>
            <div className="modal-code">{selected.code} / {selected.signal}</div>
            <p className="eyebrow">SYSTEM DOSSIER</p>
            <h2>{selected.title}</h2>
            <div className="modal-tech">{selected.tech.map((item) => <span key={item}>{item}</span>)}</div>
            <div className="modal-points">{selected.points.map((point, index) => <p key={point}><span>0{index + 1}</span>{point}</p>)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

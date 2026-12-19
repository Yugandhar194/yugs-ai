"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Activity, ArrowRight, ArrowUp, Atom, BrainCircuit, CheckCircle2, CircleDot,
  Command, Cpu, FileSearch, GitBranch, Layers3, LoaderCircle, Orbit, Radar,
  ShieldCheck, Sparkles, Workflow, Zap
} from "lucide-react";

type AgentArtifact = { name: string; kind: "code" | "data" | "image"; language?: string; content: string };
type RunResult = {
  id: string;
  objective: string;
  response: string;
  createdAt: string;
  intent: string;
  plan: string[];
  artifacts: AgentArtifact[];
  verified: boolean;
};

const objectives = [
  { icon: FileSearch, title: "Research a topic", prompt: "Research the key considerations for building a reliable AI agent and give me a structured brief." },
  { icon: Workflow, title: "Plan a project", prompt: "Help me turn my next software project into a practical, sequenced execution plan." },
  { icon: GitBranch, title: "Review an idea", prompt: "Review my idea, identify risks and assumptions, and recommend the next steps." },
];

export function AgenticWorkspace() {
  const [launching, setLaunching] = useState(true);
  const [progress, setProgress] = useState(0);
  const [objective, setObjective] = useState("");
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const started = Date.now();
    const duration = 2800;
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - started) / duration) * 100));
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setLaunching(false), 280);
      }
    }, 24);
    return () => window.clearInterval(timer);
  }, []);

  async function startObjective(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = objective.trim();
    if (!prompt || running) return;
    setRunning(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt }] }),
      });
      const body = await response.json().catch(() => null) as ({
        intent?: string;
        plan?: string[];
        response?: string;
        artifacts?: AgentArtifact[];
        verified?: boolean;
        error?: string;
      } | null);
      if (!response.ok) {
        throw new Error(body?.error || "The agent could not process this objective.");
      }
      setResult({
        id: crypto.randomUUID(),
        objective: prompt,
        response: body?.response || "",
        createdAt: new Date().toLocaleTimeString(),
        intent: body?.intent || "general",
        plan: body?.plan || [],
        artifacts: body?.artifacts || [],
        verified: Boolean(body?.verified),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setRunning(false);
    }
  }

  if (launching) {
    return (
      <main className="launch-screen">
        <div className="launch-grid" />
        <div className="launch-center">
          <div className="launch-emblem"><span /></div>
          <div className="launch-kicker">PERSONAL UNIVERSAL INTELLIGENCE</div>
          <h1 className="launch-wordmark">YUGS <span>AI</span></h1>
          <p className="launch-subtitle">INITIALIZING YOUR INTELLIGENCE SYSTEM</p>
          <div className="launch-progress-meta"><span>SYSTEM BOOT</span><strong>{progress}%</strong></div>
          <div className="launch-track"><div className="launch-fill" style={{ width: progress + "%" }} /></div>
          <div className="launch-foot"><span><i /> SECURE SESSION</span><span>CORE INITIALIZATION</span></div>
        </div>
        <div className="launch-corner launch-corner--left">YUGS AI / CORE 01</div>
        <div className="launch-corner launch-corner--right">ESTABLISHING INTERFACE</div>
      </main>
    );
  }

  return (
    <main className="agent-shell">
      <aside className="agent-sidebar">
        <a className="agent-brand" href="/" aria-label="Yugs AI home">
          <span className="agent-mark"><span /></span>
          <span>YUGS <b>AI</b></span>
        </a>
        <div className="sidebar-status"><i /> SYSTEM ONLINE <span>V0.2</span></div>
        <div className="nav-label">COMMAND</div>
        <div className="nav-item nav-item--active"><Command size={16} /> Mission control</div>
        <div className="nav-item nav-item--muted"><Activity size={16} /> Activity log <em>SOON</em></div>
        <div className="nav-item nav-item--muted"><Layers3 size={16} /> Workspaces <em>SOON</em></div>
        <div className="nav-label nav-label--cap">INTELLIGENCE</div>
        <div className="capability-mini"><BrainCircuit size={15} /><span>Reasoning core</span><i /></div>
        <div className="capability-mini"><Radar size={15} /><span>Research systems</span><i className="dim" /></div>
        <div className="capability-mini"><Workflow size={15} /><span>Task orchestration</span><i className="dim" /></div>
        <div className="sidebar-bottom">
          <div className="sidebar-user-icon">Y</div>
          <div><strong>Personal workspace</strong><small>Local session · Not synced</small></div>
          <ShieldCheck size={16} />
        </div>
      </aside>

      <section className="agent-main">
        <header className="agent-topbar">
          <div><span className="topbar-overline">MISSION CONTROL</span><strong>Agentic workspace</strong></div>
          <div className="topbar-right"><span className="runtime-chip"><i /> CORE READY</span><span className="topbar-date">PERSONAL INTELLIGENCE SYSTEM</span></div>
        </header>

        <div className="agent-content">
          <section className="agent-welcome">
            <div className="welcome-orbit"><div className="orbit-ring orbit-ring--one" /><div className="orbit-ring orbit-ring--two" /><div className="orbit-core"><span /></div><div className="orbit-node" /></div>
            <div className="welcome-copy">
              <div className="eyebrow"><span /> YOUR SYSTEM IS READY</div>
              <h1>Think beyond.<br /><span>Make it happen.</span></h1>
              <p>Give Yugs AI an objective. It will help break down the problem, reason through options and shape a path forward.</p>
            </div>
          </section>

          <section className="objective-panel">
            <div className="panel-heading"><div><span className="panel-index">01 / OBJECTIVE</span><h2>What are we working on?</h2></div><span className="panel-state"><CircleDot size={13} /> AWAITING INPUT</span></div>
            <form className="objective-composer" onSubmit={startObjective}>
              <textarea value={objective} onChange={(event) => setObjective(event.target.value)} placeholder="Describe the outcome you want to achieve..." rows={3} maxLength={6000} aria-label="Describe your objective" />
              <div className="objective-footer"><span>BE CLEAR ABOUT THE OUTCOME · SHIFT + ENTER FOR NEW LINE</span><button type="submit" disabled={!objective.trim() || running}>{running ? <LoaderCircle className="spin" size={17} /> : <>START TASK <ArrowUp size={17} /></>}</button></div>
            </form>
            <div className="objective-examples"><span>QUICK START</span>{objectives.map((item) => <button key={item.title} onClick={() => setObjective(item.prompt)}><item.icon size={14} />{item.title}<ArrowRight size={13} /></button>)}</div>
          </section>

          <div className="workspace-grid">
            <section className="workspace-panel">
              <div className="section-heading"><div><span className="panel-index">02 / EXECUTION</span><h3>Mission activity</h3></div><span className="idle-tag"><i /> IDLE</span></div>
              {running ? <div className="activity-line"><LoaderCircle className="spin" size={16} /><div><strong>Processing your objective</strong><small>Generating an initial analysis with the reasoning model</small></div></div> : result ? <div className="activity-line"><CheckCircle2 size={16} /><div><strong>Initial analysis received</strong><small>{result.createdAt} · {result.objective}</small></div></div> : <div className="empty-activity"><div className="empty-activity-icon"><Orbit size={20} /></div><strong>No active mission</strong><p>Your task timeline will appear here when you submit an objective.</p></div>}
              {error && <div className="agent-error" role="alert">{error}</div>}
            </section>
            <section className="workspace-panel systems-panel">
              <div className="section-heading"><div><span className="panel-index">03 / SYSTEMS</span><h3>Core capabilities</h3></div><Cpu size={17} /></div>
              <div className="system-row"><BrainCircuit size={16} /><span>Reasoning engine</span><b className="system-live">READY</b></div>
              <div className="system-row"><Zap size={16} /><span>Claude connection</span><b className="system-live">CONFIGURED*</b></div>
              <div className="system-row"><GitBranch size={16} /><span>External tool execution</span><b className="system-pending">NOT CONNECTED</b></div>
              <div className="system-row"><ShieldCheck size={16} /><span>Action approvals</span><b className="system-pending">NEXT PHASE</b></div>
              <p className="systems-note">*Provider availability is confirmed only when a request succeeds. Tool execution and approval workflows are not active yet.</p>
            </section>
          </div>

          {result && (
            <section className="result-panel">
              <div className="section-heading">
                <div><span className="panel-index">MISSION OUTPUT</span><h3>Agent response</h3></div>
                <span className="result-label"><Sparkles size={13} /> {result.intent.toUpperCase()} · {result.verified ? "READY" : "MODEL OUTPUT"}</span>
              </div>
              <div className="result-objective">{result.objective}</div>
              {result.plan.length > 0 && (
                <div className="agent-plan">
                  {result.plan.map((step, index) => (
                    <div key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}<CheckCircle2 size={13} /></div>
                  ))}
                </div>
              )}
              <div className="result-text">{result.response}</div>
              {result.artifacts.length > 0 && (
                <div className="artifact-grid">
                  {result.artifacts.map((artifact) => (
                    <article className="artifact-card" key={artifact.name}>
                      <div className="artifact-heading"><strong>{artifact.name}</strong><span>{artifact.kind}</span></div>
                      {artifact.kind === "image" ? (
                        <img
                          className="artifact-image"
                          src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(artifact.content)}`}
                          alt="Generated SVG deliverable"
                        />
                      ) : (
                        <pre>{artifact.content}</pre>
                      )}
                      <a
                        className="artifact-download"
                        href={`data:${artifact.kind === "image" ? "image/svg+xml" : "text/plain"};charset=utf-8,${encodeURIComponent(artifact.content)}`}
                        download={artifact.name}
                      >DOWNLOAD {artifact.name}</a>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
          <footer className="agent-footer"><span>YUGS AI <b>·</b> PERSONAL UNIVERSAL INTELLIGENCE</span><span>AI OUTPUT MAY REQUIRE HUMAN VERIFICATION</span></footer>
        </div>
      </section>
    </main>
  );
}

import React, { useState, useRef, useEffect } from "react";
import { Terminal, Trash2, Send } from "lucide-react";
import { LogEntry } from "../types";

interface TerminalLogsProps {
  logs: LogEntry[];
  onClearLogs: () => void;
  onExecuteCommand: (command: string) => void;
}

export default function TerminalLogs({ logs, onClearLogs, onExecuteCommand }: TerminalLogsProps) {
  const [commandInput, setCommandInput] = useState("");
  const endOfLogsRef = useRef<HTMLDivElement>(null);

  // Auto scroll terminal to bottom
  useEffect(() => {
    endOfLogsRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    onExecuteCommand(commandInput);
    setCommandInput("");
  };

  return (
    <div className="rounded-2xl border border-white/5 bg-black/60 backdrop-blur-md overflow-hidden flex flex-col h-[280px]">
      
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/2">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Terminal className="w-4 h-4 text-[#4cd7f6]" />
          <span>VISION_CORE_CONSOLE // TERMINAL_REPORTS</span>
        </div>
        <button
          onClick={onClearLogs}
          className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-colors"
          title="Clear Terminal Cache Buffer"
          id="btn-clear-terminal"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Terminal Output Log List */}
      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed space-y-2 select-text">
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2">
            <span className="text-slate-500 text-[10px] select-none pt-0.5">[{log.timestamp}]</span>
            <span 
              className={`text-[9px] font-bold px-1.5 py-0.5 rounded leading-none text-slate-950 inline-block uppercase select-none`}
              style={{
                backgroundColor: 
                  log.level === "success" 
                    ? "#31f483" 
                    : log.level === "warning" 
                      ? "#ffd043" 
                      : log.level === "error" 
                        ? "#ff7676" 
                        : "#4cd7f6"
              }}
            >
              {log.category}
            </span>
            <span className="text-slate-300 break-words flex-1">
              {log.message}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-slate-600 italic text-center py-8">
            Console feed empty. Send high-performance inference checks below.
          </div>
        )}
        <div ref={endOfLogsRef} />
      </div>

      {/* Terminal Interactive Input Form */}
      <form onSubmit={handleSubmit} className="border-t border-white/5 flex bg-black/80">
        <span className="pl-4 pr-1 py-2 text-[#4cd7f6] font-mono text-xs select-none">
          visionos_pro:~$
        </span>
        <input
          type="text"
          value={commandInput}
          onChange={(e) => setCommandInput(e.target.value)}
          placeholder="Enter shell commands... e.g. /clear, /list, /status, /help"
          className="flex-1 bg-transparent border-none text-slate-200 focus:outline-none focus:ring-0 font-mono text-xs py-2 px-1"
          id="terminal-cmd-input"
        />
        <button
          type="submit"
          className="px-3.5 py-2 text-[#4cd7f6] hover:text-white hover:bg-[#4cd7f6]/10 transition-colors"
          title="Execute Command Pipeline"
          id="btn-send-command"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}

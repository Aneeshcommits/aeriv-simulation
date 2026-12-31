npm install lucide-react

import React, { useState, useEffect, useRef } from "react";
import {
  Activity, Wifi, WifiOff, BatteryCharging, Zap,
  Waves, Fish, AlertTriangle, ShieldCheck, Power,
  Smartphone, Cloud, Sun, Moon, Radio, Droplets,
  Gauge, Settings2, Play, RotateCcw, Signal,
  ThermometerSun, ArrowRight, Volume2, CheckCircle2
} from "lucide-react";

import "./App.css";

export default function App() {
  const [doLevel, setDoLevel] = useState(6.5);
  const [clouds, setClouds] = useState(10);
  const [night, setNight] = useState(false);
  const [pump, setPump] = useState(false);
  const [autoProtect, setAutoProtect] = useState(true);
  const [skipFeed, setSkipFeed] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [command, setCommand] = useState(false);
  const [event, setEvent] = useState("System operating normally");
  const [logs, setLogs] = useState([
    "Aeriv system initialized",
    "4G connection established",
    "DO monitoring active"
  ]);

  const timeoutRef = useRef(null);
  const intervalRef = useRef(null);

  const critical = doLevel < 3.5;
  const warning = doLevel < 4.5;

  const risk = Math.max(0, Math.min(99, Math.round(
    (Math.max(0, 6.5 - doLevel) * 13) +
    clouds * 0.23 +
    (night ? 12 : 0) -
    (skipFeed ? 18 : 0) -
    (pump ? 35 : 0)
  )));

  const riskColor =
    risk >= 65 ? "#ef4444" :
    risk >= 35 ? "#eab308" : "#22c55e";

  const statusColor =
    critical ? "#ef4444" :
    warning ? "#eab308" : "#22c55e";

  const addLog = (message) => {
    setLogs(prev => [message, ...prev].slice(0, 5));
  };

  const sendCommand = (on, source = "Manual command") => {
    setCommand(true);
    setPump(on);
    setEvent(source);
    addLog(`${source}: Aerator ${on ? "ON" : "OFF"}`);

    setTimeout(() => setCommand(false), 2500);
  };

  // Auto-protection: two-second countdown
  useEffect(() => {
    if (autoProtect && critical && !pump) {
      setCountdown(2);

      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            sendCommand(true, "AUTO-PROTECT ACTIVATED");
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      timeoutRef.current = timer;
      return () => clearInterval(timer);
    }

    setCountdown(null);
  }, [autoProtect, critical, pump]);

  // Pump recovery: +0.2 mg/L per second
  useEffect(() => {
    if (!pump) return;

    const recovery = setInterval(() => {
      setDoLevel(prev => Math.min(6.0, +(prev + 0.2).toFixed(1)));
    }, 1000);

    return () => clearInterval(recovery);
  }, [pump]);

  // Simulated natural overnight oxygen decline
  useEffect(() => {
    if (pump) return;

    const decline = setInterval(() => {
      setDoLevel(prev => {
        if (prev <= 1) return 1;
        return Math.max(1, +(prev - (night ? 0.025 : 0.008)).toFixed(2));
      });
    }, 5000);

    return () => clearInterval(decline);
  }, [pump, night]);

  const normalPreset = () => {
    setDoLevel(6.5);
    setClouds(10);
    setNight(false);
    setPump(false);
    setCountdown(null);
    setEvent("Normal evening conditions");
    addLog("Normal Evening preset loaded");
  };

  const crashPreset = () => {
    setDoLevel(2.2);
    setClouds(85);
    setNight(true);
    setPump(false);
    setEvent("CRITICAL OXYGEN EVENT");
    addLog("CRITICAL: DO dropped to 2.2 mg/L");
  };

  const reset = () => {
    setDoLevel(6.5);
    setClouds(0);
    setNight(false);
    setPump(false);
    setAutoProtect(true);
    setSkipFeed(false);
    setCountdown(null);
    setEvent("Simulation reset");
    addLog("Simulation reset");
  };

  return (
    <div className="min-h-screen bg-[#07111c] text-slate-100 p-4 md:p-6">

      {/* HEADER */}
      <header className="max-w-[1600px] mx-auto flex flex-wrap justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center">
            <Waves className="text-cyan-400" size={28}/>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight">
              AERIV<span className="text-cyan-400">.</span>
            </h1>
            <p className="text-xs text-slate-400 tracking-[0.25em] uppercase">
              Smart Aquaculture Protection
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex gap-2 items-center rounded-xl px-4 py-2 bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"/>
            <span className="text-xs font-semibold text-emerald-400">
              SYSTEM ONLINE
            </span>
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Wifi size={15} className="text-cyan-400"/> 4G CONNECTED
          </div>
        </div>
      </header>

      {/* TOP METRICS */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Metric label="DISSOLVED OXYGEN" value={doLevel.toFixed(1)} unit="mg/L" icon={Droplets} color={statusColor}/>
        <Metric label="CRASH RISK" value={risk} unit="%" icon={Gauge} color={riskColor}/>
        <Metric label="AERATOR STATUS" value={pump ? "ON" : "OFF"} unit="MOTOR" icon={Zap} color={pump ? "#22c55e" : "#64748b"}/>
        <Metric label="PROTECTION MODE" value={autoProtect ? "ACTIVE" : "MANUAL"} unit="AERIV AI" icon={ShieldCheck} color="#38bdf8"/>
      </div>

      {/* MAIN THREE PANELS */}
      <main className="max-w-[1600px] mx-auto grid grid-cols-1 xl:grid-cols-[1.2fr_0.9fr_0.9fr] gap-4">

        {/* PANEL 1: POND */}
        <section className="panel">
          <PanelTitle number="01" title="LIVE POND ENVIRONMENT" subtitle="Animated aquaculture monitoring"/>
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs text-slate-400">POND SIMULATION • ZONE A</span>
            <span className={`text-xs font-bold ${critical ? "text-red-400" : "text-emerald-400"}`}>
              ● {critical ? "CRITICAL" : warning ? "WARNING" : "HEALTHY"}
            </span>
          </div>

          <Pond night={night} clouds={clouds} doLevel={doLevel} pump={pump}/>

          <div className="grid grid-cols-3 gap-2 mt-4">
            <MiniStat label="WATER" value={critical ? "STRESSED" : "NORMAL"}/>
            <MiniStat label="FISH ACTIVITY" value={critical ? "SURFACE" : "CALM"}/>
            <MiniStat label="AERATOR" value={pump ? "RUNNING" : "IDLE"}/>
          </div>

          <div className="mt-4 p-3 bg-slate-800/60 rounded-xl border border-slate-700">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-slate-400">OXYGEN LEVEL</span>
              <span className="font-bold" style={{color:statusColor}}>
                {doLevel.toFixed(1)} mg/L
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{width:`${doLevel/8*100}%`,background:statusColor}}/>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 mt-2">
              <span>1.0 LOW</span><span>4.5 SAFE TARGET</span><span>8.0</span>
            </div>
          </div>
        </section>

        {/* PANEL 2: HARDWARE */}
        <section className="panel">
          <PanelTitle number="02" title="AERIV SMART SWITCH" subtitle="IP65 weatherproof retrofit hardware"/>

          <div className="relative rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 border border-slate-500 p-5 shadow-2xl">
            <div className="absolute inset-2 border border-white/5 rounded-xl pointer-events-none"/>
            <div className="flex justify-between items-center mb-5">
              <div>
                <p className="text-[10px] text-cyan-300 tracking-widest">AERIV TECHNOLOGIES</p>
                <h3 className="text-xl font-black">CONTROL UNIT</h3>
              </div>
              <Settings2 size={26} className="text-slate-400"/>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-5">
              <Led label="POWER" color="green" active/>
              <Led label="4G SIGNAL" color="blue" active/>
              <Led label="RELAY" color={pump ? "green" : "red"} active={pump}/>
            </div>

            <div className="bg-black/70 rounded-xl p-4 border border-cyan-900/70 font-mono">
              <div className="text-[10px] text-cyan-500 mb-3 tracking-widest">LIVE TELEMETRY</div>
              <div className="flex justify-between text-xs mb-3">
                <span className="text-slate-400">4G:</span>
                <span className="text-emerald-400">CONNECTED</span>
              </div>
              <div className="flex justify-between text-xs mb-3">
                <span className="text-slate-400">RELAY:</span>
                <span className={pump ? "text-emerald-400" : "text-red-400"}>
                  {pump ? "CLOSED" : "OPEN"}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">MOTOR DRAW:</span>
                <span className="text-cyan-300">{pump ? "4.2A" : "0.0A"}</span>
              </div>
              <div className="mt-4 border-t border-slate-700 pt-3 flex justify-between">
                <span className="text-[10px] text-slate-500">DEVICE ID: ARV-001</span>
                <span className="text-[10px] text-emerald-400">● ACTIVE</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
              <Power size={14}/> IP65 ENCLOSURE • RELAY CONTROL
            </div>
          </div>

          {/* Signal flow */}
          <div className="mt-5">
            <p className="text-xs text-slate-400 mb-3 font-bold tracking-wider">COMMAND TRANSMISSION</p>
            <div className="flex items-center justify-between gap-1">
              <SignalNode icon={Smartphone} label="PHONE" active={command}/>
              <div className={`signal-line ${command ? "signal-active" : ""}`}/>
              <SignalNode icon={Settings2} label="SWITCH" active={command}/>
              <div className={`signal-line ${command ? "signal-active" : ""}`}/>
              <SignalNode icon={Waves} label="POND" active={command}/>
            </div>
            <p className="text-center text-[11px] text-slate-500 mt-3">
              {command ? "⚡ Command transmitted successfully" : "Waiting for control command..."}
            </p>
          </div>

          <div className="mt-4 rounded-xl bg-slate-800/60 border border-slate-700 p-3">
            <div className="text-xs text-slate-400 mb-2">LAST SYSTEM EVENT</div>
            <div className="text-sm font-semibold">{event}</div>
          </div>
        </section>

        {/* PANEL 3: PHONE */}
        <section className="panel">
          <PanelTitle number="03" title="FARMER'S SMARTPHONE" subtitle="Aeriv mobile monitoring interface"/>

          <div className="mx-auto max-w-[340px] rounded-[35px] border-[6px] border-slate-700 bg-[#0b1421] shadow-2xl overflow-hidden">
            <div className="h-7 bg-slate-700 rounded-b-2xl w-28 mx-auto"/>
            <div className="px-4 pb-5 pt-3">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <div className="text-lg font-black">aeriv<span className="text-cyan-400">.</span></div>
                  <div className="text-[10px] text-slate-500">Pond monitoring dashboard</div>
                </div>
                <div className="w-9 h-9 bg-cyan-500/15 rounded-full flex items-center justify-center">
                  <Fish size={18} className="text-cyan-400"/>
                </div>
              </div>

              {critical && (
                <div className="critical-banner p-3 rounded-xl border border-red-500/60 bg-red-500/15 mb-4">
                  <div className="flex items-center gap-2 text-red-400 text-xs font-black mb-2">
                    <AlertTriangle size={16}/> CRITICAL OXYGEN ALERT
                    <Volume2 size={15} className="ml-auto animate-pulse"/>
                  </div>
                  <p className="text-xs leading-relaxed font-semibold text-red-200">
                    সতর্কতা! পুকুরে অক্সিজেন কমে গেছে! এয়ারেটর চালু হচ্ছে...
                  </p>
                  <p className="text-[10px] text-red-300 mt-2">
                    Warning: Low Oxygen! Starting Aerator
                  </p>
                  <div className="flex gap-1 mt-3 items-center">
                    {[1,2,3,4,5,6,7].map(n=><div key={n} className="wave-bar"/>)}
                    <span className="text-[9px] ml-2 text-red-300">AUDIO ALERT</span>
                  </div>
                </div>
              )}

              <div className="rounded-2xl p-4 bg-slate-800/70 border border-slate-700 mb-3">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs text-slate-400">LIVE DISSOLVED OXYGEN</span>
                  <Activity size={16} className="text-cyan-400"/>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black tracking-tight" style={{color:statusColor}}>
                    {doLevel.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400">mg/L</span>
                </div>
                <div className="mt-3 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{width:`${doLevel/8*100}%`,background:statusColor}}/>
                </div>
                <div className="mt-2 text-[10px] font-bold" style={{color:statusColor}}>
                  {critical ? "DANGER: OXYGEN CRITICALLY LOW" : warning ? "WARNING: OXYGEN DECLINING" : "OXYGEN LEVEL NORMAL"}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-800/70 border border-slate-700 p-4 mb-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-slate-400">PREDICTED CRASH RISK</span>
                  <span className="text-lg font-black" style={{color:riskColor}}>{risk}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{width:`${risk}%`,background:riskColor}}/>
                </div>
                <div className="text-[10px] text-slate-500 mt-2">
                  {skipFeed ? "Feed skipped: predicted risk reduced" : "Based on oxygen, weather and time"}
                </div>
              </div>

              {/* Auto protection */}
              <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-3 mb-3">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold">AUTO-PROTECT MODE</p>
                    <p className="text-[10px] text-slate-500">Automatic low-oxygen response</p>
                  </div>
                  <Toggle value={autoProtect} onChange={setAutoProtect}/>
                </div>
                {countdown !== null && (
                  <div className="text-xs text-amber-400 mt-3 animate-pulse font-bold">
                    ⚠ AUTO ACTIVATION IN {countdown} SECONDS
                  </div>
                )}
              </div>

              {/* Manual pump */}
              <button
                onClick={() => sendCommand(!pump, "FARMER MANUAL COMMAND")}
                className={`w-full rounded-xl py-4 font-black text-sm transition-all active:scale-95 flex justify-center gap-2 items-center ${
                  pump ? "bg-red-500/15 border border-red-500 text-red-400" :
                  "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                }`}>
                <Power size={17}/>
                {pump ? "TURN PUMP OFF" : "TURN PUMP ON"}
              </button>

              {/* What if */}
              <div className="mt-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs font-bold">WHAT-IF SIMULATION</p>
                    <p className="text-[10px] text-slate-500">Skip tonight's fish feeding</p>
                  </div>
                  <Toggle value={skipFeed} onChange={setSkipFeed}/>
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] text-slate-500 mt-4">
                <span>4G CONNECTED</span>
                <span>DEVICE ARV-001</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* DEMO CONTROL BAR */}
      <section className="max-w-[1600px] mx-auto mt-5 panel">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <div>
            <h2 className="font-black text-lg">JUDGE DEMONSTRATION CONSOLE</h2>
            <p className="text-xs text-slate-400">Manually manipulate pond conditions and observe Aeriv's response</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={normalPreset} className="preset-btn">
              <Sun size={14}/> Normal Evening
            </button>
            <button onClick={crashPreset} className="preset-btn danger">
              <AlertTriangle size={14}/> 3:30 AM Crash!
            </button>
            <button onClick={reset} className="preset-btn">
              <RotateCcw size={14}/> Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="flex justify-between mb-3">
              <label className="text-sm font-bold">Dissolved Oxygen</label>
              <span className="text-cyan-400 font-black">{doLevel.toFixed(1)} mg/L</span>
            </div>
            <input type="range" min="1" max="8" step="0.1" value={doLevel}
              onChange={e=>setDoLevel(Number(e.target.value))} className="w-full accent-cyan-400"/>
            <div className="flex justify-between text-[10px] text-slate-500 mt-2">
              <span>1.0 Critical</span><span>8.0 Healthy</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-3">
              <label className="text-sm font-bold">Weather / Cloud Cover</label>
              <span className="text-cyan-400 font-black">{clouds}%</span>
            </div>
            <input type="range" min="0" max="100" value={clouds}
              onChange={e=>setClouds(Number(e.target.value))} className="w-full accent-cyan-400"/>
            <div className="flex justify-between text-[10px] text-slate-500 mt-2">
              <span>0% Clear</span><span>100% Heavy Clouds</span>
            </div>
          </div>

          <div>
            <label className="text-sm font-bold block mb-3">Time of Day</label>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={()=>setNight(false)}
                className={`p-3 rounded-xl border text-xs font-bold flex gap-2 justify-center items-center ${
                  !night ? "bg-amber-500/15 border-amber-500 text-amber-400" : "bg-slate-800 border-slate-700 text-slate-400"
                }`}>
                <Sun size={15}/> 7:00 PM
              </button>
              <button onClick={()=>setNight(true)}
                className={`p-3 rounded-xl border text-xs font-bold flex gap-2 justify-center items-center ${
                  night ? "bg-indigo-500/15 border-indigo-500 text-indigo-300" : "bg-slate-800 border-slate-700 text-slate-400"
                }`}>
                <Moon size={15}/> 3:30 AM
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE EVENT LOG */}
      <section className="max-w-[1600px] mx-auto mt-4 panel">
        <div className="flex items-center gap-2 mb-3">
          <Activity size={16} className="text-cyan-400"/>
          <h3 className="text-sm font-black">LIVE SYSTEM EVENT LOG</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {logs.map((log,i)=>(
            <div key={`${log}-${i}`} className="text-xs text-slate-400 bg-slate-800/60 p-3 rounded-lg border border-slate-700 flex gap-2 items-center">
              <span className={`w-2 h-2 rounded-full ${i===0?"bg-cyan-400":"bg-slate-600"}`}/>
              {log}
            </div>
          ))}
        </div>
      </section>

      <footer className="max-w-[1600px] mx-auto py-6 text-center text-xs text-slate-600">
        AERIV • SMART AQUACULTURE PROTECTION • HACKATHON PROTOTYPE
        <div className="mt-2">Predict. Protect. Preserve.</div>
      </footer>
    </div>
  );
}

// COMPONENTS

function Metric({label,value,unit,icon:Icon,color}) {
  return (
    <div className="panel flex justify-between items-center gap-2">
      <div>
        <p className="text-[10px] text-slate-500 font-bold tracking-wider">{label}</p>
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-2xl font-black" style={{color}}>{value}</span>
          <span className="text-[10px] text-slate-500">{unit}</span>
        </div>
      </div>
      <Icon size={24} style={{color}}/>
    </div>
  );
}

function PanelTitle({number,title,subtitle}) {
  return (
    <div className="flex gap-3 items-start mb-5">
      <span className="text-xs text-cyan-400 font-black bg-cyan-400/10 p-2 rounded-lg">{number}</span>
      <div>
        <h2 className="font-black text-sm tracking-wide">{title}</h2>
        <p className="text-[10px] text-slate-500 mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

function MiniStat({label,value}) {
  return (
    <div className="bg-slate-800/70 rounded-lg p-2 text-center border border-slate-700">
      <p className="text-[9px] text-slate-500">{label}</p>
      <p className="text-[10px] font-bold mt-1">{value}</p>
    </div>
  );
}

function Led({label,color,active}) {
  const colors = {
    green:"#22c55e",red:"#ef4444",blue:"#38bdf8"
  };
  return (
    <div className="bg-black/30 p-3 rounded-xl text-center">
      <div className="flex justify-center mb-2">
        <span className="w-3 h-3 rounded-full"
          style={{
            background:colors[color],
            opacity:active?1:0.4,
            boxShadow:active?`0 0 12px ${colors[color]}`:"none"
          }}/>
      </div>
      <p className="text-[8px] font-bold text-slate-400">{label}</p>
    </div>
  );
}

function SignalNode({icon:Icon,label,active}) {
  return (
    <div className={`flex flex-col items-center gap-2 ${active?"text-cyan-400":"text-slate-500"}`}>
      <div className={`rounded-xl p-3 border ${active?"border-cyan-400 bg-cyan-400/10":"border-slate-700 bg-slate-800"}`}>
        <Icon size={19}/>
      </div>
      <span className="text-[9px] font-bold">{label}</span>
    </div>
  );
}

function Toggle({value,onChange}) {
  return (
    <button onClick={()=>onChange(!value)}
      className={`w-11 h-6 rounded-full relative transition-colors ${value?"bg-emerald-500":"bg-slate-600"}`}>
      <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${value?"left-6":"left-1"}`}/>
    </button>
  );
}

// SVG POND SIMULATION

function Pond({night,clouds,doLevel,pump}) {
  const distressed = doLevel < 3.5;

  return (
    <div className="pond relative overflow-hidden rounded-2xl border border-slate-600"
      style={{height:300,background:night?"#091a32":"#3c7894"}}>
      
      {/* SKY */}
      <div className="absolute inset-0 transition-all duration-1000"
        style={{
          background:night
            ? "linear-gradient(#07152e,#173b60)"
            : "linear-gradient(#f0a66c,#82b8c4)",
          opacity:clouds/100*0.65
        }}/>

      {night && <div className="absolute top-5 right-10 text-yellow-100 text-2xl">☾</div>}
      {!night && <div className="absolute top-5 right-10 text-yellow-300 text-3xl">☀</div>}

      {/* CLOUDS */}
      <div className="absolute top-5 left-8 flex gap-2 opacity-50">
        {clouds>25 && <Cloud size={40}/>}
        {clouds>60 && <Cloud size={35}/>}
      </div>

      {/* WATER */}
      <div className="absolute bottom-0 left-0 right-0 h-[70%] transition-colors duration-1000"
        style={{background:distressed
          ?"linear-gradient(#476b75,#23434e)"
          :night?"linear-gradient(#12517a,#07304d)"
          :"linear-gradient(#4da6bd,#12617c)"}}>
        <div className="absolute inset-0 water-ripple"/>
        {[0,1,2,3,4,5].map(i=>(
          <div key={i} className="pond-ripple"
            style={{top:`${20+i*13}%`,left:`${i*17}%`,animationDelay:`${i*.6}s`}}/>
        ))}
      </div>

      {/* FISH */}
      {[0,1,2,3,4].map(i=>(
        <div key={i}
          className={`absolute fish ${distressed?"fish-stressed":"fish-calm"}`}
          style={{
            left:`${12+i*16}%`,
            top:distressed?`${48+(i%2)*5}%`:`${58+(i%3)*9}%`,
            animationDelay:`${i*.45}s`,
            color:i%2?"#ffcc7a":"#f5a65a"
          }}>
          <Fish size={i%2?23:29} fill="currentColor"/>
        </div>
      ))}

      {/* SURFACE SPLASHES */}
      {distressed && (
        <div className="absolute top-[27%] left-1/2 text-white animate-bounce text-xl">
          ≋
        </div>
      )}

      {/* AERATOR */}
      <div className="absolute right-[12%] top-[36%] z-10">
        <div className="relative">
          <div className={`w-20 h-20 rounded-full border-4 border-slate-400 bg-slate-700 flex items-center justify-center ${pump?"wheel-spin":""}`}>
            <div className="absolute w-3 h-3 rounded-full bg-slate-300 z-10"/>
            {[0,1,2,3,4,5].map(i=>(
              <div key={i} className="absolute w-2 h-8 bg-slate-300 rounded-full"
                style={{transform:`rotate(${i*60}deg) translateY(-15px)`}}/>
            ))}
          </div>
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-slate-700 border border-slate-400 rounded px-2 py-1 text-[8px] whitespace-nowrap">
            PADDLEWHEEL
          </div>
        </div>
      </div>

      {/* FOAM */}
      {pump && (
        <div className="absolute right-[8%] top-[48%] text-white foam">
          <span className="absolute">◦</span>
          <span className="absolute left-5 top-4">°</span>
          <span className="absolute left-10 top-1">◦</span>
          <span className="absolute left-3 top-9">°</span>
        </div>
      )}

      {/* STATUS */}
      <div className="absolute top-3 left-3 bg-black/40 backdrop-blur rounded-lg px-3 py-2 text-[10px]">
        <div className="font-bold text-white">POND ZONE A</div>
        <div className="text-cyan-200 mt-1">{night?"03:30 AM":"07:00 PM"}</div>
      </div>

      <div className="absolute bottom-3 left-3 bg-black/40 rounded-lg px-3 py-2 text-[10px]">
        <span className={pump?"text-emerald-300":"text-slate-300"}>
          ● {pump?"AERATOR RUNNING":"AERATOR STANDBY"}
        </span>
      </div>
    </div>
  );
}


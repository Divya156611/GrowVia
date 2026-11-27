"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Video,
  Mic,
  MicOff,
  VideoOff,
  Monitor,
  Code2,
  PenTool,
  FileText,
  FolderOpen,
  Play,
  CheckCircle2,
  Circle,
  Clock,
  Sparkles,
  Send,
  Zap,
  Save,
  AlertTriangle,
  RotateCcw,
  X,
  ShieldAlert,
  HelpCircle
} from "lucide-react";
import Navbar from "@/components/Navbar";
import RouteGuard from "@/components/RouteGuard";
import { fetchApi, WS_BASE, getUser } from "@/lib/api";
import { useToast } from "@/components/ToastContext";

export default function LearningRoomPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;
  const { toast } = useToast();

  // Session State
  const [sessionData, setSessionData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Timer State (20:00 Countdown)
  const [timeLeft, setTimeLeft] = useState(1200); // 20 minutes in seconds
  const [timerRunning, setTimerRunning] = useState(true);

  // Video/Audio Controls
  // Video/Audio Hardware Controls & WebRTC
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [screenGuardrailFlag, setScreenGuardrailFlag] = useState<string | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const [mediaActive, setMediaActive] = useState(false);
  const [remoteStreamActive, setRemoteStreamActive] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  // Multi-tool Switcher: code, whiteboard, notes, files
  const [activeTool, setActiveTool] = useState<"code" | "whiteboard" | "notes" | "files">("code");

  // Code Editor State
  const [code, setCode] = useState("");
  const [codeLang, setCodeLang] = useState("python");
  const [codeOutput, setCodeOutput] = useState("");
  const [executingCode, setExecutingCode] = useState(false);

  // Whiteboard State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawColor, setDrawColor] = useState("#8B5CF6");
  const [brushSize, setBrushSize] = useState(3);

  // Shared Notes
  const [notes, setNotes] = useState("");

  // Shared Tasks
  const [tasks, setTasks] = useState<any[]>([]);

  // Room Chat
  const [roomChat, setRoomChat] = useState<any[]>([
    { sender: "Peer Mentor", text: "Hey! Let's get started on the collaborative practice session ⚡", time: "Just now" }
  ]);
  const [chatInput, setChatInput] = useState("");

  // Post-Session AI Assistant Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiDebrief, setAiDebrief] = useState<any | null>(null);
  const [debriefLoading, setDebriefLoading] = useState(false);
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<number, string>>({});
  const [savedToLibrary, setSavedToLibrary] = useState(false);

  // WebSocket for Live Room Sync
  const wsRef = useRef<WebSocket | null>(null);

  // Initialize Hardware Camera & Microphone
  const startLocalMedia = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: true,
        });
        mediaStreamRef.current = stream;
        setMediaActive(true);
        setMediaError(null);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.play().catch(() => { });
        }
      }
    } catch (err: any) {
      console.warn("Hardware media access info:", err);
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setMediaError("Camera & Mic permission was denied in your browser settings. Enable permissions to access video call.");
      } else {
        setMediaError("No camera or mic hardware detected. Connect a webcam/microphone to transmit live video.");
      }
    }
  };

  useEffect(() => {
    loadSession();
    const user = getUser();
    setCurrentUser(user);
    loadSession(user);
    startLocalMedia();

    const handleUserUpdate = () => {
      const updated = getUser();
      setCurrentUser(updated);
    };
    window.addEventListener("growvia_user_updated", handleUserUpdate);

    // Setup WebSocket & WebRTC Signaling
    const ws = new WebSocket(`${WS_BASE}/ws/room/${sessionId}`);
    wsRef.current = ws;

    const initPeerConnection = () => {
      if (typeof window === "undefined" || !window.RTCPeerConnection) return null;
      try {
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        });
        peerConnectionRef.current = pc;

        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((track) => {
            pc.addTrack(track, mediaStreamRef.current!);
          });
        }

        pc.ontrack = (event) => {
          if (remoteVideoRef.current && event.streams[0]) {
            remoteVideoRef.current.srcObject = event.streams[0];
            remoteVideoRef.current.play().catch(() => { });
            setRemoteStreamActive(true);
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "ice_candidate", candidate: event.candidate }));
          }
        };

        return pc;
      } catch (err) {
        console.warn("WebRTC PC init notice:", err);
        return null;
      }
    };

    ws.onopen = async () => {
      const pc = initPeerConnection();
      if (pc) {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          ws.send(JSON.stringify({ type: "webrtc_offer", sdp: pc.localDescription }));
        } catch (err) {
          console.warn("WebRTC initial offer notice:", err);
        }
      }
    };

    ws.onmessage = async (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "code_update") {
          setCode(data.code);
        } else if (data.type === "notes_update") {
          setNotes(data.notes);
        } else if (data.type === "task_toggle") {
          setTasks(data.tasks);
        } else if (data.type === "room_chat") {
          setRoomChat((prev) => [...prev, data.message]);
        } else if (data.type === "webrtc_offer") {
          let pc = peerConnectionRef.current || initPeerConnection();
          if (pc && data.sdp) {
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            ws.send(JSON.stringify({ type: "webrtc_answer", sdp: pc.localDescription }));
          }
        } else if (data.type === "webrtc_answer") {
          const pc = peerConnectionRef.current;
          if (pc && data.sdp) {
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
          }
        } else if (data.type === "ice_candidate") {
          const pc = peerConnectionRef.current;
          if (pc && data.candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => { });
          }
        } else if (data.type === "screenshare_force_stopped") {
          setScreenSharing(false);
          setScreenGuardrailFlag(data.reason);
          toast.error(`Screen share stopped by Guardrail: ${data.reason}`);
        }
      } catch { }
    };

    return () => {
      ws.close();
      window.removeEventListener("growvia_user_updated", handleUserUpdate);
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
        peerConnectionRef.current = null;
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
    };
  }, [sessionId]);

  // Keep local video element synchronized with live stream when cam toggled on
  useEffect(() => {
    if (camOn && localVideoRef.current && mediaStreamRef.current) {
      localVideoRef.current.srcObject = mediaStreamRef.current;
      localVideoRef.current.play().catch(() => { });
    }
  }, [camOn, mediaActive]);

  const toggleMic = () => {
    const nextState = !micOn;
    setMicOn(nextState);
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getAudioTracks().forEach((track) => {
        track.enabled = nextState;
      });
    }
    toast.info(nextState ? "Microphone enabled" : "Microphone muted");
  };

  const toggleCam = async () => {
    const nextState = !camOn;
    setCamOn(nextState);
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getVideoTracks().forEach((track) => {
        track.enabled = nextState;
      });
    }
    if (nextState && (!mediaStreamRef.current || mediaStreamRef.current.getVideoTracks().length === 0)) {
      await startLocalMedia();
    }
    toast.info(nextState ? "Camera video enabled" : "Camera turned off");
  };

  // 20:00 Countdown Timer Interval
  useEffect(() => {
    if (!timerRunning || timeLeft <= 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timeLeft]);

  const loadSession = async (userParam?: any) => {
    const user = userParam || currentUser || getUser();
      try {
        const res = await fetchApi(`/api/sessions/${sessionId}`);
        setSessionData(res);
        setCode(res.code_data || "# Start collaborative coding...");
        setCodeLang(res.code_language || "python");
        setNotes(res.shared_notes || "");
        setTasks(res.task_list || []);
        setRoomChat([
          {
            sender: res.mentor?.name || "Peer Mentor",
            text: `Hey ${user?.full_name || "Scholar"}! Let's get started on this collaborative session ⚡`,
            time: "Just now"
          }
        ]);
      } catch {
        // Demo fallback
        // Dynamic fallback
        const activeLearnerName = user?.full_name || "You";
        setSessionData({
          id: sessionId,
          title: "Peer Mentorship & Collaborative Lab",
          skill_name: "Python & Vectorized Data Science",
          status: "active",
          mentor: {
            name: "Peer Mentor",
            college: "GrowVia Campus",
            reliability: 100,
            avatar: user?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
          },
          learner: {
            name: activeLearnerName,
            college: user?.college_name || "National Tech University",
            reliability: user?.reliability_score || 100.0,
            avatar: user?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
          },
        });
        setCode(`import pandas as pd\nimport numpy as np\n\ndata = {'sparks': [4, 12, 18], 'hours': [6, 14, 20]}\ndf = pd.DataFrame(data)\ndf['rate'] = df['sparks'] / df['hours']\nprint(df)`);
        setTasks([
          { id: 1, text: "DataFrame memory layout & .loc queries", done: true },
          { id: 2, text: "Implement vectorized column transforms", done: true },
          { id: 3, text: "Run post-session AI summary & quiz", done: false }
        ]);
        setRoomChat([
          {
            sender: "Peer Mentor",
            text: `Hey ${activeLearnerName}! Let's get started on the DataFrame vectorized operations ⚡`,
            time: "Just now"
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    const formatTimer = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    };

    // Run Code
    const handleExecuteCode = async () => {
      setExecutingCode(true);
      try {
        const res = await fetchApi("/api/execute-code", {
          method: "POST",
          body: JSON.stringify({ code, language: codeLang }),
        });
        setCodeOutput(res.output);
      } catch (err: any) {
        setCodeOutput(`Execution Error: ${err.message}`);
      } finally {
        setExecutingCode(false);
      }
    };

    // Broadcast code update
    const handleCodeChange = (newCode: string) => {
      setCode(newCode);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "code_update", code: newCode, language: codeLang }));
      }
    };

    // Broadcast notes update
    const handleNotesChange = (newNotes: string) => {
      setNotes(newNotes);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "notes_update", notes: newNotes }));
      }
    };

    // Toggle Task
    const handleToggleTask = (taskId: number) => {
      const updated = tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
      setTasks(updated);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "task_toggle", tasks: updated }));
      }
    };

    // Send Room Chat
    // Send Room Chat with Dynamic Sender Name
    const handleSendChat = (e: React.FormEvent) => {
      e.preventDefault();
      if (!chatInput.trim()) return;
      const senderName = currentUser?.full_name || sessionData?.learner?.name || "You";
      const msg = {
        sender: senderName,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setRoomChat([...roomChat, msg]);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "room_chat", message: msg }));
      }
      setChatInput("");
    };

    // Screen Share Guardrail Simulation Trigger
    // Screen Share with Browser Hardware Media & Academic Guardrail
    const handleToggleScreenShare = async () => {
      if (!screenSharing) {
        setScreenSharing(true);
        toast.info("Screen share started with AI Academic Integrity Guardrail active.");
        try {
          if (typeof navigator !== "undefined" && navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
            const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            setScreenSharing(true);
            toast.info("Screen share started with AI Academic Integrity Guardrail active.");
            displayStream.getVideoTracks()[0].onended = () => {
              setScreenSharing(false);
              toast.info("Screen sharing ended.");
            };
          } else {
            setScreenSharing(true);
            toast.info("Screen share started with AI Academic Integrity Guardrail active.");
          }
        } catch (err: any) {
          if (err.name !== "NotAllowedError") {
            toast.error("Could not start screen sharing");
          }
        }
      } else {
        setScreenSharing(false);
        toast.info("Screen sharing stopped.");
      }
    };

    const handleSimulateViolationScreenShare = async () => {
      // Triggers guardrail check for non-academic window
      try {
        const res = await fetchApi(`/api/sessions/${sessionId}/guardrail-screenshare`, {
          method: "POST",
          body: JSON.stringify({ window_title: "Steam Game Casino Torrent Stream" }),
        });
        if (!res.safe) {
          setScreenSharing(false);
          setScreenGuardrailFlag(res.reason);
          toast.warning(`Safety Guardrail Triggered: ${res.reason}`);
        }
      } catch { }
    };

    // Complete Session & Run AI Assistant
    const handleCompleteSession = async () => {
      setAiModalOpen(true);
      setDebriefLoading(true);
      const elapsedMinutes = Math.max(12, Math.floor((1200 - timeLeft) / 60));

      try {
        const res = await fetchApi(`/api/sessions/${sessionId}/complete-ai-assistant`, {
          method: "POST",
          body: JSON.stringify({ elapsed_minutes: elapsedMinutes }),
        });
        setAiDebrief(res);
        if (res.spark_awarded) {
          toast.spark("18-Min Rule Applied: Session complete and +1 ⚡ Spark awarded!");
        }
      } catch (err: any) {
        toast.error(err.message || "Failed to generate AI assistant report");
      } finally {
        setDebriefLoading(false);
      }
    };

    // Save Notes to Personal Library
    const handleSaveToPersonalLibrary = async () => {
      if (!aiDebrief) return;
      try {
        await fetchApi(`/api/sessions/${sessionId}/save-notes`, {
          method: "POST",
          body: JSON.stringify({
            title: `${sessionData?.title || "Session"} Study Notes`,
            summary: aiDebrief.summary,
            topics_covered: aiDebrief.topics_covered?.join(", "),
            quiz: aiDebrief.quiz,
            homework: aiDebrief.homework,
            is_public: true,
          }),
        });
        setSavedToLibrary(true);
        toast.success("Study notes permanently saved to your GrowVia Personal Library! +25 XP");
      } catch {
        toast.error("Failed to save notes");
      }
    };

    return (
      <RouteGuard>
        <div className="min-h-screen bg-[#FAF9F6] text-[#18181B] selection:bg-[#A3E635] selection:text-[#18181B] flex flex-col">
          <Navbar />

          {/* Session Top Header Bar */}
          <div className="bg-white border-b-[2px] border-[#18181B] shadow-[0px_2px_0px_#18181B] px-4 sm:px-6 py-3">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#A3E635] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center font-heading font-black text-lg">
                  ⚡
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-heading font-extrabold text-base text-[#18181B]">
                      {sessionData?.title || "Live Peer Mentorship Room"}
                    </h1>
                    <span className="px-2 py-0.5 rounded-full bg-[#A3E635] border border-[#18181B] font-mono text-[10px] font-bold text-[#18181B]">
                      Live Room 101
                    </span>
                  </div>
                  <p className="font-body text-xs text-[#18181B]/70">
                    Mentor: <strong>{sessionData?.mentor?.name || "Peer Mentor"}</strong> • Learner: <strong>{currentUser?.full_name || sessionData?.learner?.name || "You"}</strong>
                  </p>
                </div>
              </div>

              {/* 20:00 Countdown Timer & 18-Min Rule Indicator */}
              <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <Clock className="w-4 h-4 text-[#8B5CF6]" />
                  <div className="font-mono font-bold text-sm text-[#18181B]">
                    {formatTimer(timeLeft)}
                  </div>
                  <span className="text-[10px] font-heading font-semibold text-[#18181B]/60 hidden sm:inline">
                    (18-Min Rule: 10+ mins = +1 Spark)
                  </span>
                </div>

                <button
                  onClick={handleCompleteSession}
                  className="bento-btn-lime px-4 py-2 text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  Complete & Run AI Assistant
                </button>
              </div>
            </div>
          </div>

                {/* Main Room Workspace */}
                <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column (8 cols): Video Call Tiles & Multi-tool Workspace */}
                  <div className="lg:col-span-8 space-y-5">
                    {/* Video & Audio WebRTC Tiles */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Peer Mentor Tile with WebRTC Video Feed */}
                      <div className="relative rounded-2xl border-[2px] border-[#18181B] bg-[#18181B] shadow-[4px_4px_0px_#18181B] h-48 overflow-hidden flex items-center justify-center">
                        {remoteStreamActive ? (
                          <video
                            ref={remoteVideoRef}
                            autoPlay
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <>
                            <img
                              src={sessionData?.mentor?.avatar || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300"}
                              alt="mentor video"
                              className="w-full h-full object-cover opacity-80"
                            />
                            <div className="absolute inset-0 bg-[#18181B]/40 flex flex-col items-center justify-center p-3 text-center">
                              <span className="px-2.5 py-1 rounded-full bg-[#18181B]/80 border border-white/20 font-mono text-[10px] text-white">
                                Peer not connected to VC yet
                              </span>
                            </div>
                          </>
                        )}
                        <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-[#18181B]/80 text-white font-heading font-bold text-[10px] border border-white/20 flex items-center gap-1.5 z-10">
                          <span className={`w-2 h-2 rounded-full ${remoteStreamActive ? "bg-[#A3E635] animate-pulse" : "bg-amber-400"}`} />
                          {sessionData?.mentor?.name || "Peer Mentor"} (Mentor)
                        </div>
                        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10">
                          <span className="p-1 rounded-md bg-[#18181B]/80 text-[#A3E635]">
                            <Mic className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Learner Tile with Live Webcam Hardware Feed */}
                      <div className="relative rounded-2xl border-[2px] border-[#18181B] bg-[#18181B] shadow-[4px_4px_0px_#18181B] h-48 overflow-hidden flex items-center justify-center">
                        {camOn ? (
                          <>
                            <video
                              ref={localVideoRef}
                              autoPlay
                              playsInline
                              muted
                              className="w-full h-full object-cover transform -scale-x-100"
                            />
                            {!mediaActive && !mediaError && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#18181B] text-white">
                                <div className="w-12 h-12 rounded-full bg-[#8B5CF6] border-2 border-white flex items-center justify-center font-heading font-black text-lg text-white mb-2">
                                  {(currentUser?.full_name || "U")[0]?.toUpperCase() || "U"}
                                </div>
                                <span className="text-[11px] font-mono text-[#A3E635]">Accessing camera...</span>
                              </div>
                            )}
                            {mediaError && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#18181B] p-4 text-center">
                                <img
                                  src={currentUser?.avatar_url || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300"}
                                  alt="user fallback"
                                  className="w-14 h-14 rounded-full border-2 border-[#8B5CF6] object-cover mb-2"
                                />
                                <span className="text-[11px] font-mono text-amber-300">Camera permission needed</span>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-white text-xs font-heading font-bold flex flex-col items-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-[#27272A] border border-white/20 flex items-center justify-center text-white/50">
                              <VideoOff className="w-5 h-5 text-white/40" />
                            </div>
                            <span className="text-xs font-mono text-white/70">Camera Muted</span>
                          </div>
                        )}
                        <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-[#18181B]/80 text-white font-heading font-bold text-[10px] border border-white/20 flex items-center gap-1.5 z-10">
                          <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
                          {currentUser?.full_name || sessionData?.learner?.name || "You"} (You)
                        </div>
                        <div className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10">
                          <span className={`p-1.5 rounded-md border border-[#18181B] ${micOn ? "bg-[#A3E635] text-[#18181B]" : "bg-red-500 text-white"}`}>
                            {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Call Controls Strip */}
                        <div className="bg-white border-[1.5px] border-[#18181B] rounded-xl shadow-[3px_3px_0px_#18181B] p-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setMicOn(!micOn)}
                              className={`p-2 rounded-lg border border-[#18181B] text-xs font-heading font-bold transition-all ${micOn ? "bg-[#A3E635] text-[#18181B]" : "bg-red-500 text-white"
                                }`}
                            >
                              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => setCamOn(!camOn)}
                              className={`p-2 rounded-lg border border-[#18181B] text-xs font-heading font-bold transition-all ${camOn ? "bg-[#A3E635] text-[#18181B]" : "bg-red-500 text-white"
                                }`}
                            >
                              {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={handleToggleScreenShare}
                              className={`px-3 py-2 rounded-lg border border-[#18181B] text-xs font-heading font-bold flex items-center gap-1.5 transition-all ${screenSharing ? "bg-[#8B5CF6] text-white" : "bg-[#FAF9F6] text-[#18181B]"
                                }`}
                            >
                              <Monitor className="w-4 h-4" />
                              {screenSharing ? "Screen Sharing (Guarded)" : "Share Screen"}
                            </button>
                          </div>

                          {/* Test Safety Guardrail Simulator Button */}
                          {screenSharing && (
                            <button
                              onClick={handleSimulateViolationScreenShare}
                              className="px-2.5 py-1.5 rounded-lg border border-red-600 bg-red-100 text-red-700 font-heading font-bold text-[10px] flex items-center gap-1"
                              title="Test safety guardrail: Simulates non-study window flag"
                            >
                              <ShieldAlert className="w-3.5 h-3.5" />
                              Simulate Non-Study Guardrail
                            </button>
                          )}
                        </div>

                        {/* Screen Guardrail Alert Notice */}
                        {screenGuardrailFlag && (
                          <div className="p-3 rounded-xl bg-amber-100 border-[1.5px] border-[#F59E0B] text-xs text-amber-900 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                              <span>Screen share stopped: <strong>{screenGuardrailFlag}</strong></span>
                            </div>
                            <button onClick={() => setScreenGuardrailFlag(null)} className="text-xs font-bold underline">Dismiss</button>
                          </div>
                        )}

                        {/* Multi-tool Switcher Header */}
                        <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[4px_4px_0px_#18181B] p-4 space-y-4">
                          <div className="flex items-center justify-between border-b border-[#18181B]/15 pb-3">
                            <div className="flex items-center gap-2">
                              {[
                                { id: "code", label: "💻 Code Editor", icon: Code2 },
                                { id: "whiteboard", label: "🎨 Whiteboard", icon: PenTool },
                                { id: "notes", label: "📝 Shared Notes", icon: FileText },
                                { id: "files", label: "📁 Study Links", icon: FolderOpen },
                              ].map((tool) => (
                                <button
                                  key={tool.id}
                                  onClick={() => setActiveTool(tool.id as any)}
                                  className={`px-3 py-1.5 rounded-xl text-xs font-heading font-bold border-[1.5px] transition-all ${activeTool === tool.id
                                    ? "bg-[#18181B] text-white border-[#18181B] shadow-[2px_2px_0px_#A3E635]"
                                    : "bg-[#FAF9F6] text-[#18181B] border-[#18181B]/30 hover:border-[#18181B]"
                                    }`}
                                >
                                  {tool.label}
                                </button>
                              ))}
                            </div>

                            {activeTool === "code" && (
                              <div className="flex items-center gap-2">
                                <select
                                  value={codeLang}
                                  onChange={(e) => setCodeLang(e.target.value)}
                                  className="px-2 py-1 rounded-lg border border-[#18181B] font-mono text-xs font-bold bg-[#FAF9F6]"
                                >
                                  <option value="python">Python 3</option>
                                  <option value="javascript">JavaScript (Node)</option>
                                </select>
                                <button
                                  onClick={handleExecuteCode}
                                  disabled={executingCode}
                                  className="bento-btn-lime px-3 py-1 text-xs flex items-center gap-1"
                                >
                                  <Play className="w-3.5 h-3.5 fill-current" />
                                  {executingCode ? "Running..." : "Run ▶"}
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Tool 1: Collaborative Code Editor */}
                          {activeTool === "code" && (
                            <div className="space-y-3">
                              <div className="relative rounded-xl border-[1.5px] border-[#18181B] overflow-hidden bg-[#1E1E2E]">
                                <textarea
                                  rows={12}
                                  value={code}
                                  onChange={(e) => handleCodeChange(e.target.value)}
                                  className="w-full p-4 font-mono text-xs text-[#A6E3A1] bg-transparent focus:outline-none resize-none leading-relaxed"
                                  spellCheck={false}
                                />
                              </div>

                              {/* Console Output */}
                              {codeOutput && (
                                <div className="p-3.5 rounded-xl bg-[#18181B] border-[1.5px] border-[#18181B] text-white font-mono text-xs shadow-[3px_3px_0px_#A3E635]">
                                  <div className="font-heading text-[10px] font-bold text-[#A3E635] uppercase mb-1">
                                    Execution Output (Sandbox)
                                  </div>
                                  <pre className="whitespace-pre-wrap">{codeOutput}</pre>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Tool 2: HTML5 Whiteboard */}
                          {activeTool === "whiteboard" && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between bg-[#FAF9F6] p-2 rounded-xl border border-[#18181B]">
                                <div className="flex items-center gap-1.5">
                                  {["#18181B", "#8B5CF6", "#A3E635", "#F59E0B", "#EF4444"].map((c) => (
                                    <button
                                      key={c}
                                      onClick={() => setDrawColor(c)}
                                      style={{ backgroundColor: c }}
                                      className={`w-6 h-6 rounded-full border-[1.5px] border-[#18181B] transition-transform ${drawColor === c ? "scale-125 shadow-[1px_1px_0px_#18181B]" : ""
                                        }`}
                                    />
                                  ))}
                                  <div className="ml-3 flex items-center gap-1 text-xs font-mono">
                                    <span>Brush:</span>
                                    <input
                                      type="range"
                                      min={1}
                                      max={12}
                                      value={brushSize}
                                      onChange={(e) => setBrushSize(parseInt(e.target.value))}
                                      className="w-20 accent-[#8B5CF6]"
                                    />
                                  </div>
                                </div>

                                <button
                                  onClick={() => {
                                    const canvas = canvasRef.current;
                                    if (canvas) {
                                      const ctx = canvas.getContext("2d");
                                      ctx?.clearRect(0, 0, canvas.width, canvas.height);
                                    }
                                  }}
                                  className="bento-btn-white px-2.5 py-1 text-[11px] flex items-center gap-1"
                                >
                                  <RotateCcw className="w-3 h-3" /> Clear
                                </button>
                              </div>

                              <div className="rounded-xl border-[1.5px] border-[#18181B] bg-white overflow-hidden shadow-inner h-80 relative">
                                <canvas
                                  ref={canvasRef}
                                  width={700}
                                  height={320}
                                  className="w-full h-full cursor-crosshair"
                                  onMouseDown={(e) => {
                                    setIsDrawing(true);
                                    const canvas = canvasRef.current;
                                    if (!canvas) return;
                                    const ctx = canvas.getContext("2d");
                                    if (!ctx) return;
                                    const rect = canvas.getBoundingClientRect();
                                    ctx.beginPath();
                                    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
                                  }}
                                  onMouseMove={(e) => {
                                    if (!isDrawing) return;
                                    const canvas = canvasRef.current;
                                    if (!canvas) return;
                                    const ctx = canvas.getContext("2d");
                                    if (!ctx) return;
                                    const rect = canvas.getBoundingClientRect();
                                    ctx.strokeStyle = drawColor;
                                    ctx.lineWidth = brushSize;
                                    ctx.lineCap = "round";
                                    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
                                    ctx.stroke();
                                  }}
                                  onMouseUp={() => setIsDrawing(false)}
                                  onMouseLeave={() => setIsDrawing(false)}
                                />
                              </div>
                            </div>
                          )}

                          {/* Tool 3: Shared Notes */}
                          {activeTool === "notes" && (
                            <div>
                              <textarea
                                rows={12}
                                value={notes}
                                onChange={(e) => handleNotesChange(e.target.value)}
                                placeholder="# Shared Markdown Session Notes..."
                                className="w-full p-4 rounded-xl border-[1.5px] border-[#18181B] font-body text-xs text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] leading-relaxed"
                              />
                            </div>
                          )}

                          {/* Tool 4: Study Links & Files */}
                          {activeTool === "files" && (
                            <div className="space-y-2">
                              {[
                                { title: "Pandas 2.2 Vectorized Indexing Documentation", type: "Docs", link: "https://pandas.pydata.org/docs/" },
                                { title: "Kaggle Retail Store Cleaned Sample CSV", type: "Dataset", link: "#" },
                                { title: "Corey Schafer: Python Dictionaries and Sets Deep Dive", type: "Video Reference", link: "#" },
                                { title: "SQLAlchemy 2.0 Unified Query Cheatsheet", type: "Cheatsheet", link: "#" },
                              ].map((item, idx) => (
                                <div key={idx} className="p-3 rounded-xl bg-[#FAF9F6] border border-[#18181B] flex items-center justify-between text-xs">
                                  <div className="flex items-center gap-2">
                                    <FolderOpen className="w-4 h-4 text-[#8B5CF6]" />
                                    <span className="font-heading font-bold text-[#18181B]">{item.title}</span>
                                    <span className="font-mono text-[10px] text-[#18181B]/50">({item.type})</span>
                                  </div>
                                  <span className="bento-btn-white px-2.5 py-1 text-[11px] cursor-pointer">Open ↗</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Column (4 cols): Agenda, Task List & Live Room Chat */}
                      <div className="lg:col-span-4 space-y-5">
                        {/* Agenda & Tasks */}
                        <div className="bento-card p-5 bg-white space-y-3">
                          <h3 className="font-heading font-extrabold text-sm text-[#18181B]">
                            Session Agenda & Tasks
                          </h3>
                          <div className="space-y-2">
                            {tasks.map((task) => (
                              <div
                                key={task.id}
                                onClick={() => handleToggleTask(task.id)}
                                className={`p-2.5 rounded-xl border-[1.5px] border-[#18181B] flex items-center gap-2.5 cursor-pointer transition-all ${task.done ? "bg-[#A3E635]/20 line-through text-[#18181B]/60" : "bg-[#FAF9F6] text-[#18181B]"
                                  }`}
                              >
                                {task.done ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-[#18181B]/40 shrink-0" />
                                )}
                                <span className="font-body text-xs font-semibold">{task.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Live Room Chat */}
                        <div className="bento-card p-5 bg-white flex flex-col h-96">
                          <div className="pb-3 border-b border-[#18181B]/15 flex items-center justify-between">
                            <h3 className="font-heading font-extrabold text-sm text-[#18181B]">Live Room Chat</h3>
                            <span className="w-2 h-2 rounded-full bg-[#A3E635] border border-[#18181B]" />
                          </div>

                          <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
                            {roomChat.map((msg, i) => (
                              <div key={i} className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#18181B]/20 text-xs">
                                <div className="flex justify-between font-heading font-bold text-[11px] text-[#18181B] mb-0.5">
                                  <span>{msg.sender}</span>
                                  <span className="font-mono text-[9px] text-[#18181B]/50">{msg.time}</span>
                                </div>
                                <div className="font-body text-[#18181B]/80">{msg.text}</div>
                              </div>
                            ))}
                          </div>

                          <form onSubmit={handleSendChat} className="pt-2 border-t border-[#18181B]/15 flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Message in room..."
                              value={chatInput}
                              onChange={(e) => setChatInput(e.target.value)}
                              className="flex-1 px-3 py-1.5 rounded-xl border border-[#18181B] text-xs font-body focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                            />
                            <button type="submit" className="bento-btn-lime p-2">
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>

                    {/* Post-Session AI Assistant Modal */}
                    {aiModalOpen && (
                      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#18181B]/60 backdrop-blur-sm animate-in fade-in duration-150">
                        <div className="bg-white border-[2px] border-[#18181B] rounded-2xl shadow-[8px_8px_0px_#18181B] max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
                          <div className="flex items-start justify-between pb-4 border-b border-[#18181B]/15">
                            <div className="flex items-center gap-2.5">
                              <div className="w-10 h-10 rounded-xl bg-[#8B5CF6] text-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center">
                                <Sparkles className="w-5 h-5" />
                              </div>
                              <div>
                                <h3 className="font-heading font-extrabold text-xl text-[#18181B]">
                                  Post-Session AI Assistant
                                </h3>
                                <p className="font-body text-xs text-[#18181B]/70">
                                  Automated debrief, topics mastered, interactive revision quiz & homework
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => setAiModalOpen(false)}
                              className="p-1 rounded-lg border border-[#18181B] hover:bg-[#FAF9F6]"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          {debriefLoading ? (
                            <div className="py-16 text-center space-y-3">
                              <Sparkles className="w-8 h-8 text-[#8B5CF6] animate-spin mx-auto" />
                              <p className="font-heading font-bold text-sm text-[#18181B]">
                                Analyzing session code, shared notes & conversation with Gemini...
                              </p>
                              <p className="font-body text-xs text-[#18181B]/60">
                                Generating custom revision quiz and next recommended topic
                              </p>
                            </div>
                          ) : (
                            aiDebrief && (
                              <div className="py-5 space-y-6">
                                {/* Sparks Awarded Notice */}
                                {aiDebrief.spark_awarded && (
                                  <div className="p-3.5 rounded-xl bg-[#A3E635]/30 border-[1.5px] border-[#18181B] flex items-center justify-between text-xs font-heading font-bold text-[#18181B]">
                                    <div className="flex items-center gap-2">
                                      <Zap className="w-4 h-4 fill-current" />
                                      <span>18-Minute Early Finish Rule Triggered: Full +1 ⚡ Spark Awarded!</span>
                                    </div>
                                    <span className="font-mono text-sm">+150 XP</span>
                                  </div>
                                )}

                                {/* Section 1: Session Summary */}
                                <div>
                                  <h4 className="font-heading font-extrabold text-sm text-[#18181B] mb-2">
                                    1. Session Summary & Topics Covered
                                  </h4>
                                  <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#18181B] font-body text-xs text-[#18181B]/85 leading-relaxed space-y-2">
                                    <div dangerouslySetInnerHTML={{ __html: aiDebrief.summary.replace(/###/g, "<strong>").replace(/\n/g, "<br/>") }} />
                                  </div>
                                </div>

                                {/* Section 2: Revision Questions & Quiz */}
                                <div>
                                  <h4 className="font-heading font-extrabold text-sm text-[#18181B] mb-2 flex items-center justify-between">
                                    <span>2. Revision Questions & Quiz</span>
                                    <span className="text-[11px] font-mono text-[#8B5CF6]">Interactive Testing</span>
                                  </h4>

                                  <div className="space-y-4">
                                    {aiDebrief.quiz?.map((q: any) => {
                                      const selected = selectedQuizAnswers[q.id];
                                      const isAnswered = selected !== undefined;
                                      const isCorrect = selected === q.answer;

                                      return (
                                        <div key={q.id} className="p-4 rounded-xl bg-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                                          <p className="font-heading font-bold text-xs text-[#18181B] mb-2.5">
                                            {q.id}. {q.question}
                                          </p>

                                          <div className="space-y-1.5">
                                            {q.options?.map((opt: string, oidx: number) => {
                                              const isThisSelected = selected === opt;
                                              const isThisCorrect = opt === q.answer;
                                              let optClass = "bg-[#FAF9F6] hover:bg-white border-[#18181B]/40";

                                              if (isAnswered) {
                                                if (isThisCorrect) {
                                                  optClass = "bg-[#A3E635] border-[#18181B] font-bold";
                                                } else if (isThisSelected) {
                                                  optClass = "bg-red-200 border-red-600 line-through";
                                                }
                                              }

                                              return (
                                                <button
                                                  key={oidx}
                                                  type="button"
                                                  onClick={() => setSelectedQuizAnswers({ ...selectedQuizAnswers, [q.id]: opt })}
                                                  className={`w-full text-left p-2.5 rounded-lg border text-xs font-body transition-all ${optClass}`}
                                                >
                                                  {opt}
                                                </button>
                                              );
                                            })}
                                          </div>

                                          {isAnswered && (
                                            <div className="mt-2.5 pt-2 border-t border-[#18181B]/15 text-[11px] font-body text-[#18181B]/80 leading-snug">
                                              <strong>Explanation: </strong> {q.explanation}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Section 3: Homework & Next Topic */}
                                <div>
                                  <h4 className="font-heading font-extrabold text-sm text-[#18181B] mb-2">
                                    3. Homework & Recommended Next Topic
                                  </h4>
                                  <div className="p-4 rounded-xl bg-[#8B5CF6]/10 border-[1.5px] border-[#8B5CF6] text-xs space-y-2">
                                    <div>
                                      <strong>Recommended Homework: </strong> {aiDebrief.homework}
                                    </div>
                                    <div>
                                      <strong>Next Logical Milestone: </strong> {aiDebrief.next_recommended_topic}
                                    </div>
                                  </div>
                                </div>

                                {/* Save to Personal Library Button */}
                                <div className="pt-3 border-t border-[#18181B]/15 flex items-center justify-between">
                                  <button
                                    onClick={handleSaveToPersonalLibrary}
                                    disabled={savedToLibrary}
                                    className={`bento-btn-lime px-4 py-2.5 text-xs flex items-center gap-1.5 ${savedToLibrary ? "opacity-70 bg-emerald-300" : ""
                                      }`}
                                  >
                                    <Save className="w-3.5 h-3.5" />
                                    {savedToLibrary ? "Saved in Personal Library! ✓" : "💾 Save Notes to Personal Library (+25 XP)"}
                                  </button>

                                  <Link
                                    href="/dashboard"
                                    className="bento-btn-white px-4 py-2.5 text-xs"
                                  >
                                    Return to Dashboard →
                                  </Link>
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </RouteGuard>
                );
}

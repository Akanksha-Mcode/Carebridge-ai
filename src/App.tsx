import { getAuth } from "firebase/auth";
import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Mic,
  Pill,
  AlertCircle,
  Activity,
  Bell,
  Check,
  Plus,
  X,
  Volume2,
  Globe,
  Coffee,
  Flame,
  PieChart,
  Droplets,
  Send,
} from "lucide-react";
import {
  addDoc,
  collection,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
  doc,
  arrayUnion,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

// ─────────────────────────────────────────────────────────────
// API CONFIGURATIONS
// ─────────────────────────────────────────────────────────────
// 👇 PASTE YOUR NEW GROQ API KEY HERE 👇
const GROQ_API_KEY = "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";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

// 👇 PASTE YOUR ELEVENLABS API KEY HERE 👇
const ELEVENLABS_API_KEY = "sk_b964be142c978d4dd145b4176463407ce86610c7947abc75"; 

const EMERGENCY_KEYWORDS = [
  "help", "emergency", "chest pain", "can't breathe", "cannot breathe",
  "unconscious", "fell", "fall", "bleeding", "stroke", "heart attack",
  "severe pain", "unbearable", "lonely", "alone", "depressed",
  "मदद", "आपातकाल", "सीने में दर्द", "सांस नहीं", "बेहोश", "गिर गया", "बहुत दर्द", "अकेला",
  "সাহায্য", "জরুরী", 
  "मदत", "आणीबाणी", 
  "મદદ", "કટોકટી", 
  "உதவி", "அவசரம்", "தனிமை", "தனிமையாக",
  "సహాయం", "అత్యవసర", 
  "ಸಹಾಯ", "ತುರ್ತು", 
  "ସାହାଯ୍ୟ", "ଜରୁରୀ" 
];

let signupUser: any;

// ═══════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════
const CareBridgeApp = () => {
  const [currentPage, setCurrentPage] = useState("landing");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentUserId, setCurrentUserId] = useState("demo-patient-001");

  const triggerEmergency = async (spokenText: string, aiReply: string, type: "auto" | "manual" = "auto") => {
    try {
      await addDoc(collection(db, "emergencies"), {
        patientId: currentUserId,
        patientName: email || "Patient",
        type, transcript: spokenText, aiResponse: aiReply,
        severity: "high", status: "active",
        createdAt: serverTimestamp(), resolvedAt: null,
      });
    } catch (error) {
      console.error("Firebase Database locked - Alert not saved online.", error);
    }
  };

  // ─── LANDING ──────────────────────────────────────────────
  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="container mx-auto px-6 py-8">
        <div className="text-3xl font-bold text-blue-600 mb-16">CareBridge AI</div>
        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div>
            <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              A Caring AI Companion for Elderly Healthcare
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              CareBridge AI helps elderly individuals communicate their health concerns
              using voice-first AI, while keeping caregivers informed in real time.
            </p>
            <button onClick={() => setCurrentPage("auth")} className="bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:bg-blue-700">
              Try Live Demo
            </button>
          </div>
          <div>
            <img
              src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=600&h=700&fit=crop"
              alt="Elderly healthcare"
              className="rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );

  // ─── AUTH ─────────────────────────────────────────────────
  const AuthPage = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <button onClick={() => setCurrentPage("landing")} className="text-blue-600 flex items-center gap-2 mb-8 hover:text-blue-700">
          <ArrowLeft size={20} /> Back
        </button>
        <div className="bg-white rounded-2xl shadow-lg p-10">
          <h2 className="text-3xl font-bold text-center mb-6">Welcome</h2>
          <input
            type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-6 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <div className="space-y-4">
            <button
              onClick={async () => {
                try {
                  if (!signupUser) { const mod = await import("./firebase"); signupUser = mod.signupUser; }
                  await signupUser(email || "test@test.com", password || "123456", "patient");
                  setCurrentUserId(email || "test-patient");
                  setCurrentPage("patient");
                } catch (err) { 
                  setCurrentUserId(email || "demo-patient");
                  setCurrentPage("patient");
                }
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl text-lg font-semibold"
            >
              I am a Patient
            </button>
            <button
              onClick={async () => {
                try {
                  if (!signupUser) { const mod = await import("./firebase"); signupUser = mod.signupUser; }
                  await signupUser(email || "test@test.com", password || "123456", "caregiver");
                  setCurrentPage("caregiver");
                } catch (err) { 
                  setCurrentPage("caregiver");
                }
              }}
              className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-4 rounded-xl text-lg font-semibold"
            >
              I am a Caregiver
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── PATIENT DASHBOARD ────────────────────────────────────
  const PatientPage = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-16">
          <div className="text-2xl font-bold text-blue-600">CareBridge AI</div>
          <button onClick={() => setCurrentPage("auth")} className="text-gray-600">Exit</button>
        </div>
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">Good Morning 👋</h1>
          <p className="text-xl text-gray-600 mb-12">You can speak freely. CareBridge will listen.</p>
          <div className="space-y-4">
            <button onClick={() => setCurrentPage("listening")} className="w-full bg-blue-600 text-white hover:bg-blue-700 py-5 rounded-xl text-lg font-semibold flex items-center justify-center gap-3 shadow-lg">
              <Mic size={24} /> Talk to CareBridge
            </button>
            <button onClick={() => setCurrentPage("medicines")} className="w-full border-2 border-blue-600 text-blue-600 hover:bg-blue-50 py-5 rounded-xl text-lg font-semibold flex items-center justify-center gap-3">
              <Pill size={24} /> My Medicines
            </button>
            <button onClick={() => setCurrentPage("diet")} className="w-full border-2 border-green-600 text-green-600 hover:bg-green-50 py-5 rounded-xl text-lg font-semibold flex items-center justify-center gap-3">
              <Coffee size={24} /> My Diet Chart
            </button>
            <button
              onClick={() => {
                triggerEmergency("Manual emergency button pressed", "Emergency activated by patient.", "manual");
                setCurrentPage("emergency");
              }}
              className="w-full bg-red-600 text-white hover:bg-red-700 py-5 rounded-xl text-lg font-semibold flex items-center justify-center gap-3 shadow-lg"
            >
              <AlertCircle size={24} /> Emergency Help
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── DIET CHART PAGE ──────────────────────────────
  const DietPage = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <button onClick={() => setCurrentPage("patient")} className="text-green-600 hover:text-green-700 flex items-center gap-2 mb-8 font-medium">
          <ArrowLeft size={20} /> Back to Dashboard
        </button>
        
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Daily Nutrition Status</h1>
          <p className="text-gray-500 mb-8">Track your calories and macros to stay healthy.</p>

          <div className="grid md:grid-cols-2 gap-6 mb-10">
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-1">
                    <Flame className="text-orange-500" /> Calories Consumed
                  </h2>
                  <p className="text-sm text-gray-500">Daily Goal: 1800 kcal</p>
                </div>
                <span className="text-3xl font-black text-orange-500">1450</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-4 mb-2 overflow-hidden">
                <div className="bg-gradient-to-r from-orange-300 to-orange-500 h-4 rounded-full transition-all duration-1000 ease-out" style={{ width: '80%' }}></div>
              </div>
              <p className="text-xs text-right text-gray-500 font-semibold">80% of Goal Reached</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
                <PieChart className="text-purple-500" /> Macro Breakdown
              </h2>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-gray-700">Protein <span className="text-gray-400 font-normal">(Goal: 60g)</span></span>
                    <span className="text-purple-600 font-bold">45g</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-gray-700">Carbs <span className="text-gray-400 font-normal">(Goal: 200g)</span></span>
                    <span className="text-blue-500 font-bold">120g</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-blue-400 h-2 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-semibold text-gray-700">Fats <span className="text-gray-400 font-normal">(Goal: 50g)</span></span>
                    <span className="text-yellow-500 font-bold">35g</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '70%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-2xl p-6 mb-10 flex items-center justify-between shadow-sm border border-blue-100">
            <div>
              <h3 className="text-lg font-bold text-blue-900 flex items-center gap-2 mb-1">
                <Droplets className="text-blue-500" /> Hydration Level
              </h3>
              <p className="text-sm text-blue-700">You've had 5 out of 8 glasses today.</p>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-4 h-8 bg-blue-500 rounded-sm"></div>)}
              {[6, 7, 8].map(i => <div key={i} className="w-4 h-8 bg-blue-200 rounded-sm"></div>)}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-6">Today's Meal Schedule</h2>
          <div className="grid md:grid-cols-2 gap-6 pb-12">
            <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-orange-400 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-gray-900 flex justify-between items-center mb-2">
                🌅 Breakfast <span className="text-sm bg-orange-100 text-orange-700 px-3 py-1 rounded-full">8:00 AM</span>
              </h3>
              <p className="text-gray-600">Warm oatmeal with sliced bananas, almonds, and a cup of warm milk.</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-green-400 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-gray-900 flex justify-between items-center mb-2">
                ☀️ Lunch <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">1:00 PM</span>
              </h3>
              <p className="text-gray-600">2 Rotis, a bowl of mixed dal, seasonal green vegetables, and fresh curd.</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-yellow-400 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-gray-900 flex justify-between items-center mb-2">
                ☕ Snack <span className="text-sm bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">4:30 PM</span>
              </h3>
              <p className="text-gray-600">Green tea or warm water with 2-3 digestive biscuits or roasted makhanas.</p>
            </div>
            <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-purple-400 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-gray-900 flex justify-between items-center mb-2">
                🌙 Dinner <span className="text-sm bg-purple-100 text-purple-700 px-3 py-1 rounded-full">8:00 PM</span>
              </h3>
              <p className="text-gray-600">Light vegetable soup, 1 soft Roti, and a small portion of easily digestible paneer.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── LISTENING / VOICE AI ───────────
  const ListeningPage = () => {
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [inputText, setInputText] = useState(""); 
    const [aiResponse, setAiResponse] = useState("");
    const [loading, setLoading] = useState(false);
    const [selectedLang, setSelectedLang] = useState<string>("en-IN");
    
    const [currentAudioUrl, setCurrentAudioUrl] = useState<string>("");
    const audioRef = useRef<HTMLAudioElement>(null);

    const languages = [
      { code: "en-IN", name: "English" },
      { code: "hi-IN", name: "हिंदी (Hindi)" },
      { code: "bn-IN", name: "বাংলা (Bengali)" },
      { code: "mr-IN", name: "मराठी (Marathi)" },
      { code: "gu-IN", name: "ગુજરાતી (Gujarati)" },
      { code: "ta-IN", name: "தமிழ் (Tamil)" },
      { code: "te-IN", name: "తెలుగు (Telugu)" },
      { code: "kn-IN", name: "ಕನ್ನಡ (Kannada)" },
      { code: "or-IN", name: "ଓଡ଼ିଆ (Odia)" }
    ];

    const unlockAudioContext = () => {
      if (audioRef.current) {
        audioRef.current.src = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4LjI5LjEwMAAAAAAAAAAAAAAA//MUxAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq";
        audioRef.current.play().then(() => {
          audioRef.current?.pause();
        }).catch(e => console.warn("Browser requires more direct interaction.", e));
      }
    };

    const startListening = () => {
      unlockAudioContext(); 
      setCurrentAudioUrl(""); 
      setAiResponse("");

      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return alert("Speech Recognition not supported in this browser. Please use the text box below.");

      const recognition = new SpeechRecognition();
      recognition.lang = selectedLang;
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => { setListening(true); setTranscript(""); };
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        sendToGroq(text);
      };
      recognition.onerror = () => {
          setListening(false);
          alert("Microphone didn't catch that. Please try again or use the text box.");
      };
      recognition.onend = () => setListening(false);
      recognition.start();
    };

    const handleTextSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        unlockAudioContext(); 
        if (!inputText.trim()) return;
        setTranscript(inputText);
        sendToGroq(inputText);
        setInputText(""); 
    }

    const sendToGroq = async (text: string) => {
      setLoading(true);
      setCurrentAudioUrl(""); 
      
      let parsedReply = "I am here with you. Please tell me more.";
      let isEmergencyState = false;
      let summaryState = "Conversation";

      // 🚨 NEW DYNAMIC PROMPT: Forces the exact language selected in the dropdown!
      const currentLangName = languages.find(l => l.code === selectedLang)?.name || "English";

      const DYNAMIC_PROMPT = `You are CareBridge AI, an empathetic healthcare companion for elderly patients.
      You MUST output your response ONLY as a raw, valid JSON object. Do not add any conversational text.

      CRITICAL LANGUAGE RULES:
      - The user has actively selected the language: ${currentLangName}.
      - You MUST write your 'reply' field in exactly ${currentLangName} and its native script.
      - KEEP IT SHORT. Maximum 1 or 2 short sentences.

      {
        "reply": "string (your short, warm response strictly in ${currentLangName})",
        "isEmergency": boolean (true ONLY if user mentions: chest pain, can't breathe, severe pain, fallen, bleeding, stroke, heart attack, loneliness, depressed, feeling alone, or regional emergency words),
        "detectedLang": "${selectedLang}",
        "symptomSummary": "string (3-4 words in English summarizing the symptom)"
      }`;

      // 1. Get Text from Groq AI
      try {
        const res = await fetch(GROQ_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_API_KEY}` },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" },
            messages: [{ role: "system", content: DYNAMIC_PROMPT }, { role: "user", content: text }],
            temperature: 0.2, max_tokens: 500,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          const rawText = data.choices?.[0]?.message?.content || "{}";
          try {
            const parsed = JSON.parse(rawText);
            parsedReply = parsed.reply || parsedReply;
            isEmergencyState = parsed.isEmergency === true || String(parsed.isEmergency) === "true";
            summaryState = parsed.symptomSummary || "";
          } catch (e) {
            parsedReply = rawText.replace(/[{}"_`]/g, "").trim();
          }
        }
      } catch (err) {
        parsedReply = "I'm having trouble connecting to the internet right now.";
      }

      // Fallback check for Emergency
      const lowerText = text.toLowerCase();
      if (EMERGENCY_KEYWORDS.some((w) => lowerText.includes(w))) {
        isEmergencyState = true;
      }

      setLoading(false);
      
      if (isEmergencyState) {
        setCurrentPage("emergency");
      } else {
        setAiResponse(parsedReply);
        
        // 2. GENERATE AUDIO AND PLAY VIA NATIVE JAVASCRIPT MEMORY 
        if (ELEVENLABS_API_KEY && ELEVENLABS_API_KEY !== "YOUR_ELEVENLABS_API_KEY_HERE") {
          try {
            const ttsRes = await fetch("https://api.elevenlabs.io/v1/text-to-speech/EXAVITQu4vr4xnSDxMaL", {
              method: "POST",
              headers: {
                "Accept": "audio/mpeg",
                "Content-Type": "application/json",
                "xi-api-key": ELEVENLABS_API_KEY
              },
              body: JSON.stringify({
                text: parsedReply,
                model_id: "eleven_multilingual_v2", 
                voice_settings: { stability: 0.5, similarity_boost: 0.75 }
              })
            });

            if (ttsRes.ok) {
              const audioBlob = await ttsRes.blob();
              const audioUrl = URL.createObjectURL(audioBlob);
              setCurrentAudioUrl(audioUrl); 
              
              const memoryAudio = new Audio(audioUrl);
              memoryAudio.play().catch(e => {
                console.warn("Browser blocked background autoplay. You must click the physical Play button.", e);
              });

            } else {
              const errorData = await ttsRes.text();
              console.error("ElevenLabs Error Data:", errorData);
              alert("ElevenLabs Error! You are likely out of Free Credits. Press F12 to check your browser console for details.");
            }
          } catch (e) {
            console.error("Failed to fetch from ElevenLabs", e);
          }
        }
      }

      // 3. Save to DB in background
      try {
        await addDoc(collection(db, "conversations"), {
          patientId: currentUserId, transcript: text, aiReply: parsedReply,
          detectedLang: selectedLang, symptomSummary: summaryState,
          isEmergency: isEmergencyState, createdAt: serverTimestamp(),
        });
        if (isEmergencyState) {
          await triggerEmergency(text, parsedReply, "auto");
        }
      } catch (dbError) {
        console.warn("Database save failed", dbError);
      }
    };

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-8 max-w-2xl">
          <button onClick={() => setCurrentPage("patient")} className="text-blue-600 mb-6 flex items-center gap-1 hover:text-blue-700">
            <ArrowLeft size={18} /> Back
          </button>
          <h1 className="text-3xl font-bold text-center mb-2">Tell me how you are feeling</h1>
          <p className="text-center text-gray-500 mb-6">Speak or type below</p>
          
          <div className="flex justify-center items-center gap-3 mb-8 mt-4 bg-white p-3 rounded-full shadow-sm border border-gray-100 w-max mx-auto">
            <Globe size={20} className="text-blue-500" />
            <select 
              value={selectedLang} 
              onChange={(e) => setSelectedLang(e.target.value)}
              className="bg-transparent text-gray-700 font-semibold focus:outline-none cursor-pointer pr-4"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>

          <div className="text-center mb-6">
            <button onClick={startListening} disabled={loading} className={`px-10 py-5 rounded-2xl text-white text-xl font-semibold shadow-lg transition-all ${listening ? "bg-red-500 animate-pulse" : loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"}`}>
              <Mic size={26} className="inline mr-2" /> {listening ? "Listening..." : loading ? "Thinking..." : "Start Talking"}
            </button>
          </div>

          {/* TEXT INPUT FALLBACK */}
          <form onSubmit={handleTextSubmit} className="flex gap-2 mb-8">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Or type your message here..." 
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !inputText.trim()} className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-400 transition-colors">
                <Send size={20} />
            </button>
          </form>

          {transcript && (
            <div className="bg-white p-6 rounded-2xl shadow-md mb-4 border border-gray-100">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">You said</p>
              <p className="font-semibold text-gray-800 text-lg">{transcript}</p>
            </div>
          )}

          {/* THIS AUDIO TAG IS ALWAYS IN THE DOM NOW */}
          <audio ref={audioRef} className="hidden" />

          {aiResponse && (
            <div className="bg-blue-50 border border-blue-100 p-6 rounded-2xl shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <p className="text-xs text-blue-500 uppercase font-bold tracking-wide">CareBridge reply</p>
              </div>
              <p className="text-gray-800 text-lg leading-relaxed whitespace-pre-wrap mb-4">{aiResponse}</p>
              
              {currentAudioUrl && (
                <div className="mt-4 pt-4 border-t border-blue-200">
                  <p className="text-xs text-blue-600 font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Volume2 size={14} /> AI Voice Audio
                  </p>
                  <audio 
                    src={currentAudioUrl} 
                    controls 
                    className="w-full h-12 rounded-lg"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ─── MEDICINES (FIXED FOR CAREGIVER SYNC) ─────────────────
  const MedicinesPage = () => {
    const auth = getAuth();
    const user = auth.currentUser;
    const userId = user?.uid || currentUserId;

    const [medicines, setMedicines] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [newMed, setNewMed] = useState({ name: "", time: "", dosage: "" });
    const [saving, setSaving] = useState(false);
    const today = new Date().toISOString().split("T")[0];

    useEffect(() => {
      const q = query(collection(db, "medicines"), orderBy("createdAt", "desc"));
      const unsub = onSnapshot(q, (snap) => setMedicines(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.log("DB rules loading..."));
      return () => unsub();
    }, []);

    const markAsTaken = async (medId: string) => {
      try { await updateDoc(doc(db, "medicines", medId), { takenDates: arrayUnion(today) }); } catch (e) {}
    };

    const addMedicine = async () => {
      if (!newMed.name.trim()) return;
      setSaving(true);
      try {
        await addDoc(collection(db, "medicines"), {
          name: newMed.name.trim(), time: newMed.time || "Not specified", dosage: newMed.dosage.trim() || "As prescribed", takenDates: [], createdAt: serverTimestamp(),
        });
        setNewMed({ name: "", time: "", dosage: "" });
        setShowModal(false);
      } catch (e) {
        console.error("Firebase error", e);
      } finally { setSaving(false); }
    };

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-8">
          <button onClick={() => setCurrentPage("patient")} className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-10"><ArrowLeft size={20} /> Back</button>
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold">Today's Medicines</h1>
              <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 transition-colors text-white px-4 py-2 rounded-xl font-semibold"><Plus size={18} /> Add</button>
            </div>
            {medicines.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-lg p-10 text-center text-gray-400">
                <Pill size={40} className="mx-auto mb-3 opacity-30" />
                <p className="text-lg">No medicines added yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {medicines.map((med) => {
                  const isTakenToday = med.takenDates?.includes(today);
                  return (
                    <div key={med.id} className="bg-white rounded-2xl shadow-lg p-6 mb-4">
                      <h3 className="text-xl font-semibold">{med.name} {isTakenToday && "✓"}</h3>
                      <p className="text-sm text-gray-500 mb-1">{med.time} · {med.dosage}</p>
                      <button onClick={() => !isTakenToday && markAsTaken(med.id)} className={`w-full mt-3 py-3 rounded-xl font-semibold transition-colors ${isTakenToday ? "bg-green-100 text-green-700" : "bg-blue-600 text-white hover:bg-blue-700"}`}>
                        {isTakenToday ? "Marked as Taken" : "Mark as Taken"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
            <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Add Medicine</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Name" value={newMed.name} onChange={(e) => setNewMed({ ...newMed, name: e.target.value })} className="w-full mb-4 px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="time" value={newMed.time} onChange={(e) => setNewMed({ ...newMed, time: e.target.value })} className="w-full mb-4 px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="text" placeholder="Dosage" value={newMed.dosage} onChange={(e) => setNewMed({ ...newMed, dosage: e.target.value })} className="w-full mb-6 px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="flex gap-3 mt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-3 border rounded-xl hover:bg-gray-50">Cancel</button>
                <button onClick={addMedicine} disabled={saving} className="flex-1 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700">Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ─── EMERGENCY (WITH IMAGE) ───────────────────────────
  const EmergencyPage = () => (
    <div className="min-h-screen bg-red-50">
      <div className="container mx-auto px-6 py-8">
        <button onClick={() => setCurrentPage("patient")} className="text-red-600 hover:text-red-700 flex items-center gap-2 mb-8"><ArrowLeft size={20} /> Back</button>
        <div className="max-w-2xl mx-auto text-center">
          
          <div className="w-24 h-24 rounded-full bg-red-600 flex items-center justify-center mx-auto mb-6 animate-pulse shadow-xl shadow-red-200">
            <AlertCircle className="text-white" size={48} />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-6">Emergency Help Activated</h1>
          
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
            <div className="bg-red-600 p-4 text-white font-bold text-xl tracking-wide uppercase">
              You are not alone in a medical emergency
            </div>
            <img 
              src="/emergency-banner.jpg" 
              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1518152006812-edab29b069ac?auto=format&fit=crop&q=80&w=800" }}
              alt="Medical Support" 
              className="w-full h-64 object-cover"
            />
            <div className="p-8">
              <p className="text-xl text-gray-800 mb-4">Your caregiver has been notified.</p>
              <p className="text-red-600 font-semibold text-lg">If you require immediate medical attention, call 911 immediately.</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentPage("patient")}
            className="bg-gray-600 hover:bg-gray-700 transition-colors text-white px-8 py-4 rounded-xl text-lg font-semibold w-full md:w-auto"
          >
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );

  // ─── CAREGIVER DASHBOARD (FIXED TO SEE EVERYTHING) ────────
  const CaregiverPage = () => {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [medicines, setMedicines] = useState<any[]>([]);
    const [conversations, setConversations] = useState<any[]>([]);

    useEffect(() => {
      const q = query(collection(db, "emergencies"), orderBy("createdAt", "desc"));
      const unsub = onSnapshot(q, (snap) => setAlerts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))), 
      (error) => console.log("DB loading..."));
      return () => unsub();
    }, []);

    useEffect(() => {
      const q = query(collection(db, "conversations"), orderBy("createdAt", "desc"));
      const unsub = onSnapshot(q, (snap) => setConversations(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (error) => console.log("DB loading..."));
      return () => unsub();
    }, []);

    useEffect(() => {
      const q = query(collection(db, "medicines"), orderBy("createdAt", "desc"));
      const unsub = onSnapshot(q, (snap) => setMedicines(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (error) => console.log("DB loading..."));
      return () => unsub();
    }, []);

    const activeAlerts = alerts.filter((a) => a.status === "active");

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-8">
          <button onClick={() => setCurrentPage("auth")} className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-12"><ArrowLeft size={20} /> Back</button>
          <div className="max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold">Caregiver Dashboard</h1>
              <div className={`px-6 py-3 rounded-full flex gap-2 font-semibold ${activeAlerts.length > 0 ? "bg-red-100 text-red-800 animate-pulse" : "bg-green-100 text-green-800"}`}>
                {activeAlerts.length > 0 ? <><AlertCircle size={20} /> Active Alert</> : <><Check size={20} /> Patient Stable</>}
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold mb-6">Recent Symptoms</h2>
                {conversations.length === 0 && <p className="text-gray-400 text-sm">No data yet.</p>}
                {conversations.slice(0, 8).map((c) => (
                  <div key={c.id} className="pb-3 border-b mb-3">
                    <p className="font-semibold">{c.symptomSummary || "Conversation"}</p>
                    <p className="text-xs text-gray-400 italic">"{c.transcript?.slice(0, 40)}..."</p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold mb-6">Medication Status</h2>
                {medicines.length === 0 && <p className="text-gray-400 text-sm">No data yet.</p>}
                {medicines.map((med) => {
                  const taken = med.takenDates?.includes(new Date().toISOString().split("T")[0]);
                  return (
                    <div key={med.id} className="pb-3 border-b mb-3">
                      <p className="font-semibold">{med.name}</p>
                      <p className="text-xs text-gray-400">{med.dosage} · {med.time}</p>
                      <p className={`text-xs ${taken ? "text-green-600" : "text-orange-500"}`}>{taken ? "Taken today ✓" : "Not taken yet"}</p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-bold mb-6">Emergency Alerts</h2>
                {alerts.length === 0 && <p className="text-gray-400 text-sm">No alerts.</p>}
                {alerts.map((alert) => (
                  <div key={alert.id} className={`rounded-xl p-3 border mb-3 ${alert.status === "resolved" ? "bg-gray-50 opacity-60" : "bg-red-50 border-red-200"}`}>
                    <p className={`font-semibold text-sm ${alert.status === "resolved" ? "text-gray-500" : "text-red-700"}`}>
                      {alert.status === "resolved" ? "✓ Resolved" : "🚨 Emergency"}
                    </p>
                    <p className="text-xs mt-1">Patient: "{alert.transcript}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="font-sans">
      {currentPage === "landing" && <LandingPage />}
      {currentPage === "auth" && <AuthPage />}
      {currentPage === "patient" && <PatientPage />}
      {currentPage === "diet" && <DietPage />} 
      {currentPage === "listening" && <ListeningPage />}
      {currentPage === "medicines" && <MedicinesPage />}
      {currentPage === "emergency" && <EmergencyPage />}
      {currentPage === "caregiver" && <CaregiverPage />}
    </div>
  );
};

export default CareBridgeApp;
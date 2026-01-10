import { getAuth } from "firebase/auth";
import { saveMedicineStatus } from "./firebase";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Mic,
  Pill,
  AlertCircle,
  Activity,
  Bell,
  Check,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { onSnapshot, query,  orderBy } from "firebase/firestore";


/**
 * IMPORTANT:
 * We DO NOT import signupUser at top.
 * This avoids blank screen if firebase crashes.
 */
let signupUser: any;

const CareBridgeApp = () => {
  const EMERGENCY_KEYWORDS = ["help", "emergency", "pain"];
  const triggerEmergency = async (spokenText: string, aiReply: string) => {
    try {
      await addDoc(collection(db, "emergencies"), {
        patientId: "demo-patient-001",
        spokenText,
        aiReply,
        status: "active",
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Emergency save failed", error);
    }
  };
  

  const [currentPage, setCurrentPage] = useState("landing");
  const [medicationTaken, setMedicationTaken] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ================= LANDING PAGE =================
  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <div className="container mx-auto px-6 py-8">
        <div className="text-3xl font-bold text-blue-600 mb-16">
          CareBridge AI
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <div>
            <h1 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              A Caring AI Companion for Elderly Healthcare
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              CareBridge AI helps elderly individuals communicate their health
              concerns using voice-first AI, while keeping caregivers informed in
              real time.
            </p>
            <button
              onClick={() => setCurrentPage("auth")}
              className="bg-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
            >
              Try Live Demo
            </button>
            <p className="text-sm text-gray-500 italic mt-4">
              Designed for elderly accessibility
            </p>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=600&h=700&fit=crop"
              alt="Elderly hands writing"
              className="rounded-2xl shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );

  // ================= AUTH PAGE =================
  const AuthPage = () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <button
          onClick={() => setCurrentPage("landing")}
          className="text-blue-600 flex items-center gap-2 mb-8 hover:text-blue-700"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="bg-white rounded-2xl shadow-lg p-10">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-6">
            Welcome to CareBridge AI
          </h2>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-6 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="space-y-4">
            {/* PATIENT */}
            <button
              onClick={async () => {
                if (!email || !password) {
                  alert("Please enter email and password");
                  return;
                }

                try {
                  if (!signupUser) {
                    const mod = await import("./firebase");
                    signupUser = mod.signupUser;
                  }

                  await signupUser(email, password, "patient");
                  setCurrentPage("patient");
                } catch (err: any) {
                  alert(err.message || "Signup failed");
                  console.error(err);
                }
              }}
              className="w-full bg-blue-600 text-white py-4 rounded-xl text-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              I am a Patient
            </button>

            {/* CAREGIVER */}
            <button
              onClick={async () => {
                if (!email || !password) {
                  alert("Please enter email and password");
                  return;
                }

                try {
                  if (!signupUser) {
                    const mod = await import("./firebase");
                    signupUser = mod.signupUser;
                  }

                  await signupUser(email, password, "caregiver");
                  setCurrentPage("caregiver");
                } catch (err: any) {
                  alert(err.message || "Signup failed");
                  console.error(err);
                }
              }}
              className="w-full border-2 border-blue-600 text-blue-600 py-4 rounded-xl text-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              I am a Caregiver
            </button>
          </div>

          <p className="text-center text-gray-600 text-sm mt-8">
            This is a demo. Data is securely stored using Firebase.
          </p>
        </div>
      </div>
    </div>
  );

  //- Patient Dashboard
  const PatientPage = () => (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-16">
          <div className="text-2xl font-bold text-blue-600">
            CareBridge AI
          </div>
          <button
            onClick={() => setCurrentPage('auth')}
            className="text-gray-600 hover:text-gray-800"
          >
            Exit
          </button>
        </div>
        
        <div className="max-w-2xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Good Morning 👋
          </h1>
          <p className="text-xl text-gray-600 mb-12">
            You can speak freely. CareBridge will listen and help.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={() => setCurrentPage('listening')}
              className="w-full bg-blue-600 text-white py-5 rounded-xl text-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-3 shadow-lg"
            >
              <Mic size={24} />
              Talk to CareBridge
            </button>
            
            <button
              onClick={() => setCurrentPage('medicines')}
              className="w-full border-2 border-blue-600 text-blue-600 py-5 rounded-xl text-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center gap-3"
            >
              <Pill size={24} />
              My Medicines
            </button>
            
            <button 
              onClick={() => setCurrentPage('emergency')}
              className="w-full bg-red-600 text-white py-5 rounded-xl text-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-3 shadow-lg">
              <AlertCircle size={24} />
              Emergency Help
            </button>
          </div>
          
          <p className="text-sm text-gray-500 mt-8">
            Press the microphone button to start speaking, or tap any option above. Your caregiver will be notified of important updates.
          </p>
        </div>
      </div>
    </div>
  );
  

  // Listening Page
  const ListeningPage = () => {  const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [aiResponse, setAiResponse] = useState("");
  
    const startListening = () => {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
  
      if (!SpeechRecognition) {
        alert("Speech Recognition not supported");
        return;
      }
  
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.interimResults = false;
      recognition.continuous = false;
  
      recognition.onstart = () => {
        setListening(true);
        setTranscript("");
        setAiResponse("");
      };
  
      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        setTranscript(text);
        sendToGemini(text);
      };
  
      recognition.onend = () => {
        setListening(false);
      };
  
      recognition.start();
    };
  
    const sendToGemini = async (text: string) => {
      try {
        const res = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=AIzaSyCygr-EFy9ayiDH4-fFlAiI0ijNKQQFX0Q",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are a caring healthcare assistant. Respond empathetically.\nUser: ${text}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
  
        const data = await res.json();
        const reply =
          data.candidates?.[0]?.content?.parts?.[0]?.text ||
          "I am here with you.";
  
        setAiResponse(reply);
        const lowerText = text.toLowerCase();

const isEmergency = EMERGENCY_KEYWORDS.some(word =>
  lowerText.includes(word)
);

if (isEmergency) {
  await triggerEmergency(text, reply);
  setCurrentPage("emergency");
}

      } catch {
        setAiResponse("Sorry, something went wrong.");
      }
    };
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-8 text-center">
          <button
            onClick={() => setCurrentPage("patient")}
            className="text-blue-600 mb-6"
          >
            ← Back
          </button>
  
          <h1 className="text-3xl font-bold mb-8">
            Tell me how you are feeling
          </h1>
  
          <button
            onClick={startListening}
            className={`px-8 py-4 rounded-xl text-white text-lg font-semibold ${
              listening ? "bg-red-600" : "bg-blue-600"
            }`}
          >
            {listening ? "Listening..." : "Start Talking"}
          </button>
  
          {transcript && (
            <div className="mt-8 bg-white p-6 rounded-xl shadow">
              <p className="text-gray-500">You said:</p>
              <p className="font-semibold">{transcript}</p>
            </div>
          )}
  
          {aiResponse && (
            <div className="mt-6 bg-blue-50 p-6 rounded-xl">
              <p>{aiResponse}</p>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  
  

    
  
  const MedicinesPage = () => {
    const auth = getAuth();
    const user = auth.currentUser;
    const [medicationTaken, setMedicationTaken] = useState(false);
  
    const handleMedicineClick = async () => {
      if (!user) {
        alert("User not logged in");
        return;
      }
  
      const newStatus = !medicationTaken;
      setMedicationTaken(newStatus);
  
      await saveMedicineStatus(user.uid, newStatus);
      alert("Medicine status saved to Firestore ✅");
    };
  
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-8">
          <div className="flex justify-between items-center mb-16">
            <button
              onClick={() => setCurrentPage("patient")}
              className="text-blue-600 flex items-center gap-2"
            >
              <ArrowLeft size={20} />
              CareBridge AI
            </button>
  
            <button
              onClick={() => setCurrentPage("auth")}
              className="text-gray-600"
            >
              Exit
            </button>
          </div>
  
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold text-center mb-10">
              Today's Medicines
            </h1>
  
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-xl font-semibold mb-4">
                Morning Medication
              </h3>
  
              <button
                onClick={handleMedicineClick}
                className={`w-full py-4 rounded-xl text-lg font-semibold ${
                  medicationTaken
                    ? "bg-green-600 text-white"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {medicationTaken ? "Marked as Taken ✔" : "Mark as Taken"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Emergency Help Page
  const EmergencyPage = () => (
    <div className="min-h-screen bg-red-50">
      <div className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-16">
          <button
            onClick={() => setCurrentPage('patient')}
            className="text-red-600 flex items-center gap-2 hover:text-red-700"
          >
            <ArrowLeft size={20} />
            CareBridge AI
          </button>
          <button
            onClick={() => setCurrentPage('auth')}
            className="text-gray-600 hover:text-gray-800"
          >
            Exit
          </button>
        </div>
        
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-24 h-24 rounded-full bg-red-600 flex items-center justify-center mx-auto mb-8 animate-pulse">
            <AlertCircle className="text-white" size={48} />
          </div>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            Emergency Help Activated
          </h1>
          
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
            <p className="text-xl text-gray-800 mb-8">
              Your caregiver has been notified immediately and emergency contacts are being alerted.
            </p>
            
            <div className="space-y-4 text-left">
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <Check className="text-green-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="font-semibold text-gray-900">Caregiver Notified</p>
                  <p className="text-sm text-gray-600">Alert sent successfully</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <Check className="text-green-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="font-semibold text-gray-900">Emergency Contacts Called</p>
                  <p className="text-sm text-gray-600">Primary contact: +1 (555) 123-4567</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-red-100 rounded-xl p-6 mb-8">
            <p className="text-red-900 font-semibold text-lg mb-2">
              If this is a life-threatening emergency:
            </p>
            <p className="text-red-800 text-3xl font-bold">
              Call 911 immediately
            </p>
          </div>
          
          <button
            onClick={() => setCurrentPage('patient')}
            className="bg-gray-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-700 transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    </div>
  );

  // Caregiver Dashboard
  const CaregiverPage = () => {
    const [alerts, setAlerts] = useState<any[]>([]);
    useEffect(() => {
      const q = query(
        collection(db, "emergencies"),
        orderBy("createdAt", "desc")
      );
    
      const unsub = onSnapshot(q, snapshot => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setAlerts(data);
      });
    
      return () => unsub();
    }, []);
    return (

    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <div className="flex justify-between items-center mb-12">
          <button
            onClick={() => setCurrentPage('auth')}
            className="text-blue-600 flex items-center gap-2 hover:text-blue-700"
          >
            <ArrowLeft size={20} />
            CareBridge AI
          </button>
        </div>
        
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900">
              Caregiver Dashboard
            </h1>
            <div className="bg-green-100 text-green-800 px-6 py-3 rounded-full flex items-center gap-2 font-semibold">
              <Check size={20} />
              Patient Status: Stable
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* Recent Symptoms */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Activity className="text-blue-600" size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Recent Symptoms
                </h2>
              </div>
              
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-100">
                  <p className="font-semibold text-gray-900 mb-1">
                    Mild headache
                  </p>
                  <p className="text-sm text-gray-600">
                    Reported 2 hours ago
                  </p>
                </div>
                
                <div>
                  <p className="font-semibold text-gray-900 mb-1">
                    Feeling tired
                  </p>
                  <p className="text-sm text-gray-600">
                    Reported yesterday
                  </p>
                </div>
              </div>
            </div>
            
            {/* Medication Status */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Pill className="text-blue-600" size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Medication Status
                </h2>
              </div>
              
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-100">
                  <p className="font-semibold text-gray-900 mb-1">
                    Morning dose
                  </p>
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <div className="w-2 h-2 rounded-full bg-green-600"></div>
                    Taken at 8:30 AM
                  </div>
                </div>
                
                <div>
                  <p className="font-semibold text-gray-900 mb-1">
                    Evening dose
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                    Due at 6:00 PM
                  </div>
                </div>
              </div>
            </div>
            
            {/* Emergency Alerts */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Bell className="text-blue-600" size={24} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Emergency Alerts
                </h2>
              </div>
              
              <div className="space-y-3">
  {alerts.length === 0 ? (
    <p className="text-gray-500 text-center py-8">
      No active alerts
    </p>
  ) : (
    alerts.map(alert => (
      <div
        key={alert.id}
        className="bg-red-50 border border-red-200 rounded-lg p-3"
      >
        <p className="text-red-700 font-semibold">
          Emergency detected
        </p>
        <p className="text-sm text-gray-700">
          {alert.transcript || "Emergency keyword detected"}
        </p>
      </div>
    ))
  )}
</div>

            </div>
          </div>
          
          <div className="bg-blue-50 rounded-xl p-6">
            <p className="text-blue-900">
              <span className="font-semibold">Note:</span> This dashboard provides a summary view of patient-reported information. CareBridge AI is a communication aid and does not provide medical diagnoses. Always consult healthcare professionals for medical decisions.
            </p>
          </div>
        </div>
      </div>
    </div>
    );
  };

  // Render current page
  return (
    <div className="font-sans">
      {currentPage === 'landing' && <LandingPage />}
      {currentPage === 'auth' && <AuthPage />}
      {currentPage === 'patient' && <PatientPage />}
      {currentPage === 'listening' && <ListeningPage />}
      {currentPage === 'medicines' && <MedicinesPage />}
      {currentPage === 'emergency' && <EmergencyPage />}
      {currentPage === 'caregiver' && <CaregiverPage />}
    </div>
  );
};

export default CareBridgeApp;
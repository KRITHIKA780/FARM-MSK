import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import './styles.css';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/* 
  FARM ASSIST PRO v7.0 - PREMIUM REDESIGN
  - Modern Glassmorphism UI
  - Full Multi-language Support
  - Voice-to-Text Integration
  - Weather & Market Features
*/

const API_BASE_URL = 'http://localhost:5000';

function App() {
  const { t, i18n } = useTranslation();

  // Navigation
  const [page, setPage] = useState('login');

  // Auth
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [isListening, setIsListening] = useState(false); // Visual feedback for voice
  const [activeVoiceField, setActiveVoiceField] = useState(null);
  const recognitionRef = useRef(null);


  // Soil Analysis
  const [soilData, setSoilData] = useState({
    ph: '',
    nitrogen: '',
    phosphorus: '',
    moisture: '',
    soilType: 'loamy'
  });
  const [recommendation, setRecommendation] = useState(null);

  // Disease Detection
  const [image, setImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [diseaseResult, setDiseaseResult] = useState(null);

  // Weather
  const [weather, setWeather] = useState({
    temp: '28°C',
    condition: 'weather_clear', // Key for translation
    humidity: '65%',
    rainfall: 'weather_low' // Key for translation
  });

  // Market Prices
  const [marketPrices, setMarketPrices] = useState([]);

  const [loading, setLoading] = useState(false);

  // Chart Period Selection for Market Price Dashboard
  const [chartPeriod, setChartPeriod] = useState('week'); // 'week', 'month', 'year'
  const [selectedCrop, setSelectedCrop] = useState('crop_wheat');
  const [aiInsight, setAiInsight] = useState('');

  // Generate mock historical price data based on selected period
  const generateHistoricalPrices = (period, crop) => {
    const basePrice = {
      'crop_wheat': 2150,
      'crop_rice': 1950,
      'crop_maize': 1800,
      'crop_mustard': 5200,
      'crop_potato': 1200
    }[crop] || 2000;

    let labels = [];
    let data = [];
    const today = new Date();

    if (period === 'week') {
      // Last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }));
        // Generate price with some variation
        const variation = Math.random() * 200 - 100;
        data.push(Math.round(basePrice + variation));
      }
    } else if (period === 'month') {
      // Last 30 days (weekly average)
      for (let i = 4; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - (i * 7));
        labels.push(`Week ${5 - i}`);
        const variation = Math.random() * 300 - 150;
        data.push(Math.round(basePrice + variation + (4 - i) * 20));
      }
    } else if (period === 'year') {
      // Last 12 months
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const currentMonth = today.getMonth();
      for (let i = 11; i >= 0; i--) {
        const monthIndex = (currentMonth - i + 12) % 12;
        labels.push(months[monthIndex]);
        // Simulate seasonal price variations
        const seasonalFactor = Math.sin((monthIndex - 3) * Math.PI / 6) * 200;
        const variation = Math.random() * 150 - 75;
        data.push(Math.round(basePrice + seasonalFactor + variation));
      }
    }

    return { labels, data };
  };

  // Chat Assistant
  const [showChat, setShowChat] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // Initialize data (Chat, Weather, Market)
  // Initialize data (Chat, Weather, Market, AI Insight)
  useEffect(() => {
    setChatHistory([{ role: 'bot', text: t('chat_welcome') }]);

    // Generate Daily AI Insight
    const insights = [
      "AI Analysis: High moisture levels detected in your region. Ideal conditions for Rice sowing.",
      "AI Alert: Humidity is rising. Watch out for fungal diseases in Wheat crops.",
      "AI Market Tip: Potato demand is peaking. Consider selling stock now for maximum profit.",
      "AI Recommendation: Nitrogen levels appearing low. Consider soil testing.",
      "AI Forecast: Clear skies expected for 3 days. Perfect for harvesting operations."
    ];
    setAiInsight(insights[Math.floor(Math.random() * insights.length)]);

    // Fetch Weather
    const fetchWeather = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/weather`);
        setWeather(res.data);
      } catch (err) {
        console.error("Weather fetch error:", err);
      }
    };

    // Fetch Market Prices
    const fetchMarket = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/market`);
        setMarketPrices(res.data);
      } catch (err) {
        console.error("Market fetch error:", err);
      }
    };

    fetchWeather();
    fetchMarket();
  }, [i18n.language]);

  // Handlers
  const handleAuth = async (e) => {
    e.preventDefault();
    if (isSignup) {
      if (username && password && phone && age) {
        try {
          await axios.post(`${API_BASE_URL}/api/signup`, { username, password, phone, age });
          alert(t('signup_success') || 'Account created successfully!');
          setIsSignup(false);
        } catch (err) {
          console.error("Signup Error:", err);
          alert(err.response?.data?.error || "Signup failed. Please try again.");
        }
      } else {
        alert(t('error_fill_fields') || 'Please fill all fields');
      }
    } else {
      if (username && password) {
        try {
          const response = await axios.post(`${API_BASE_URL}/api/login`, { username, password });
          if (response.data.success) {
            setPhone(response.data.phone || '');
            setAge(response.data.age || '');
            setPage('home');
          }
        } catch (err) {
          console.error("Login Error:", err);
          alert(err.response?.data?.error || (t('error_credentials') || 'Please enter valid credentials'));
        }
      } else {
        alert(t('error_credentials') || 'Please enter valid credentials');
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/update-profile`, {
        username,
        phone,
        age
      });
      if (response.data.success) {
        alert(t('profile_updated') || 'Profile updated successfully!');
        setPage('home');
      }
    } catch (err) {
      console.error("Update Profile Error:", err);
      alert(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getRecommendation = async () => {
    if (!soilData.ph || !soilData.nitrogen || !soilData.phosphorus) {
      alert(t('error_fill_fields') || 'Please fill all required fields!');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/recommendate`, {
        ph: soilData.ph,
        nitrogen: soilData.nitrogen,
        phosphorus: soilData.phosphorus,
        moisture: soilData.moisture,
        soilType: soilData.soilType
      });

      const data = response.data;

      // Map the backend response to the frontend state
      setRecommendation({
        primaryCrop: data.crop,
        crops: data.top_crops || [],
        expected_yield: data.expected_yield,
        confidence: data.confidence,
        season: data.season || 'N/A',
        irrigation: data.irrigation || 'irrigation_medium',
        fertilizer: `N:${soilData.nitrogen} P:${soilData.phosphorus}`,
        estimated_profit: data.estimated_profit || 'N/A',
        notes: data.advice_key || data.advice
      });

      // Announce the result
      setTimeout(() => {
        const translatedCrop = t(data.crop);
        let announcement = translatedCrop;

        if (i18n.language === 'en') announcement = `The recommended crop is ${translatedCrop}`;
        else if (i18n.language === 'hi') announcement = `आपके लिए सुझाई गई फसल ${translatedCrop} है`;
        else if (i18n.language === 'te') announcement = `మీకు సిఫార్సు చేయబడిన పంట ${translatedCrop}`;
        else if (i18n.language === 'ta') announcement = `உங்களுக்கு பரிந்துரைக்கப்பட்ட பயிர் ${translatedCrop}`;
        else if (i18n.language === 'bn') announcement = `আপনার জন্য প্রস্তাবित ফসল হলো ${translatedCrop}`;
        else if (i18n.language === 'mr') announcement = `तुमच्यासाठी शिफारस केलेले पीक ${translatedCrop} आहे`;
        else if (i18n.language === 'or') announcement = `ଆପଣଙ୍କ ପାଇଁ ସୁପାରିଶ କରାଯାଇଥିବା ଫସଲ ହେଉଛି ${translatedCrop}`;

        speakText(announcement);
      }, 1000);

      setPage('soil_result');
    } catch (error) {
      console.error("Soil recommendation error:", error);
      alert(t('error_connect_ai') || "Soil server unreachable");
    } finally {
      setLoading(false);
    }
  };

  const analyzeDisease = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setDiseaseResult(null);

    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      // Updated to point to the main backend on port 5000
      const response = await axios.post(`${API_BASE_URL}/predict`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = response.data;
      if (data.error) {
        alert("Error: " + data.error);
        return;
      }

      setDiseaseResult({
        disease_key: data.disease_key,
        confidence: data.confidence,
        severity_key: data.severity_key || 'severity_moderate',
        remedy_key: data.remedy_key,
        prevention_key: data.prevention_key || 'prevention_tips',
        is_plant: data.is_plant,
        debug_label: data.debug_label
      });

      // Announce Disease Result logic
      setTimeout(() => {
        let textToRead = "";
        if (data.is_plant) {
          textToRead += `${t(data.disease_key)}. `;
          textToRead += `${t('remedy')} ${t(data.remedy_key)}`;
        } else {
          textToRead += t('disease_unknown_object');
        }
        speakText(textToRead);
      }, 500);

    } catch (error) {
      console.error("Disease detection error:", error);
      alert(t('error_connect_ai') || "AI Server unreachable");
    }
  };

  const speakText = (text) => {
    if (!window.speechSynthesis) {
      console.error("Speech Synthesis not supported");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'te': 'te-IN',
      'ta': 'ta-IN',
      'bn': 'bn-IN',
      'mr': 'mr-IN',
      'or': 'or-IN'
    };
    utterance.lang = langMap[i18n.language] || 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  // Generic Voice Input Handler
  const performVoiceInput = (setCallback, fieldName = null) => {
    console.log(`[VOICE] Attempting start for field: ${fieldName}`);

    // Check for Secure Context (Required for Speech API on non-localhost)
    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      alert("Microphone requires a secure HTTPS connection.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error("[VOICE] SpeechRecognition NOT supported in this browser.");
      alert(t('voice_not_supported') || "Voice input not supported in this browser.");
      return;
    }

    // Stop any existing recognition instance
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) { }
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = false;

    const langMap = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'te': 'te-IN',
      'ta': 'ta-IN',
      'bn': 'bn-IN',
      'mr': 'mr-IN',
      'or': 'or-IN'
    };

    recognition.lang = langMap[i18n.language] || 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      if (fieldName) setActiveVoiceField(fieldName);
    };

    recognition.onend = () => {
      setIsListening(false);
      setActiveVoiceField(null);
    };

    recognition.onresult = (e) => {
      let text = e.results[0][0].transcript;
      console.log(`[VOICE] Transcript for ${fieldName}: "${text}"`);
      if (text) {
        const numberMap = {
          'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10',
          'ಶೂನ್ಯ': '0', 'ಒಂದು': '1', 'ಎರಡು': '2', 'ಮೂರು': '3', 'ನಾಲ್ಕು': '4', 'ಐದು': '5', 'ಆರು': '6', 'ಏಳು': '7', 'ಎಂಟು': '8', 'ಒಂಬತ್ತು': '9', 'ಹತ್ತು': '10',
          'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4', 'पाँच': '5', 'छह': '6', 'सात': '7', 'आठ': '8', 'नौ': '9', 'दस': '10',
          'సున్నా': '0', 'ఒకటి': '1', 'రెండు': '2', 'మూడు': '3', 'నాలుగు': '4', 'ఐదు': '5', 'ఆరు': '6', 'ఏడు': '7', 'ఎనిమిది': '8', 'తొమ్మిది': '9', 'పది': '10',
          'பூஜ்ஜியம்': '0', 'ஒன்று': '1', 'இரண்டு': '2', 'மூன்று': '3', 'நான்கு': '4', 'ஐந்து': '5', 'ஆறு': '6', 'ஏழு': '7', 'எட்டு': '8', 'ஒன்பது': '9', 'பத்து': '10',
          'শূন্য': '0', 'এক': '1', 'দুই': '2', 'তিন': '3', 'চার': '4', 'পাঁচ': '5', 'ছয়': '6', 'সাত': '7', 'আট': '8', 'নয়': '9', 'দশ': '10',
          'ଶୂନ୍ୟ': '0', 'ଏକ': '1', 'ଦୁଇ': '2', 'ତିନି': '3', 'ଚାରି': '4', 'ପାଞ୍ଚ': '5', 'ଛଅ': '6', 'ସାତ': '7', 'ଆଠ': '8', 'ନଅ': '9', 'ଦଶ': '10'
        };

        if (fieldName && !['chat', 'username', 'soilType'].includes(fieldName)) {
          if (numberMap[text.trim()]) {
            text = numberMap[text.trim()];
          } else {
            const extracted = text.replace(/[^0-9.]/g, '');
            if (extracted) text = extracted;
            else return;
          }
        }

        if (fieldName === 'soilType') {
          const soilMap = {
            'red': 'red', 'लाल': 'red', 'செம்மண்': 'red', 'ନାଲି': 'red', 'লাল': 'red',
            'black': 'black', 'काली': 'black', 'கரிசல்': 'black', 'କଳା': 'black', 'কালো': 'black',
            'sandy': 'sandy', 'रेतीली': 'sandy', 'மணல்': 'sandy', 'ବାଲିଆ': 'sandy', 'বেলে': 'sandy',
            'clay': 'clay', 'चिकनी': 'clay', 'களிமண்': 'clay', 'ଚିକିଟା': 'clay', 'কাদামাটি': 'clay',
            'loamy': 'loamy', 'दोमट': 'loamy', 'வண்டல்': 'loamy', 'ଦୋମଟ': 'loamy',
            'mica': 'mica', 'अभ्रक': 'mica', 'మైకా': 'mica', 'மைகா': 'mica'
          };
          let foundValue = null;
          for (let key in soilMap) {
            if (text.toLowerCase().includes(key)) {
              foundValue = soilMap[key];
              break;
            }
          }
          if (foundValue) text = foundValue;
          else if (!['loamy', 'sandy', 'clay', 'black', 'red', 'laterite', 'yellow', 'mica'].includes(text.toLowerCase())) return;
        }
        setCallback(text);
      }
    };

    recognition.onerror = (e) => {
      console.error("Speech Error", e);
      setIsListening(false);
      setActiveVoiceField(null);
      if (e.error === 'not-allowed') {
        alert(t('voice_permission_denied') || 'Microphone permission denied. Please allow access.');
      }
    };

    recognition.start();
  };

  // Helper to read the page content
  const readPageContent = () => {
    let textToRead = "";
    if (page === 'soil_result' && recommendation) {
      textToRead += `${t('recommended_crops')}. ${t(recommendation.primaryCrop)}. `;
      textToRead += `${t('yield')} ${recommendation.expected_yield} quintal per hectare. `;
      textToRead += `${t('season')} ${t(recommendation.season)}. `;
      textToRead += `${t('expert_advice')} ${t(recommendation.notes)}`;
    } else if (page === 'disease' && diseaseResult) {
      textToRead += `${t(diseaseResult.disease_key)}. `;
      textToRead += `${t('remedy')} ${t(diseaseResult.remedy_key)}`;
    } else {
      textToRead = t('app_tagline');
    }
    speakText(textToRead);
  };

  const startVoiceInput = () => {
    performVoiceInput(setChatInput, 'chat');
  };

  const startUsernameVoice = () => {
    performVoiceInput(setUsername, 'username');
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;

    const userMsg = { role: 'user', text: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    const currentInput = chatInput;
    setChatInput('');

    try {
      const response = await axios.post(`${API_BASE_URL}/api/chat`, {
        message: currentInput,
        language: i18n.language
      });

      setChatHistory(prev => [...prev, {
        role: 'bot',
        text: response.data.text
      }]);
    } catch (err) {
      console.error("Chat Error:", err);
      setChatHistory(prev => [...prev, {
        role: 'bot',
        text: t('error_connect_ai') || "I'm having trouble connecting to my brain right now. Please try again soon!"
      }]);
    }
  };

  // LOGIN PAGE
  if (page === 'login') {
    return (
      <div className="login-container">
        <div className="login-background"></div>
        <div className="govt-badge">
          <div className="govt-icon">🏛️</div>
          <div className="govt-text">
            <div className="govt-name">{t('govt_sub')}</div>
            <div className="govt-dept">{t('govt_title')}</div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-header">
            <div className="app-icon">🌾</div>
            <h1 className="app-title">{t('app_name')}</h1>
            <p className="app-subtitle">{t('app_tagline') || 'Smart Agriculture Advisory System'}</p>
          </div>

          <form onSubmit={handleAuth} className="login-form">
            <div className="form-field">
              <label>{t('username')}</label>
              <div className="input-with-icon">
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder={t('username_placeholder') || 'Enter Farmer ID or Mobile'}
                  required
                />
                <button type="button" onClick={startUsernameVoice} className="btn-icon-input" title="Speak Name">
                  🎤
                </button>
              </div>
            </div>

            {isSignup && (
              <>
                <div className="form-field">
                  <label>{t('phone_number') || 'Phone Number'}</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    required
                  />
                </div>
                <div className="form-field">
                  <label>{t('age') || 'Age'}</label>
                  <input
                    type="number"
                    value={age}
                    onChange={e => setAge(e.target.value)}
                    placeholder="e.g. 45"
                    required
                    min="18"
                    max="100"
                  />
                </div>
              </>
            )}
            <div className="form-field">
              <label>{t('password')}</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn-login">
              {isSignup ? t('signup_link') : t('login_btn')}
            </button>
          </form>

          <div className="login-footer">
            <button className="link-btn" onClick={() => setIsSignup(!isSignup)}>
              {isSignup ? t('back_to_login') : t('signup_msg')}
            </button>
          </div>

          <div className="language-selector">
            <label>{t('select_language') || 'Language'}</label>
            <select
              value={i18n.language}
              onChange={(e) => i18n.changeLanguage(e.target.value)}
              className="lang-dropdown"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="bn">বাংলা (Bengali)</option>
              <option value="mr">मराठी (Marathi)</option>
              <option value="or">ଓଡ଼ିଆ (Odia)</option>
            </select>
          </div>
        </div>
      </div>
    );
  }

  // MAIN APP LAYOUT
  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <div className="logo" onClick={() => setPage('home')}>
            <span className="logo-icon">🌾</span>
            <span className="logo-text">{t('app_name')}</span>
          </div>
          <div className="govt-label">{t('govt_sub')}</div>
        </div>
        <div className="header-right">
          <div className="user-badge" onClick={() => setPage('profile')} style={{ cursor: 'pointer' }} title={t('edit_profile') || 'Edit Profile'}>
            <span className="user-icon">👤</span>
            <span className="user-name">{t('welcome_user')} {username}</span>
            <span style={{ marginLeft: '5px', fontSize: '0.8rem' }}>⚙️</span>
          </div>
          <select
            value={i18n.language}
            onChange={(e) => i18n.changeLanguage(e.target.value)}
            className="lang-select-header"
          >
            <option value="en">EN</option>
            <option value="hi">हि</option>
            <option value="te">తె</option>
            <option value="ta">த</option>
            <option value="bn">বা</option>
            <option value="mr">म</option>
            <option value="or">ଓ</option>
          </select>
          <button className="btn-logout" onClick={() => setPage('login')}>
            {t('logout') || 'Logout'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">

        {/* DASHBOARD */}
        {page === 'home' && (
          <div className="dashboard">
            <h1 className="page-title">{t('dashboard_title')}</h1>

            {/* Quick Stats */}
            <div className="stats-grid">
              <div className="stat-card weather-card">
                <div className="stat-icon">⛅</div>
                <div className="stat-content">
                  <div className="stat-label">{t('weather') || 'Weather'}</div>
                  <div className="stat-value">{weather.temp}</div>
                  <div className="stat-detail">{t(weather.condition)}</div>
                </div>
              </div>
              <div className="stat-card market-card">
                <div className="stat-icon">📈</div>
                <div className="stat-content">
                  <div className="stat-label">{t('market') || 'Market'}</div>
                  <div className="stat-value">{marketPrices[0]?.price || 'N/A'}</div>
                  <div className="stat-detail">
                    {t(marketPrices[0]?.crop) || 'Loading...'}
                    <span className={`trend-${marketPrices[0]?.trend === '↑' ? 'up' : 'down'}`}> {marketPrices[0]?.trend}</span>
                  </div>
                </div>
              </div>
              <div className="stat-card alert-card">
                <div className="stat-icon">🔔</div>
                <div className="stat-content">
                  <div className="stat-label">{t('alerts') || 'Alerts'}</div>
                  <div className="stat-value">2</div>
                  <div className="stat-detail">{t('new_alerts') || 'New Updates'}</div>
                </div>
              </div>
              <div className="stat-card profile-card" onClick={() => setPage('profile')} style={{ cursor: 'pointer' }}>
                <div className="stat-icon">👤</div>
                <div className="stat-content">
                  <div className="stat-label">{t('phone_number') || 'Phone Number'}</div>
                  <div className="stat-value" style={{ fontSize: '1.2rem' }}>{phone || '---'}</div>
                  <div className="stat-detail">{t('age') || 'Age'}: {age || '--'}</div>
                </div>
              </div>
            </div>

            {/* Main Services */}
            <div className="services-grid">
              <div className="service-card soil-service" onClick={() => setPage('soil_input')}>
                <div className="service-icon">🧪</div>
                <h3 className="service-title">{t('card_soil_title')}</h3>
                <p className="service-desc">{t('card_soil_desc')}</p>
                <button className="btn-service">{t('get_started') || 'Get Started'} →</button>
              </div>

              <div className="service-card disease-service" onClick={() => setPage('disease')}>
                <div className="service-icon">📸</div>
                <h3 className="service-title">{t('card_disease_title')}</h3>
                <p className="service-desc">{t('card_disease_desc')}</p>
                <button className="btn-service">{t('scan_now') || 'Scan Now'} →</button>
              </div>

              <div className="service-card market-service" onClick={() => setPage('market')}>
                <div className="service-icon">💰</div>
                <h3 className="service-title">{t('market_prices') || 'Market Prices'}</h3>
                <p className="service-desc">{t('market_desc') || 'Live crop prices and trends'}</p>
                <button className="btn-service">{t('view_prices') || 'View Prices'} →</button>
              </div>
            </div >
          </div >
        )
        }

        {/* SOIL INPUT PAGE */}
        {
          page === 'soil_input' && (
            <div className="content-page">
              <button className="btn-back" onClick={() => setPage('home')}>
                ← {t('back') || 'Back'}
              </button>

              <div className="page-card">
                <div className="page-header">
                  <div className="page-icon">🧪</div>
                  <div>
                    <h2 className="page-heading">{t('enter_soil_details')}</h2>
                    <p className="page-subheading">{t('soil_instruction') || 'Enter your soil test results below'}</p>
                  </div>
                </div>

                <div className="input-grid">
                  <div className="input-field">
                    <label className="input-label">{t('ph_level')} *</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={soilData.ph}
                        onChange={e => setSoilData({ ...soilData, ph: e.target.value })}
                        placeholder="6.5"
                        className="input-box"
                      />
                      <button
                        type="button"
                        onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, ph: val })), 'ph')}
                        className={`btn-icon-input ${activeVoiceField === 'ph' ? 'listening-pulse' : ''}`}
                      >
                        {activeVoiceField === 'ph' ? '🔴' : '🎤'}
                      </button>
                    </div>
                    <span className="input-hint">Range: 5.5 - 8.5</span>
                  </div>

                  <div className="input-field">
                    <label className="input-label">{t('nitrogen')} *</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={soilData.nitrogen}
                        onChange={e => setSoilData({ ...soilData, nitrogen: e.target.value })}
                        placeholder="120"
                        className="input-box"
                      />
                      <button
                        type="button"
                        onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, nitrogen: val })), 'nitrogen')}
                        className={`btn-icon-input ${activeVoiceField === 'nitrogen' ? 'listening-pulse' : ''}`}
                      >
                        {activeVoiceField === 'nitrogen' ? '🔴' : '🎤'}
                      </button>
                    </div>
                    <span className="input-hint">kg/ha</span>
                  </div>

                  <div className="input-field">
                    <label className="input-label">{t('phosphorus')} *</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={soilData.phosphorus}
                        onChange={e => setSoilData({ ...soilData, phosphorus: e.target.value })}
                        placeholder="45"
                        className="input-box"
                      />
                      <button
                        type="button"
                        onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, phosphorus: val })), 'phosphorus')}
                        className={`btn-icon-input ${activeVoiceField === 'phosphorus' ? 'listening-pulse' : ''}`}
                      >
                        {activeVoiceField === 'phosphorus' ? '🔴' : '🎤'}
                      </button>
                    </div>
                    <span className="input-hint">kg/ha</span>
                  </div>

                  <div className="input-field">
                    <label className="input-label">{t('moisture')}</label>
                    <div className="input-with-icon">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={soilData.moisture}
                        onChange={e => setSoilData({ ...soilData, moisture: e.target.value })}
                        placeholder="20"
                        className="input-box"
                      />
                      <button
                        type="button"
                        onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, moisture: val })), 'moisture')}
                        className={`btn-icon-input ${activeVoiceField === 'moisture' ? 'listening-pulse' : ''}`}
                      >
                        {activeVoiceField === 'moisture' ? '🔴' : '🎤'}
                      </button>
                    </div>
                    <span className="input-hint">%</span>
                  </div>

                  <div className="input-field full-width">
                    <label className="input-label">{t('soil_type')}</label>
                    <div className="input-with-icon">
                      <select
                        value={soilData.soilType}
                        onChange={e => setSoilData({ ...soilData, soilType: e.target.value })}
                        className="input-box"
                        style={{ cursor: 'pointer' }}
                      >
                        <option value="loamy">{t('soil_loamy')}</option>
                        <option value="sandy">{t('soil_sandy')}</option>
                        <option value="clay">{t('soil_clay')}</option>
                        <option value="black">{t('soil_black') || 'Black Soil'}</option>
                        <option value="red">{t('soil_red') || 'Red Soil'}</option>
                        <option value="laterite">{t('soil_laterite') || 'Laterite Soil'}</option>
                        <option value="yellow">{t('soil_yellow') || 'Yellow Soil'}</option>
                        <option value="mica">{t('soil_mica') || 'Mica-rich Soil'}</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, soilType: val })), 'soilType')}
                        className={`btn-icon-input ${activeVoiceField === 'soilType' ? 'listening-pulse' : ''}`}
                        title="Say your soil type"
                      >
                        {activeVoiceField === 'soilType' ? '🔴' : '🎤'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="action-buttons">
                  {loading ? (
                    <div className="loader">{t('processing_msg')}</div>
                  ) : (
                    <button className="btn-primary" onClick={getRecommendation}>
                      {t('get_recommendation_btn')} 🚀
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        }

        {/* SOIL RESULT PAGE */}
        {
          page === 'soil_result' && recommendation && (
            <div className="content-page">
              <button className="btn-back" onClick={() => setPage('soil_input')}>
                ← {t('back') || 'Back'}
              </button>

              <div className="result-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="result-badge">✅ {t('ai_verified') || 'AI Verified'}</div>
                  <button onClick={readPageContent} className="btn-icon-input" style={{ fontSize: '1.5rem' }} title="Read Aloud">🔊</button>
                </div>
                <h2 className="result-title">{t('recommended_crops') || 'Recommended Crops'}</h2>

                <div className="crop-highlight floating-card">
                  <div className="crop-icon moving-icon">🌾</div>
                  <div className="crop-name">{t(recommendation.primaryCrop)}</div>
                  <div className="crop-subtitle">{t('best_match') || 'Best Match for Your Soil'}</div>
                </div>

                <div className="result-grid">
                  <div className="result-item">
                    <span className="result-label">{t('yield')}</span>
                    <span className="result-value">{recommendation.expected_yield} {t('unit_yield')}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">{t('profit')}</span>
                    <span className="result-value">{recommendation.estimated_profit}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">{t('confidence')}</span>
                    <span className="result-value">{recommendation.confidence}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">{t('season') || 'Season'}</span>
                    <span className="result-value">{t(recommendation.season)}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">{t('irrigation') || 'Irrigation'}</span>
                    <span className="result-value">{t(recommendation.irrigation)}</span>
                  </div>
                </div>

                <div className="alternatives">
                  <h4>{t('alternative_crops') || 'Alternative Crops'}</h4>
                  <div className="crop-tags">
                    {recommendation.crops.slice(1).map((crop, i) => (
                      <span key={i} className="crop-tag">{t(crop)}</span>
                    ))}
                  </div>
                </div>

                <div className="advice-box">
                  <h4>💡 {t('expert_advice') || 'Expert Advice'}</h4>
                  <p>{t(recommendation.notes)}</p>
                  <p><strong>{t('fertilizer') || 'Fertilizer'}:</strong> {recommendation.fertilizer}</p>
                </div>
              </div>
            </div>
          )
        }

        {/* DISEASE DETECTION PAGE */}
        {
          page === 'disease' && (
            <div className="content-page">
              <button className="btn-back" onClick={() => setPage('home')}>
                ← {t('back') || 'Back'}
              </button>

              <div className="page-card">
                <div className="page-header">
                  <div className="page-icon">📸</div>
                  <div>
                    <h2 className="page-heading">{t('card_disease_title')}</h2>
                    <p className="page-subheading">{t('disease_instruction') || 'Upload a clear photo of the affected leaf'}</p>
                  </div>
                </div>

                <div
                  className="upload-area"
                  onClick={() => document.getElementById('file-input').click()}
                >
                  {image ? (
                    <img src={image} alt="Upload" className="uploaded-image" />
                  ) : (
                    <div className="upload-placeholder">
                      <div className="upload-icon">☁️</div>
                      <div className="upload-text">{t('upload_instruction')}</div>
                      <div className="upload-hint">{t('upload_hint') || 'Click or drag image here'}</div>
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  id="file-input"
                  hidden
                  accept="image/*"
                  onChange={e => {
                    if (e.target.files[0]) {
                      setImage(URL.createObjectURL(e.target.files[0]));
                      setSelectedFile(e.target.files[0]);
                      setDiseaseResult(null);
                    }
                  }}
                />

                {image && !diseaseResult && (
                  <div className="action-buttons">
                    {loading ? (
                      <div className="loader">{t('analyzing') || 'Analyzing...'}</div>
                    ) : (
                      <button className="btn-primary" onClick={analyzeDisease}>
                        {t('analyze_disease_btn')} 🔍
                      </button>
                    )}
                  </div>
                )}

                {diseaseResult && (
                  <div className="disease-result">
                    <div className="disease-header">
                      <div>
                        <h3>
                          {diseaseResult.is_plant
                            ? t(diseaseResult.disease_key)
                            : `${t('disease_unknown_object') || 'Unknown Object'} (${diseaseResult.debug_label})`}
                        </h3>
                        <div className="confidence-badge">{diseaseResult.confidence}</div>
                      </div>
                      <button onClick={readPageContent} className="btn-icon-input" style={{ fontSize: '1.5rem' }} title="Read Aloud">🔊</button>
                    </div>
                    <div className="severity-indicator">
                      <span>{t('severity') || 'Severity'}:</span>
                      <span className={`severity ${diseaseResult.severity_key.replace('severity_', '')}`}>
                        {t(diseaseResult.severity_key)}
                      </span>
                    </div>
                    <div className="remedy-section">
                      <h4>💊 {t('remedy')}</h4>
                      <p>{t(diseaseResult.remedy_key)}</p>
                    </div>
                    <div className="prevention-section">
                      <h4>🛡️ {t('prevention') || 'Prevention'}</h4>
                      <p>{t(diseaseResult.prevention_key)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        }

        {/* MARKET PRICES PAGE */}
        {
          page === 'market' && (() => {
            // Generate chart data based on selected period and crop
            const historicalData = generateHistoricalPrices(chartPeriod, selectedCrop);

            // Chart.js configuration with farm-friendly styling
            const chartData = {
              labels: historicalData.labels,
              datasets: [
                {
                  label: t(selectedCrop) + ' ' + (t('price_per_quintal') || '(₹/Quintal)'),
                  data: historicalData.data,
                  fill: true,
                  backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 350);
                    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.35)');
                    gradient.addColorStop(0.5, 'rgba(132, 204, 22, 0.2)');
                    gradient.addColorStop(1, 'rgba(234, 179, 8, 0.05)');
                    return gradient;
                  },
                  borderColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, context.chart.width, 0);
                    gradient.addColorStop(0, '#eab308');
                    gradient.addColorStop(0.5, '#84cc16');
                    gradient.addColorStop(1, '#22c55e');
                    return gradient;
                  },
                  borderWidth: 4,
                  tension: 0.4,
                  pointRadius: 7,
                  pointBackgroundColor: '#22c55e',
                  pointBorderColor: '#ffffff',
                  pointBorderWidth: 3,
                  pointHoverRadius: 10,
                  pointHoverBackgroundColor: '#ffffff',
                  pointHoverBorderColor: '#22c55e',
                  pointHoverBorderWidth: 4,
                  shadowOffsetX: 0,
                  shadowOffsetY: 4,
                  shadowBlur: 15,
                  shadowColor: 'rgba(34, 197, 94, 0.4)',
                },
              ],
            };

            const chartOptions = {
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: 'top',
                  labels: {
                    color: '#166534',
                    font: {
                      size: 15,
                      family: "'Poppins', 'Inter', sans-serif",
                      weight: '700'
                    },
                    padding: 25,
                    usePointStyle: true,
                    pointStyle: 'circle'
                  }
                },
                tooltip: {
                  backgroundColor: 'rgba(20, 83, 45, 0.98)',
                  titleColor: '#bbf7d0',
                  bodyColor: '#dcfce7',
                  titleFont: { size: 15, weight: 'bold', family: "'Poppins', sans-serif" },
                  bodyFont: { size: 14, family: "'Poppins', sans-serif" },
                  padding: 18,
                  borderColor: 'rgba(34, 197, 94, 0.5)',
                  borderWidth: 2,
                  cornerRadius: 14,
                  displayColors: false,
                  boxShadow: '0 10px 30px rgba(34, 197, 94, 0.3)',
                  callbacks: {
                    title: (items) => `🌾 ${items[0].label}`,
                    label: (item) => `💰 ₹ ${item.raw.toLocaleString('en-IN')} / ${t('quintal') || 'Quintal'}`
                  }
                }
              },
              scales: {
                x: {
                  grid: {
                    color: 'rgba(34, 197, 94, 0.15)',
                    drawBorder: false,
                  },
                  ticks: {
                    color: '#166534',
                    font: { size: 12, weight: '600' },
                    padding: 8
                  }
                },
                y: {
                  grid: {
                    color: 'rgba(34, 197, 94, 0.15)',
                    drawBorder: false,
                  },
                  ticks: {
                    color: '#166534',
                    font: { size: 12, weight: '600' },
                    padding: 12,
                    callback: (value) => '₹' + value.toLocaleString('en-IN')
                  },
                  beginAtZero: false
                }
              },
              interaction: {
                intersect: false,
                mode: 'index'
              },
              animation: {
                duration: 800,
                easing: 'easeInOutQuart'
              }
            };

            return (
              <div className="content-page">
                <button className="btn-back" onClick={() => setPage('home')}>
                  ← {t('back') || 'Back'}
                </button>

                <div className="page-card market-dashboard">
                  <div className="page-header">
                    <div className="page-icon">�</div>
                    <div>
                      <h2 className="page-heading">{t('market_prices') || 'Market Prices'}</h2>
                      <p className="page-subheading">{t('market_updated') || 'Updated today at 10:00 AM'}</p>
                    </div>
                  </div>

                  {/* Crop Selector */}
                  <div className="chart-controls">
                    <div className="crop-selector">
                      <label>{t('select_crop') || 'Select Crop'}:</label>
                      <select
                        value={selectedCrop}
                        onChange={(e) => setSelectedCrop(e.target.value)}
                        className="crop-select"
                      >
                        <option value="crop_wheat">{t('crop_wheat')}</option>
                        <option value="crop_rice">{t('crop_rice')}</option>
                        <option value="crop_maize">{t('crop_maize')}</option>
                        <option value="crop_mustard">{t('crop_mustard') || 'Mustard'}</option>
                        <option value="crop_potato">{t('crop_potato') || 'Potato'}</option>
                      </select>
                    </div>

                    {/* Period Selection Buttons */}
                    <div className="period-buttons">
                      <button
                        className={`period-btn ${chartPeriod === 'week' ? 'active' : ''}`}
                        onClick={() => setChartPeriod('week')}
                      >
                        📅 {t('last_week') || 'Last Week'}
                      </button>
                      <button
                        className={`period-btn ${chartPeriod === 'month' ? 'active' : ''}`}
                        onClick={() => setChartPeriod('month')}
                      >
                        📆 {t('last_month') || 'Last Month'}
                      </button>
                      <button
                        className={`period-btn ${chartPeriod === 'year' ? 'active' : ''}`}
                        onClick={() => setChartPeriod('year')}
                      >
                        🗓️ {t('last_year') || 'Last Year'}
                      </button>
                    </div>
                  </div>

                  {/* Line Chart Container */}
                  <div className="chart-container">
                    <Line data={chartData} options={chartOptions} />
                  </div>

                  {/* Current Price Summary */}
                  <div className="price-summary">
                    <div className="summary-item current-price">
                      <span className="summary-label">{t('current_price') || 'Current Price'}</span>
                      <span className="summary-value">₹{historicalData.data[historicalData.data.length - 1]?.toLocaleString('en-IN')}</span>
                      <span className="summary-unit">/ {t('quintal') || 'Quintal'}</span>
                    </div>
                    <div className="summary-item price-change">
                      <span className="summary-label">{t('price_change') || 'Change'}</span>
                      {(() => {
                        const change = historicalData.data[historicalData.data.length - 1] - historicalData.data[0];
                        const percentage = ((change / historicalData.data[0]) * 100).toFixed(1);
                        const isPositive = change >= 0;
                        return (
                          <span className={`summary-value ${isPositive ? 'positive' : 'negative'}`}>
                            {isPositive ? '↑' : '↓'} {Math.abs(percentage)}%
                          </span>
                        );
                      })()}
                    </div>
                    <div className="summary-item price-range">
                      <span className="summary-label">{t('price_range') || 'Range'}</span>
                      <span className="summary-value range">
                        ₹{Math.min(...historicalData.data).toLocaleString('en-IN')} - ₹{Math.max(...historicalData.data).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Current Market Prices Table */}
                  <div className="market-section">
                    <h3 className="section-title">📊 {t('todays_rates') || "Today's Rates"}</h3>
                    <div className="market-list">
                      {marketPrices.map((item, i) => {
                        const priceNum = parseInt(item.price.replace(/[₹,]/g, ''));
                        return (
                          <div
                            key={i}
                            className={`market-item ${selectedCrop === item.crop ? 'selected' : ''}`}
                            onClick={() => setSelectedCrop(item.crop)}
                          >
                            <div className="market-crop">{t(item.crop)}</div>
                            <div className="market-price">₹{priceNum.toLocaleString('en-IN')} / {t('quintal') || 'q'}</div>
                            <div className={`market-trend ${item.trend === '↑' ? 'up' : item.trend === '↓' ? 'down' : 'stable'}`}>
                              {item.trend}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="trend-legend" style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '15px', fontSize: '0.85rem', color: '#14532d', background: 'rgba(255,255,255,0.5)', padding: '8px', borderRadius: '8px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', background: '#dcfce7', borderRadius: '50%', color: '#16a34a', fontWeight: 'bold', fontSize: '1.2rem' }}>↑</span>
                        {t('trend_up') || 'Rising'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', background: '#fee2e2', borderRadius: '50%', color: '#dc2626', fontWeight: 'bold', fontSize: '1.2rem' }}>↓</span>
                        {t('trend_down') || 'Falling'}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', background: '#fef9c3', borderRadius: '50%', color: '#ca8a04', fontWeight: 'bold', fontSize: '1.2rem' }}>→</span>
                        {t('trend_stable') || 'Stable'}
                      </span>
                    </div>
                  </div>

                  {/* Market Price Analysis Bar Chart */}
                  {(() => {
                    const parsePrice = (priceStr) => parseInt(priceStr.replace(/[₹,]/g, ''));

                    // Sort: Highest to Lowest
                    const priceData = marketPrices
                      .map(item => ({
                        crop: item.crop,
                        price: parsePrice(item.price),
                        label: t(item.crop)
                      }))
                      .sort((a, b) => b.price - a.price);

                    if (priceData.length === 0) return null;

                    const maxPrice = priceData[0];
                    const minPrice = priceData[priceData.length - 1];

                    const barData = {
                      labels: priceData.map(d => d.label),
                      datasets: [{
                        label: t('price_per_quintal') || 'Price (₹/Quintal)',
                        data: priceData.map(d => d.price),
                        backgroundColor: priceData.map(d => {
                          if (d.price === maxPrice.price) return 'rgba(234, 179, 8, 0.9)'; // Gold (High)
                          if (d.price === minPrice.price) return 'rgba(239, 68, 68, 0.8)'; // Red (Low)
                          return 'rgba(34, 197, 94, 0.7)'; // Green
                        }),
                        borderColor: priceData.map(d => {
                          if (d.price === maxPrice.price) return '#eab308';
                          if (d.price === minPrice.price) return '#ef4444';
                          return '#22c55e';
                        }),
                        borderWidth: 2,
                        borderRadius: 8,
                      }]
                    };

                    const barOptions = {
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          callbacks: {
                            label: (item) => `💰 ₹${item.raw.toLocaleString('en-IN')} / ${t('quintal') || 'Quintal'}`
                          },
                          backgroundColor: 'rgba(20, 83, 45, 0.95)',
                          titleColor: '#bbf7d0',
                          bodyColor: '#fff',
                          padding: 12,
                          cornerRadius: 10,
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: { color: 'rgba(34, 197, 94, 0.2)' },
                          ticks: {
                            color: '#166534',
                            font: { weight: '700', family: "'Poppins', sans-serif" },
                            callback: (value) => '₹' + value
                          },
                          title: {
                            display: true,
                            text: t('price_per_quintal') || 'Price (₹/Quintal)',
                            color: '#15803d',
                            font: { weight: 'bold' }
                          }
                        },
                        x: {
                          grid: { display: false },
                          ticks: {
                            color: '#166534',
                            font: { weight: '700', family: "'Poppins', sans-serif" }
                          }
                        }
                      }
                    };

                    const valueOnTopPlugin = {
                      id: 'valueOnTop',
                      afterDatasetsDraw(chart) {
                        const { ctx } = chart;
                        chart.data.datasets.forEach((dataset, i) => {
                          const meta = chart.getDatasetMeta(i);
                          meta.data.forEach((bar, index) => {
                            const value = dataset.data[index];
                            const isMax = value === maxPrice.price;
                            const isMin = value === minPrice.price;

                            ctx.fillStyle = isMax ? '#b45309' : (isMin ? '#b91c1c' : '#14532d');
                            ctx.font = isMax ? 'bold 13px Poppins' : 'bold 11px Poppins';
                            ctx.textAlign = 'center';
                            ctx.fillText('₹' + value.toLocaleString('en-IN'), bar.x, bar.y - 8);
                          });
                        });
                      }
                    };

                    return (
                      <div className="market-section" style={{ marginTop: '30px' }}>
                        <h3 className="section-title">📊 {t('production_analysis') || 'High vs Low Analysis'}</h3>
                        <div className="chart-container" style={{ height: '350px' }}>
                          <Bar data={barData} options={barOptions} plugins={[valueOnTopPlugin]} />
                        </div>
                        <div className="summary-item current-price" style={{ marginTop: '20px', textAlign: 'left', display: 'block', background: '#f0fdf4', padding: '15px', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <div style={{ color: '#854d0e', fontWeight: 'bold' }}>
                              🏆 {t('highest_price') || 'Highest'}: {maxPrice.label} (₹{maxPrice.price.toLocaleString('en-IN')})
                            </div>
                            <div style={{ color: '#991b1b', fontWeight: 'bold' }}>
                              📉 {t('lowest_price') || 'Lowest'}: {minPrice.label} (₹{minPrice.price.toLocaleString('en-IN')})
                            </div>
                          </div>
                          <p style={{ color: '#166534', fontSize: '0.95rem', lineHeight: '1.5', margin: 0 }}>
                            {t('market_insight') || 'Market Insight'}: <strong>{maxPrice.label}</strong> {t('is_trading_highest') || 'is trading at the highest price'}, while <strong>{minPrice.label}</strong> {t('is_trading_lowest') || 'is the most affordable option'}.
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            );
          })()
        }

        {/* PROFILE PAGE */}
        {
          page === 'profile' && (
            <div className="content-page">
              <button className="btn-back" onClick={() => setPage('home')}>
                ← {t('back') || 'Back'}
              </button>

              <div className="page-card">
                <div className="page-header">
                  <div className="page-icon">👤</div>
                  <div>
                    <h2 className="page-heading">{t('edit_profile') || 'Edit Profile'}</h2>
                    <p className="page-subheading">{t('update_details_msg') || 'Update your personal details below'}</p>
                  </div>
                </div>

                <form onSubmit={handleUpdateProfile} className="profile-form" style={{ maxWidth: '400px', margin: '20px auto' }}>
                  <div className="form-field">
                    <label>{t('username')}</label>
                    <input type="text" value={username} disabled className="input-box" style={{ background: '#f5f5f5' }} />
                  </div>
                  <div className="form-field">
                    <label>{t('phone_number') || 'Phone Number'}</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="input-box"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label>{t('age') || 'Age'}</label>
                    <input
                      type="number"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      className="input-box"
                      required
                      min="18"
                      max="100"
                    />
                  </div>
                  <button type="submit" className="btn-login" style={{ marginTop: '20px' }}>
                    {loading ? t('saving') || 'Saving...' : t('save_changes') || 'Save Changes'}
                  </button>
                </form>
              </div>
            </div>
          )
        }

      </main>

      {/* Chat Assistant */}
      <div className={`chat-widget ${showChat ? 'open' : 'closed'}`}>
        <div className="chat-header" onClick={() => setShowChat(!showChat)}>
          <span>💬 {t('chat_title') || 'Kisan Sahay'}</span>
          <span>{showChat ? '▼' : '▲'}</span>
        </div>
        {
          showChat && (
            <div className="chat-body">
              <div className="chat-messages">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`chat-message ${msg.role}`}>
                    <div className="message-avatar">{msg.role === 'bot' ? '🤖' : '👤'}</div>
                    <div className="message-text">{msg.text}</div>
                  </div>
                ))}
              </div>
              <div className="chat-input-area">
                <input
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && sendChat()}
                  placeholder={t('type_message') || 'Type your question...'}
                  className="chat-input"
                />
                <button
                  onClick={startVoiceInput}
                  className={`btn-voice ${isListening ? 'listening' : ''}`}
                  title="Speak Now"
                >
                  {isListening ? '🔴' : '🎤'}
                </button>
                <button onClick={sendChat} className="btn-send">➤</button>
              </div>
            </div>
          )
        }
      </div>
    </div>
  );
}

export default App;
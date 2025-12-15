import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './styles.css';

/* 
  FARM ASSIST PRO v7.0 - PREMIUM REDESIGN
  - Modern Glassmorphism UI
  - Full Multi-language Support
  - Voice-to-Text Integration
  - Weather & Market Features
*/

export default function App() {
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
  const [diseaseResult, setDiseaseResult] = useState(null);

  // Weather
  const [weather, setWeather] = useState({
    temp: '28°C',
    condition: 'weather_clear', // Key for translation
    humidity: '65%',
    rainfall: 'weather_low' // Key for translation
  });

  // Market Prices
  const [marketPrices, setMarketPrices] = useState([
    { crop: 'crop_wheat', price: '₹2,150/q', trend: '↑' },
    { crop: 'crop_rice', price: '₹1,950/q', trend: '↓' },
    { crop: 'crop_maize', price: '₹1,800/q', trend: '→' }
  ]);

  const [loading, setLoading] = useState(false);

  // Chat Assistant
  const [showChat, setShowChat] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // Initialize chat with translated welcome message
  useEffect(() => {
    setChatHistory([{ role: 'bot', text: t('chat_welcome') }]);
  }, [i18n.language, t]);

  // Handlers
  const handleAuth = (e) => {
    e.preventDefault();
    if (isSignup) {
      if (username && password && phone && age) {
        alert(t('signup_success') || 'Account created successfully!');
        setIsSignup(false);
        return;
      } else {
        alert(t('error_fill_fields') || 'Please fill all fields');
        return;
      }
    }
    if (username && password) {
      setPage('home');
    } else {
      alert(t('error_credentials') || 'Please enter valid credentials');
    }
  };

  const getRecommendation = () => {
    if (!soilData.ph || !soilData.nitrogen || !soilData.phosphorus) {
      alert(t('error_fill_fields') || 'Please fill all required fields!');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      // Store KEYS only, not translated strings
      setRecommendation({
        crops: ['crop_wheat', 'crop_mustard', 'crop_potato'],
        primaryCrop: 'crop_wheat',
        expected_yield: '45-50 q/ha',
        estimated_profit: '₹35,000-40,000',
        season: 'season_rabi',
        irrigation: 'irrigation_medium',
        fertilizer: 'NPK 120:60:40',
        notes: 'recommendation_note'
      });
      setLoading(false);
      setPage('soil_result');
    }, 1500);
  };

  const analyzeDisease = () => {
    if (!image) return;
    setLoading(true);
    setTimeout(() => {
      setDiseaseResult({
        name: t('disease_blight'),
        confidence: '94%',
        severity: t('severity_moderate'),
        remedy: t('remedy_fungicide'),
        prevention: t('prevention_tips') || 'Ensure proper drainage and avoid overhead irrigation.'
      });
      setLoading(false);
    }, 2000);
  };

  // Generic Voice Input Handler
  const performVoiceInput = (setCallback) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(t('voice_not_supported'));
      return;
    }
    const recognition = new SpeechRecognition();

    // Map internal language codes to BCP 47 tags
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

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.onresult = (e) => {
      const text = e.results[0][0].transcript;
      if (text) {
        setCallback(text);
      }
      setIsListening(false);
    };

    recognition.onerror = (e) => {
      console.error("Speech Error", e);
      setIsListening(false);
      if (e.error === 'not-allowed') {
        alert(t('voice_permission_denied') || 'Microphone permission denied. Please allow access.');
      }
    };

    recognition.start();
  };

  const startVoiceInput = () => {
    performVoiceInput(setChatInput);
  };

  const startUsernameVoice = () => {
    performVoiceInput(setUsername);
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    setChatHistory([...chatHistory, { role: 'user', text: chatInput }]);
    setTimeout(() => {
      setChatHistory(prev => [...prev, {
        role: 'bot',
        text: t('chat_response') || 'I can help you with soil analysis, disease detection, and farming advice. Please use the dashboard modules for detailed assistance.'
      }]);
    }, 1000);
    setChatInput('');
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
          <div className="user-badge">
            <span className="user-icon">👤</span>
            <span className="user-name">{t('welcome_user')} {username}</span>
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
                  <div className="stat-value">₹2,150</div>
                  <div className="stat-detail">{t('wheat_price') || 'Wheat/Quintal'}</div>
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
            </div>
          </div>
        )}

        {/* SOIL INPUT PAGE */}
        {page === 'soil_input' && (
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
                      onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, ph: val })))}
                      className="btn-icon-input"
                    >
                      🎤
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
                      onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, nitrogen: val })))}
                      className="btn-icon-input"
                    >
                      🎤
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
                      placeholder="50"
                      className="input-box"
                    />
                    <button
                      type="button"
                      onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, phosphorus: val })))}
                      className="btn-icon-input"
                    >
                      🎤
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
                      placeholder="40"
                      className="input-box"
                    />
                    <button
                      type="button"
                      onClick={() => performVoiceInput(val => setSoilData(prev => ({ ...prev, moisture: val })))}
                      className="btn-icon-input"
                    >
                      🎤
                    </button>
                  </div>
                  <span className="input-hint">%</span>
                </div>

                <div className="input-field full-width">
                  <label className="input-label">{t('soil_type')}</label>
                  <select
                    value={soilData.soilType}
                    onChange={e => setSoilData({ ...soilData, soilType: e.target.value })}
                    className="input-box"
                  >
                    <option value="loamy">{t('soil_loamy')}</option>
                    <option value="sandy">{t('soil_sandy')}</option>
                    <option value="clay">{t('soil_clay')}</option>
                    <option value="black">{t('soil_black') || 'Black Soil'}</option>
                    <option value="red">{t('soil_red') || 'Red Soil'}</option>
                  </select>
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
        )}

        {/* SOIL RESULT PAGE */}
        {page === 'soil_result' && recommendation && (
          <div className="content-page">
            <button className="btn-back" onClick={() => setPage('soil_input')}>
              ← {t('back') || 'Back'}
            </button>

            <div className="result-card">
              <div className="result-badge">✅ {t('ai_verified') || 'AI Verified'}</div>
              <h2 className="result-title">{t('recommended_crops') || 'Recommended Crops'}</h2>

              <div className="crop-highlight floating-card">
                <div className="crop-icon moving-icon">🌾</div>
                <div className="crop-name">{t(recommendation.primaryCrop)}</div>
                <div className="crop-subtitle">{t('best_match') || 'Best Match for Your Soil'}</div>
              </div>

              <div className="result-grid">
                <div className="result-item">
                  <span className="result-label">{t('yield')}</span>
                  <span className="result-value">{recommendation.expected_yield}</span>
                </div>
                <div className="result-item">
                  <span className="result-label">{t('profit')}</span>
                  <span className="result-value">{recommendation.estimated_profit}</span>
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
        )}

        {/* DISEASE DETECTION PAGE */}
        {page === 'disease' && (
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
                    <h3>{diseaseResult.name}</h3>
                    <div className="confidence-badge">{diseaseResult.confidence}</div>
                  </div>
                  <div className="severity-indicator">
                    <span>{t('severity') || 'Severity'}:</span>
                    <span className={`severity ${diseaseResult.severity.toLowerCase()}`}>
                      {diseaseResult.severity}
                    </span>
                  </div>
                  <div className="remedy-section">
                    <h4>💊 {t('remedy')}</h4>
                    <p>{diseaseResult.remedy}</p>
                  </div>
                  <div className="prevention-section">
                    <h4>🛡️ {t('prevention') || 'Prevention'}</h4>
                    <p>{diseaseResult.prevention}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MARKET PRICES PAGE */}
        {page === 'market' && (
          <div className="content-page">
            <button className="btn-back" onClick={() => setPage('home')}>
              ← {t('back') || 'Back'}
            </button>

            <div className="page-card">
              <div className="page-header">
                <div className="page-icon">💰</div>
                <div>
                  <h2 className="page-heading">{t('market_prices') || 'Market Prices'}</h2>
                  <p className="page-subheading">{t('market_updated') || 'Updated today at 10:00 AM'}</p>
                </div>
              </div>

              <div className="market-list">
                {marketPrices.map((item, i) => (
                  <div key={i} className="market-item">
                    <div className="market-crop">{t(item.crop)}</div>
                    <div className="market-price">{item.price}</div>
                    <div className={`market-trend ${item.trend === '↑' ? 'up' : item.trend === '↓' ? 'down' : 'stable'}`}>
                      {item.trend}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Chat Assistant */}
      <div className={`chat-widget ${showChat ? 'open' : 'closed'}`}>
        <div className="chat-header" onClick={() => setShowChat(!showChat)}>
          <span>💬 {t('chat_title') || 'Kisan Sahay'}</span>
          <span>{showChat ? '▼' : '▲'}</span>
        </div>
        {showChat && (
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
        )}
      </div>
    </div>
  );
}
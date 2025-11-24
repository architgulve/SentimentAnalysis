"use client"
import React, { useState, useCallback, useEffect } from 'react';
import { RefreshCcw, ThumbsUp, ThumbsDown, Meh, Sparkles, Zap } from 'lucide-react';

const API_URL = 'http://127.0.0.1:5000/analyze';

const FloatingOrb = ({ delay, duration, size, color }) => (
  <div
    className="absolute rounded-full blur-3xl opacity-20 animate-pulse"
    style={{
      width: size,
      height: size,
      background: color,
      animation: `float ${duration}s ease-in-out ${delay}s infinite`,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
    }}
  />
);

const getBaseSentimentStyle = (sentiment) => {
  switch (sentiment) {
    case 'positive':
      return {
        icon: <ThumbsUp className="w-12 h-12" />,
        gradient: 'from-emerald-400 via-green-400 to-teal-500',
        glow: 'shadow-[0_0_40px_rgba(16,185,129,0.6)]',
        label: 'Positive',
        barClass: 'bg-gradient-to-r from-emerald-400 to-green-500',
      };
    case 'negative':
      return {
        icon: <ThumbsDown className="w-12 h-12" />,
        gradient: 'from-rose-400 via-red-500 to-pink-500',
        glow: 'shadow-[0_0_40px_rgba(239,68,68,0.6)]',
        label: 'Negative',
        barClass: 'bg-gradient-to-r from-rose-400 to-red-500',
      };
    case 'neutral':
      return {
        icon: <Meh className="w-12 h-12" />,
        gradient: 'from-amber-400 via-yellow-400 to-orange-400',
        glow: 'shadow-[0_0_40px_rgba(251,191,36,0.6)]',
        label: 'Neutral',
        barClass: 'bg-gradient-to-r from-amber-400 to-yellow-400',
      };
    default:
      return {
        icon: <Meh className="w-12 h-12" />,
        gradient: 'from-gray-400 to-gray-500',
        glow: 'shadow-[0_0_20px_rgba(156,163,175,0.4)]',
        label: 'Awaiting Input',
        barClass: 'bg-gradient-to-r from-gray-400 to-gray-500',
      };
  }
};

const getWinningSentiment = (breakdown) => {
  if (!breakdown) return null;
  const sorted = Object.entries(breakdown).sort((a, b) => b[1] - a[1]);
  return {
    sentiment: sorted[0][0],
    confidence: sorted[0][1],
  };
};

const App = () => {
  const [reviewText, setReviewText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // useEffect(() => {
  //   const handleMouseMove = (e) => {
  //     setMousePosition({ x: e.clientX, y: e.clientY });
  //   };
  //   window.addEventListener('mousemove', handleMouseMove);
  //   return () => window.removeEventListener('mousemove', handleMouseMove);
  // }, []);

  const fetchWithRetry = useCallback(async (url, options, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url, options);
        if (response.ok) return response;
        throw new Error(`API returned status ${response.status}`);
      } catch (err) {
        if (i < retries - 1) {
          const delay = Math.pow(2, i) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
        } else {
          throw err;
        }
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetchWithRetry(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review_text: reviewText }),
      });

      const data = await response.json();
      if (data.error) {
        setError(data.error);
        return;
      }
      setResult(data);
    } catch (err) {
      setError('Could not connect to the analysis server. Ensure the Python API is running.');
    } finally {
      setLoading(false);
    }
  };

  const winning = result ? getWinningSentiment(result.breakdown) : null;
  const style = getBaseSentimentStyle(winning?.sentiment);

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated Background */}
      {/* <div className="absolute inset-0 overflow-hidden">
        <FloatingOrb delay={0} duration={20} size="400px" color="rgba(139, 92, 246, 0.3)" />
        <FloatingOrb delay={3} duration={25} size="300px" color="rgba(59, 130, 246, 0.3)" />
        <FloatingOrb delay={6} duration={22} size="350px" color="rgba(236, 72, 153, 0.3)" />
      </div> */}

      <div className="relative z-10 min-h-screen py-12 px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4 animate-[fadeIn_1s_ease-out]">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Zap className="w-8 h-8 text-purple-400 animate-pulse" />
              <h1 className="text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
                SentiMind AI
              </h1>
              <Zap className="w-8 h-8 text-cyan-400 animate-pulse" />
            </div>
            <p className="text-xl text-gray-300 font-light">
              Next-gen sentiment analysis powered by neural networks
            </p>
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Input Section */}
            <div className="space-y-6">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
                <textarea
                  className="relative w-full p-6 rounded-2xl bg-slate-800/80 backdrop-blur-xl border border-purple-500/30 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/50 text-white placeholder-gray-400 shadow-2xl transition-all duration-300"
                  rows={15}
                  placeholder="Paste your review here... ✨"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  disabled={loading}
                />
              </div>

              <button
                onClick={handleSubmit}
                className={`w-full group relative px-8 py-5 rounded-2xl text-white font-bold text-lg shadow-2xl transition-all duration-300 transform hover:scale-[1.02] ${
                  loading || !reviewText.trim()
                    ? 'bg-gray-700 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 hover:shadow-[0_0_40px_rgba(168,85,247,0.6)]'
                }`}
                disabled={loading || !reviewText.trim()}
              >
                <div className="flex items-center justify-center space-x-3">
                  {loading ? (
                    <>
                      <RefreshCcw className="w-6 h-6 animate-spin" />
                      <span>Analyzing Neural Patterns...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-6 h-6" />
                      <span>Analyze Sentiment</span>
                    </>
                  )}
                </div>
              </button>
            </div>

            {/* Right Column - Results Section */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600 to-purple-600 rounded-3xl blur opacity-20 group-hover:opacity-30 transition duration-500"></div>
              <div className="relative bg-slate-800/60 backdrop-blur-2xl border border-cyan-500/20 rounded-3xl p-8 shadow-2xl space-y-8 min-h-[500px]">
                {error && (
                  <div className="p-6 text-red-300 bg-red-900/30 border border-red-500/50 rounded-2xl backdrop-blur-xl animate-[shake_0.5s_ease-in-out]">
                    {error}
                  </div>
                )}

                {result && (
                  <>
                    {/* Main Result Card */}
                    <div className={`relative p-8 rounded-3xl bg-gradient-to-br ${style.gradient} ${style.glow} transform transition-all duration-700 animate-[slideUp_0.6s_ease-out]`}>
                      <div className="flex flex-col items-center justify-between space-y-6">
                        <div className="flex flex-col items-center space-y-4 text-center">
                          <div className="p-4 bg-white/20 rounded-2xl backdrop-blur-xl">
                            {style.icon}
                          </div>
                          <div>
                            <p className="text-white/80 text-sm font-medium uppercase tracking-widest">Detected Sentiment</p>
                            <p className="text-5xl font-black text-white mt-1">{style.label}</p>
                          </div>
                        </div>
                        <div className="text-center bg-white/10 backdrop-blur-xl rounded-2xl p-6 w-full">
                          <p className="text-white/80 text-sm font-medium uppercase tracking-widest">Confidence Level</p>
                          <p className="text-5xl font-black text-white mt-1">{(winning.confidence * 100).toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>

                    {/* Probability Breakdown */}
                    <div className="space-y-6">
                      <h3 className="text-2xl font-bold text-transparent bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text">
                        Neural Network Output
                      </h3>

                      <div className="space-y-5">
                        {Object.entries(result.breakdown)
                          .sort((a, b) => b[1] - a[1])
                          .map(([sent, prob], idx) => {
                            const sentStyle = getBaseSentimentStyle(sent);
                            const percentage = (prob * 100).toFixed(1);

                            return (
                              <div
                                key={sent}
                                className="group hover:scale-[1.02] transition-transform duration-300"
                                style={{ animationDelay: `${idx * 0.1}s` }}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-lg font-bold text-white uppercase tracking-wide">{sent}</span>
                                  <span className="text-2xl font-black text-white">{percentage}%</span>
                                </div>
                                <div className="relative h-6 bg-slate-700/50 rounded-full overflow-hidden backdrop-blur-xl border border-white/10">
                                  <div
                                    className={`h-full ${sentStyle.barClass} transition-all duration-1000 ease-out relative overflow-hidden`}
                                    style={{ width: `${percentage}%` }}
                                  >
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_2s_infinite]"></div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </>
                )}

                {!result && !loading && !error && (
                  <div className="text-center py-16 space-y-4 flex flex-col items-center justify-center h-full">
                    <div className="inline-block p-6 bg-purple-500/10 rounded-3xl backdrop-blur-xl">
                      <Sparkles className="w-16 h-16 text-purple-400 animate-pulse" />
                    </div>
                    <p className="text-gray-400 text-lg">
                      Ready to analyze your review with AI precision
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(120deg); }
          66% { transform: translate(-20px, 20px) rotate(240deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }
      `}</style>
    </div>
  );
};

export default App;
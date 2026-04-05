'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

const EMOTIONS = {
    happy: { emoji: '😄', label: 'Happy', gradient: 'linear-gradient(135deg, #78350f 0%, #d97706 30%, #f59e0b 70%, #fbbf24 100%)', glow: '#f59e0b', particles: ['⭐', '✨', '💛', '🎵', '🌟', '😊', '🎶', '🌈'] },
    sad: { emoji: '😢', label: 'Sad', gradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #2563eb 80%, #7c3aed 100%)', glow: '#3b82f6', particles: ['💧', '🌧️', '🌊', '💙', '🌙', '🫧', '☁️', '🌀'] },
    angry: { emoji: '😠', label: 'Angry', gradient: 'linear-gradient(135deg, #1c0000 0%, #7f1d1d 40%, #dc2626 80%, #c2410c 100%)', glow: '#ef4444', particles: ['🔥', '💢', '⚡', '❗', '🌋', '💥', '🔴', '⚔️'] },
    surprised: { emoji: '😲', label: 'Surprised', gradient: 'linear-gradient(135deg, #2e1065 0%, #7c3aed 40%, #a855f7 70%, #ec4899 100%)', glow: '#a855f7', particles: ['✨', '🌈', '💫', '⭐', '🎊', '🎉', '🪄', '🌟'] },
    fearful: { emoji: '😨', label: 'Fearful', gradient: 'linear-gradient(135deg, #020617 0%, #0f172a 40%, #4f46e5 75%, #0e7490 100%)', glow: '#6366f1', particles: ['👻', '🌑', '🕸️', '🦇', '🌫️', '💀', '🕯️', '🌒'] },
    disgusted: { emoji: '🤢', label: 'Disgusted', gradient: 'linear-gradient(135deg, #052e16 0%, #14532d 40%, #15803d 75%, #854d0e 100%)', glow: '#16a34a', particles: ['🍃', '☁️', '💚', '🌿', '🐸', '🌀', '🍀', '🌱'] },
    neutral: { emoji: '😐', label: 'Neutral', gradient: 'linear-gradient(135deg, #020617 0%, #0f172a 40%, #1e293b 75%, #334155 100%)', glow: '#64748b', particles: ['⚪', '🌫️', '⬜', '🔘', '💠', '🌐', '🪨', '🌥️'] },
    excited: { emoji: '🤩', label: 'Excited', gradient: 'linear-gradient(135deg, #431407 0%, #ea580c 25%, #fbbf24 55%, #ec4899 85%, #7c3aed 100%)', glow: '#f97316', particles: ['🎆', '🎇', '✨', '🌟', '🎊', '🔥', '🎉', '💫'] },
    calm: { emoji: '😌', label: 'Calm', gradient: 'linear-gradient(135deg, #042f2e 0%, #0e7490 40%, #0891b2 70%, #10b981 100%)', glow: '#0891b2', particles: ['🌊', '🌿', '🍃', '💚', '☀️', '🕊️', '🌸', '🌤️'] },
    melancholic: { emoji: '🌧️', label: 'Melancholic', gradient: `linear-gradient(135deg, #1e1b4b 0%, #4c1d95 40%, #6d28d9 70%, #1e40af 100%)`, glow: '#7c3aed', particles: ['💜', '🌧️', '🌙', '⭐', '🍂', '🌌', '🫐', '🌑'] },
};

const MOOD_LIST = Object.entries(EMOTIONS).map(([id, cfg]) => ({ id, ...cfg }));
const DEFAULT_GRADIENT = 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e1b4b 100%)';
const ENERGY_STYLES = {
    high: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.4)', text: '#fca5a5' },
    medium: { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.4)', text: '#fcd34d' },
    low: { bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.4)', text: '#93c5fd' },
};

function Particle({ emoji, delay, duration, left, top, size }) {
    return (
        <div className="absolute pointer-events-none select-none animate-float"
            style={{
                left: `${left}%`, top: `${top}%`, fontSize: `${size}px`, opacity: 0,
                animationDuration: `${duration}s`, animationDelay: `${delay}s`, animationFillMode: 'both'
            }}>
            {emoji}
        </div>
    );
}

function WaveformBar({ delay }) {
    return (
        <div className="w-1 rounded-full bg-white/60"
            style={{ animation: `waveform 0.8s ease-in-out ${delay}s infinite`, height: '4px' }} />
    );
}

function TrackCard({ track, index, animDelay }) {
    const energy = track.energy?.toLowerCase() || 'medium';
    const styles = ENERGY_STYLES[energy] || ENERGY_STYLES.medium;
    return (
        <div className="glass rounded-2xl p-4 flex items-start gap-4 animate-fade-up"
            style={{ animationDelay: `${animDelay}s` }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5"
                style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                {index + 1}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span className="text-white font-semibold text-sm truncate">{track.title}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full shrink-0 font-medium"
                        style={{ background: styles.bg, border: `1px solid ${styles.border}`, color: styles.text }}>
                        {energy}
                    </span>
                </div>
                <div className="text-white/50 text-xs mb-1">{track.artist} · {track.genre}</div>
                <div className="text-white/35 text-xs leading-relaxed">{track.description}</div>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
                <span className="text-white/40 text-xs">{track.duration}</span>
                <div className="flex items-end gap-0.5">
                    {[0, 0.15, 0.3, 0.1, 0.25].map((d, i) => <WaveformBar key={i} delay={d} />)}
                </div>
            </div>
        </div>
    );
}

export default function EmotionPlaylist() {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const mountedRef = useRef(true);

    const [phase, setPhase] = useState('camera'); // camera | manual | analyzing | results
    const [cameraError, setCameraError] = useState(null);
    const [cameraReady, setCameraReady] = useState(false);
    const [emotion, setEmotion] = useState(null);
    const [playlist, setPlaylist] = useState(null);
    const [apiError, setApiError] = useState(null);
    const [particles, setParticles] = useState([]);
    const [snapshot, setSnapshot] = useState(null);
    const [detectedLabel, setDetectedLabel] = useState('');

    const stopCamera = useCallback(() => {
        streamRef.current?.getTracks().forEach(t => t.stop());
        streamRef.current = null;
    }, []);

    const startCamera = useCallback(async () => {
        setCameraError(null);
        setCameraReady(false);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
                audio: false,
            });
            if (!mountedRef.current) { stream.getTracks().forEach(t => t.stop()); return; }
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                await videoRef.current.play();
                if (mountedRef.current) setCameraReady(true);
            }
        } catch (err) {
            if (mountedRef.current) {
                setCameraError(
                    err.name === 'NotAllowedError'
                        ? 'Camera access denied. Click the camera icon in your browser address bar to allow it, then refresh.'
                        : 'Could not access camera. Make sure no other app is using it, then refresh.'
                );
            }
        }
    }, []);

    useEffect(() => {
        mountedRef.current = true;
        startCamera();
        return () => { mountedRef.current = false; stopCamera(); };
    }, [startCamera, stopCamera]);

    useEffect(() => {
        if (!emotion) return;
        const cfg = EMOTIONS[emotion] || EMOTIONS.neutral;
        const list = Array.from({ length: 22 }, (_, i) => ({
            id: i,
            emoji: cfg.particles[i % cfg.particles.length],
            left: Math.random() * 100,
            top: Math.random() * 100,
            size: Math.random() * 18 + 10,
            duration: Math.random() * 7 + 5,
            delay: Math.random() * 5,
        }));
        setParticles(list);
    }, [emotion]);

    // ── Call API (used by both camera capture and manual pick) ──────────────
    const callAPI = useCallback(async ({ imageBase64 = null, manualMood = null }) => {
        setApiError(null);
        setPhase('analyzing');

        try {
            const res = await fetch('/api/mood', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageBase64, manualMood }),
            });
            const data = await res.json();
            if (!mountedRef.current) return;
            if (!data.success) throw new Error(data.error || 'Analysis failed.');
            setEmotion(data.emotion);
            setPlaylist(data.playlist);
            setDetectedLabel(manualMood ? '' : data.emotion);
            setPhase('results');
        } catch (err) {
            if (!mountedRef.current) return;
            setApiError(err.message || 'Something went wrong. Please try again.');
            setPhase('camera');
            setSnapshot(null);
            startCamera();
        }
    }, [startCamera]);

    // ── Camera capture ──────────────────────────────────────────────────────
    const capture = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current || !cameraReady) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = 480;
        canvas.height = 360;
        const ctx = canvas.getContext('2d');
        ctx.translate(480, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, 480, 360);
        const snapshotUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = snapshotUrl.split(',')[1];
        setSnapshot(snapshotUrl);
        stopCamera();
        await callAPI({ imageBase64: base64 });
    }, [cameraReady, stopCamera, callAPI]);

    // ── Manual mood pick ────────────────────────────────────────────────────
    const pickManual = useCallback(async (moodId) => {
        stopCamera();
        setSnapshot(null);
        await callAPI({ manualMood: moodId });
    }, [stopCamera, callAPI]);

    const reset = useCallback(() => {
        setPhase('camera');
        setEmotion(null);
        setPlaylist(null);
        setSnapshot(null);
        setApiError(null);
        setParticles([]);
        setDetectedLabel('');
        startCamera();
    }, [startCamera]);

    const emotionCfg = EMOTIONS[emotion] || null;
    const bgGradient = emotionCfg ? emotionCfg.gradient : DEFAULT_GRADIENT;
    const glowColor = emotionCfg?.glow || 'rgba(255,255,255,0.1)';

    return (
        <div className="min-h-screen relative overflow-hidden transition-all duration-1000"
            style={{ background: bgGradient }}>
            <canvas ref={canvasRef} className="hidden" />

            {/* Scanlines */}
            <div className="absolute inset-0 pointer-events-none" style={{
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 4px)',
                zIndex: 1,
            }} />

            {/* Particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 2 }}>
                {particles.map(p => <Particle key={p.id} {...p} />)}
            </div>

            <div className="relative flex flex-col items-center min-h-screen p-5 pt-10 pb-12" style={{ zIndex: 10 }}>

                {/* Header */}
                <div className="text-center mb-8 animate-fade-up">
                    <div className="text-5xl mb-3">🎵</div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2"
                        style={{ textShadow: `0 0 40px ${glowColor}99`, letterSpacing: '-0.02em' }}>
                        Emotion Playlist Curator
                    </h1>
                    <p className="text-white/40 text-sm max-w-xs mx-auto">
                        {phase === 'camera' && 'Scan your face or pick your mood manually'}
                        {phase === 'manual' && 'How are you feeling right now?'}
                        {phase === 'analyzing' && 'Crafting your perfect playlist...'}
                        {phase === 'results' && `A playlist crafted for your ${emotionCfg?.label?.toLowerCase() || ''} soul`}
                    </p>
                </div>

                {/* ── CAMERA PHASE ── */}
                {phase === 'camera' && (
                    <div className="w-full max-w-md flex flex-col items-center gap-4 animate-fade-up">

                        {cameraError ? (
                            <div className="w-full rounded-3xl p-8 text-center"
                                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                                <div className="text-4xl mb-3">📷</div>
                                <p className="text-red-300 text-sm leading-relaxed">{cameraError}</p>
                            </div>
                        ) : (
                            <div className="relative w-full rounded-3xl overflow-hidden"
                                style={{ aspectRatio: '4/3', border: '2px solid rgba(255,255,255,0.15)', boxShadow: `0 0 60px ${glowColor}33` }}>
                                <video ref={videoRef} autoPlay playsInline muted
                                    className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }} />
                                {/* Corners */}
                                {[
                                    { top: '12px', left: '12px', borderTop: '2px solid', borderLeft: '2px solid' },
                                    { top: '12px', right: '12px', borderTop: '2px solid', borderRight: '2px solid' },
                                    { bottom: '12px', left: '12px', borderBottom: '2px solid', borderLeft: '2px solid' },
                                    { bottom: '12px', right: '12px', borderBottom: '2px solid', borderRight: '2px solid' },
                                ].map((s, i) => (
                                    <div key={i} className="absolute w-6 h-6"
                                        style={{ ...s, borderColor: 'rgba(255,255,255,0.5)' }} />
                                ))}
                                {cameraReady && (
                                    <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full"
                                        style={{ background: 'rgba(0,0,0,0.45)' }}>
                                        <div className="w-1.5 h-1.5 rounded-full bg-red-500"
                                            style={{ animation: 'pulse 1.5s ease-in-out infinite' }} />
                                        <span className="text-white/70 text-xs font-medium">LIVE</span>
                                    </div>
                                )}
                                {!cameraReady && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                        <p className="text-white/50 text-sm">Starting camera...</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {apiError && (
                            <div className="w-full rounded-xl px-4 py-3 text-center"
                                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                                <p className="text-red-300 text-sm">{apiError}</p>
                            </div>
                        )}

                        {/* Scan button */}
                        <button onClick={capture} disabled={!cameraReady || !!cameraError}
                            className="w-full py-4 rounded-2xl font-semibold text-white text-lg transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
                            style={{
                                background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.3)',
                                backdropFilter: 'blur(10px)', boxShadow: cameraReady ? `0 0 30px ${glowColor}44` : 'none'
                            }}>
                            🎭 Scan My Face
                        </button>

                        {/* Divider */}
                        <div className="flex items-center gap-3 w-full">
                            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
                            <span className="text-white/30 text-xs">or</span>
                            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
                        </div>

                        {/* Manual pick button */}
                        <button onClick={() => { stopCamera(); setPhase('manual'); }}
                            className="w-full py-3.5 rounded-2xl font-semibold text-white/70 text-base transition-all duration-200"
                            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)' }}>
                            🎨 Pick My Mood Manually
                        </button>

                        <p className="text-white/20 text-xs text-center">
                            Your photo is processed by AI and never stored
                        </p>
                    </div>
                )}

                {/* ── MANUAL MOOD PICKER ── */}
                {phase === 'manual' && (
                    <div className="w-full max-w-md animate-fade-up">
                        <div className="grid grid-cols-2 gap-3">
                            {MOOD_LIST.map(m => (
                                <button key={m.id} onClick={() => pickManual(m.id)}
                                    className="flex items-center gap-3 p-4 rounded-2xl transition-all duration-200 text-left"
                                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; e.currentTarget.style.borderColor = m.glow + '88'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; }}>
                                    <span className="text-3xl">{m.emoji}</span>
                                    <span className="text-white/80 font-medium text-sm">{m.label}</span>
                                </button>
                            ))}
                        </div>
                        <button onClick={() => { setPhase('camera'); startCamera(); }}
                            className="mt-4 w-full py-3 rounded-2xl text-white/40 text-sm transition-all"
                            style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.08)' }}>
                            ← Back to Camera
                        </button>
                    </div>
                )}

                {/* ── ANALYZING PHASE ── */}
                {phase === 'analyzing' && (
                    <div className="w-full max-w-md flex flex-col items-center gap-6 animate-fade-up">
                        <div className="relative w-full rounded-3xl overflow-hidden flex flex-col items-center justify-center py-20"
                            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
                            {snapshot && (
                                <img src={snapshot} alt="You"
                                    className="absolute inset-0 w-full h-full object-cover opacity-20" />
                            )}
                            <div className="relative flex flex-col items-center gap-5">
                                <div className="text-5xl animate-spin-slow">🎵</div>
                                <div className="text-white font-semibold text-lg">Curating your playlist...</div>
                                <div className="flex gap-2">
                                    {[0, 0.25, 0.5].map((d, i) => (
                                        <div key={i} className="w-2.5 h-2.5 rounded-full bg-white/60"
                                            style={{ animation: `bounce-dot 1.2s ease-in-out ${d}s infinite` }} />
                                    ))}
                                </div>
                            </div>
                        </div>
                        <p className="text-white/40 text-sm text-center">
                            AI is building a personalised playlist just for you...
                        </p>
                    </div>
                )}

                {/* ── RESULTS PHASE ── */}
                {phase === 'results' && playlist && (
                    <div className="w-full max-w-2xl space-y-5">

                        {/* Emotion hero */}
                        <div className="text-center animate-fade-up">
                            <div className="inline-flex flex-col items-center gap-3 px-10 py-6 rounded-3xl"
                                style={{
                                    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                                    backdropFilter: 'blur(16px)', boxShadow: `0 0 50px ${glowColor}44`
                                }}>
                                <div className="text-7xl animate-pulse-ring"
                                    style={{ filter: `drop-shadow(0 0 20px ${glowColor})` }}>
                                    {emotionCfg?.emoji}
                                </div>
                                <div className="text-white font-bold text-3xl tracking-tight">{emotionCfg?.label}</div>
                                {detectedLabel && (
                                    <div className="text-white/40 text-xs px-3 py-1 rounded-full"
                                        style={{ background: 'rgba(255,255,255,0.08)' }}>
                                        🤖 AI detected: {detectedLabel}
                                    </div>
                                )}
                                <p className="text-white/55 text-sm text-center max-w-xs leading-relaxed">
                                    {playlist.mood_description}
                                </p>
                            </div>
                        </div>

                        {/* Playlist header */}
                        <div className="glass-strong rounded-2xl p-5 animate-fade-up" style={{ animationDelay: '0.1s' }}>
                            <div className="flex items-center gap-4 mb-3">
                                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                                    style={{ background: `${glowColor}22`, border: `1px solid ${glowColor}44` }}>
                                    🎧
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="text-white font-bold text-xl leading-tight">{playlist.playlist_title}</div>
                                    <div className="text-white/40 text-xs mt-0.5">
                                        {playlist.tracks?.length || 0} tracks · AI curated for you
                                    </div>
                                </div>
                            </div>
                            {playlist.transition_message && (
                                <div className="pt-3 mt-1" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                                    <p className="text-white/50 text-sm italic">✨ {playlist.transition_message}</p>
                                </div>
                            )}
                        </div>

                        {/* Tracks */}
                        <div className="space-y-3">
                            {playlist.tracks?.map((track, i) => (
                                <TrackCard key={i} track={track} index={i} animDelay={0.15 + i * 0.07} />
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 animate-fade-up" style={{ animationDelay: '0.6s' }}>
                            {snapshot && (
                                <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0"
                                    style={{ border: '1px solid rgba(255,255,255,0.15)' }}>
                                    <img src={snapshot} alt="You" className="w-full h-full object-cover" />
                                </div>
                            )}
                            <button onClick={reset}
                                className="flex-1 py-3.5 rounded-2xl font-semibold text-white transition-all duration-200"
                                style={{ background: 'rgba(255,255,255,0.09)', border: '1px solid rgba(255,255,255,0.2)' }}>
                                📷 Try Again
                            </button>
                            <button onClick={() => { stopCamera(); setPhase('manual'); setEmotion(null); setPlaylist(null); setParticles([]); }}
                                className="flex-1 py-3.5 rounded-2xl font-semibold text-white transition-all duration-200"
                                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
                                🎨 Change Mood
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
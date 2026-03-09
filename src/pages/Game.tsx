import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { socket } from '../lib/socket';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Heart, Diamond, Club, Spade, LogOut } from 'lucide-react';
import ActionModal from '../components/ActionModal';
import type { ModalType } from '../components/ActionModal';
import ChatMenu from '../components/ChatMenu';

// Separate Jawab Interface Dialog Component
function JawabDialog({
    cards,
    onClose,
    roomId,
    timeLeft,
    chatMessages,
    players
}: {
    cards: { value: number, suit: string }[],
    onClose: () => void,
    roomId: string,
    timeLeft: number,
    chatMessages: Record<string, string>,
    players: any[]
}) {
    const [items, setItems] = useState([...cards]);
    const [ops, setOps] = useState(['+', '+', '+']);
    const [pattern, setPattern] = useState(0);
    const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const handler = (res: any) => {
            if (!res.success) {
                setErrorMsg(res.message);
            } else {
                onClose();
            }
        };
        socket.on('answer_result', handler);
        return () => { socket.off('answer_result', handler); };
    }, [onClose]);

    const cycleOp = (i: number) => {
        const sequence = ['+', '-', '*', '/'];
        setOps(prev => prev.map((o, idx) => idx === i ? sequence[(sequence.indexOf(o) + 1) % 4] : o));
    };

    const buildExpression = () => {
        const c = items.map(c => c.value);
        const o = ops;
        switch (pattern) {
            case 0: return `${c[0]} ${o[0]} ${c[1]} ${o[1]} ${c[2]} ${o[2]} ${c[3]}`;
            case 1: return `( ${c[0]} ${o[0]} ${c[1]} ) ${o[1]} ${c[2]} ${o[2]} ${c[3]}`;
            case 2: return `${c[0]} ${o[0]} ( ${c[1]} ${o[1]} ${c[2]} ) ${o[2]} ${c[3]}`;
            case 3: return `${c[0]} ${o[0]} ${c[1]} ${o[1]} ( ${c[2]} ${o[2]} ${c[3]} )`;
            case 4: return `( ${c[0]} ${o[0]} ${c[1]} ) ${o[1]} ( ${c[2]} ${o[2]} ${c[3]} )`;
            case 5: return `( ${c[0]} ${o[0]} ${c[1]} ${o[1]} ${c[2]} ) ${o[2]} ${c[3]}`;
            case 6: return `${c[0]} ${o[0]} ( ${c[1]} ${o[1]} ${c[2]} ${o[2]} ${c[3]} )`;
            default: return '';
        }
    };

    const handleSubmit = () => {
        setErrorMsg('');
        socket.emit('submit_answer', { roomId, expression: buildExpression() });
    };

    const drop = (idx: number) => {
        if (draggedIdx !== null && draggedIdx !== idx) {
            const newCards = [...items];
            const temp = newCards[draggedIdx];
            newCards[draggedIdx] = newCards[idx];
            newCards[idx] = temp;
            setItems(newCards);
        }
        setDraggedIdx(null);
    };

    const patterns = [
        "A [] B [] C [] D",
        "( A [] B ) [] C [] D",
        "A [] ( B [] C ) [] D",
        "A [] B [] ( C [] D )",
        "( A [] B ) [] ( C [] D )",
        "( A [] B [] C ) [] D",
        "A [] ( B [] C [] D )"
    ];

    return (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-2xl bg-minimal-panel/95 backdrop-blur-xl border border-white/10 rounded-[2rem] p-8 shadow-2xl relative flex flex-col items-center"
            >
                <div className="absolute top-6 left-6 bg-minimal-bg px-4 py-2 rounded-full border border-white/5 font-mono text-minimal-cyan font-bold shadow-inner flex items-center gap-2">
                    <span className="text-[10px] uppercase text-slate-500 tracking-wider">Time Left:</span>
                    <span className={timeLeft <= 10 ? 'text-rose-400 animate-pulse' : ''}>
                        {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{Math.floor(timeLeft % 60).toString().padStart(2, '0')}
                    </span>
                </div>
                <button className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors bg-minimal-bg p-2 rounded-full" onClick={onClose}>✕</button>
                <h2 className="text-xl font-bold mb-6 mt-4 text-center text-slate-100">Find 24</h2>

                {/* Chat Bubbles Container inside Dialog */}
                <div className="absolute -top-16 left-0 right-0 flex justify-center pointer-events-none z-50">
                    <div className="flex gap-4">
                        <AnimatePresence>
                            {Object.entries(chatMessages).map(([socketId, msg]) => {
                                const sender = players.find(p => p.socketId === socketId);
                                if (!sender) return null;
                                return (
                                    <motion.div
                                        key={socketId}
                                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        className="bg-white text-slate-800 text-xs font-bold px-4 py-2 rounded-2xl shadow-xl flex items-center gap-2"
                                    >
                                        <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-[10px] text-white">
                                            {sender.name.charAt(0)}
                                        </div>
                                        {msg}
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="w-full mb-8 flex justify-center">
                    <div className="text-5xl font-mono flex gap-3 text-white drop-shadow-md">
                        {buildExpression().split(' ').map((char, i) => (
                            <span key={i} className={char.match(/[0-9]/) ? 'text-minimal-cyan' : 'text-slate-500'}>{char}</span>
                        ))}
                    </div>
                </div>

                {errorMsg && (
                    <div className="mb-6 w-full text-center text-sm text-rose-400 font-semibold bg-rose-500/10 py-3 rounded-xl">
                        {errorMsg}
                    </div>
                )}

                <div className="w-full mb-8 flex flex-col gap-6">
                    <div className="flex items-center justify-center gap-4">
                        {items.map((card, i) => {
                            let SuitIcon = Heart;
                            let colorClass = 'text-rose-500';
                            if (card.suit === 'hearts') { SuitIcon = Heart; colorClass = 'text-rose-500'; }
                            if (card.suit === 'diamonds') { SuitIcon = Diamond; colorClass = 'text-rose-500'; }
                            if (card.suit === 'clubs') { SuitIcon = Club; colorClass = 'text-slate-800'; }
                            if (card.suit === 'spades') { SuitIcon = Spade; colorClass = 'text-slate-800'; }

                            return (
                                <div key={i} className="flex items-center gap-4">
                                    <div
                                        draggable
                                        onDragStart={() => setDraggedIdx(i)}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={() => drop(i)}
                                        className={`w-16 h-24 sm:w-20 sm:h-28 bg-white rounded-xl shadow-lg flex flex-col items-center justify-center cursor-grab active:cursor-grabbing border-2 hover:border-minimal-cyan transition-all relative overflow-hidden ${draggedIdx === i ? 'opacity-40 scale-95 border-minimal-cyan' : 'border-transparent'}`}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-100 pointer-events-none"></div>
                                        <span className={`text-2xl sm:text-4xl font-black ${colorClass} z-10 drop-shadow-sm`}>{card.value}</span>
                                        <SuitIcon className={`w-5 h-5 sm:w-6 sm:h-6 mt-1 ${colorClass} z-10 drop-shadow-sm`} fill="currentColor" />
                                    </div>
                                    {i < 3 && (
                                        <button
                                            onClick={() => cycleOp(i)}
                                            className="w-10 h-10 rounded-full bg-minimal-bg hover:bg-[#2a2a2a] text-slate-300 font-black text-xl flex items-center justify-center transition-transform active:scale-90 border border-white/5"
                                        >
                                            {ops[i]}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-slate-500 text-center text-xs">Drag cards to swap positions. Click the round button to change operator.</p>
                </div>

                <div className="w-full mb-8">
                    <p className="text-slate-400 text-xs mb-2 text-center uppercase tracking-wider font-bold">Parentheses Pattern Selection</p>
                    <button
                        onClick={() => setPattern((pattern + 1) % patterns.length)}
                        className="w-full bg-[#1a1c1e] hover:bg-[#252a2e] border border-white/5 rounded-2xl py-5 flex flex-col items-center justify-center transition-all active:scale-[0.98] group shadow-inner"
                    >
                        <span className="text-minimal-cyan font-mono text-xl md:text-2xl font-black tracking-widest drop-shadow-sm">{patterns[pattern]}</span>
                        <span className="text-[10px] sm:text-xs text-slate-500 mt-2 uppercase font-bold tracking-widest group-hover:text-minimal-teal transition-colors">Click to Change Pattern</span>
                    </button>
                </div>

                <div className="flex gap-4 w-full mt-2">
                    <button
                        onClick={handleSubmit}
                        className="flex-1 py-4 font-bold text-white text-lg bg-minimal-teal rounded-xl hover:bg-[#0b5c5f] border border-minimal-cyan/30 shadow-lg active:scale-95 transition-transform"
                    >
                        Submit Answer
                    </button>
                </div>
            </motion.div>
        </div>
    );
}

function AnimatedPoints({ points, roundPoints, isFinal, isWinner }: { points: number; roundPoints: number; isFinal: boolean; isWinner: boolean }) {
    const [displayPoints, setDisplayPoints] = useState(points - roundPoints);
    const [showAdded, setShowAdded] = useState(roundPoints > 0 && !isFinal);

    useEffect(() => {
        if (!isFinal && roundPoints > 0) {
            setDisplayPoints(points - roundPoints);
            setShowAdded(true);
            const timer = setTimeout(() => {
                setShowAdded(false);
                setDisplayPoints(points);
            }, 2000); // Wait 2 seconds before combining
            return () => clearTimeout(timer);
        } else {
            setDisplayPoints(points);
            setShowAdded(false);
        }
    }, [points, roundPoints, isFinal]);

    return (
        <div className="text-right flex flex-col items-end justify-center h-full">
            <div className="flex items-center gap-2">
                <p className={`text-3xl font-black transition-all duration-500 ${isWinner ? 'text-amber-400' : 'text-white'} ${!showAdded && !isFinal && roundPoints > 0 ? 'scale-110 text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.8)]' : ''}`}>
                    {displayPoints} <span className="text-base text-slate-400 font-normal">pts</span>
                </p>
                <AnimatePresence>
                    {showAdded && (
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 1.5, y: -20 }}
                            className="text-xl font-bold text-emerald-400 bg-emerald-900/40 px-2 py-1 rounded-lg"
                        >
                            +{roundPoints}
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default function Game() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [gameState, setGameState] = useState<any>(null);
    const [showJawab, setShowJawab] = useState(false);
    const [roundTimeLeft, setRoundTimeLeft] = useState<number>(0);
    const [warmup, setWarmup] = useState<number | null>(null);
    const [chatMessages, setChatMessages] = useState<Record<string, string>>({});

    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: ModalType;
        onConfirm?: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'alert'
    });

    const showAlert = (title: string, message: string, type: ModalType = 'alert', onConfirm?: () => void) => {
        setModalConfig({ isOpen: true, title, message, type, onConfirm });
    };

    const handleLeave = () => {
        showAlert('Leave Match', 'Are you sure you want to surrender and leave this room?', 'confirm', () => {
            sessionStorage.removeItem('playerName');
            sessionStorage.removeItem('roomId');
            socket.emit('leave_room', roomId);
            navigate('/');
        });
    };

    const handleSendMessage = (msg: string) => {
        socket.emit('send_chat', { roomId, message: msg });
    };

    useEffect(() => {
        const playerName = sessionStorage.getItem('playerName');

        if (playerName && roomId) {
            socket.emit('join_room', { roomId, playerName }, () => {
                socket.emit('get_state', roomId);
            });
        } else {
            socket.emit('get_state', roomId);
        }

        socket.on('state_update', (state) => {
            setGameState(state);
            if (state.status === 'waiting') navigate(`/lobby/${roomId}`);
            if (state.status === 'leaderboard') setShowJawab(false);

            if (state.currentWarmup !== null) {
                setWarmup(state.currentWarmup);
            } else {
                setWarmup(null);
            }
            if (state.currentTimeLeft !== undefined) {
                setRoundTimeLeft(state.currentTimeLeft);
            }
        });

        socket.on('warmup_tick', (w) => {
            setWarmup(w);
        });

        socket.on('time_tick', (left) => {
            setWarmup(null);
            setRoundTimeLeft(left);
        });

        socket.on('game_finished', () => {
            // Wait 5 seconds to show GAME OVER screen, then Auto Redirect!
            setTimeout(() => {
                navigate(`/lobby/${roomId}`);
            }, 8000);
        });

        socket.on('chat_message', (data) => {
            const { senderId, message } = data;
            setChatMessages((prev) => ({ ...prev, [senderId]: message }));

            setTimeout(() => {
                setChatMessages((prev) => {
                    const newMessages = { ...prev };
                    if (newMessages[senderId] === message) {
                        delete newMessages[senderId];
                    }
                    return newMessages;
                });
            }, 3000);
        });

        socket.on('chat_error', (data) => {
            console.warn(data.message);
        });

        return () => {
            socket.off('state_update');
            socket.off('warmup_tick');
            socket.off('time_tick');
            socket.off('game_finished');
            socket.off('chat_message');
            socket.off('chat_error');
        };
    }, [navigate, roomId]);

    if (!gameState) return <div className="min-h-screen grid flex items-center justify-center text-white">Loading...</div>;

    const { players, currentCards, status, cardsLeft, currentRound } = gameState;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-[#101412]">
            {/* Classic Minimalist Background - subtle noise/texture pattern */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_center,rgba(20,255,236,0.05)_0%,transparent_100%)]" />

            {/* Main Game Interface */}
            {status === 'playing' && (
                <>
                    {/* Header Info */}
                    <div className="absolute top-6 left-6 right-6 flex justify-between items-center text-white z-20">
                        <div className="flex gap-4">
                            <div className="bg-minimal-panel border border-white/5 shadow-md px-6 py-2 rounded-full flex items-center">
                                <span className="text-slate-400 text-sm font-semibold mr-2 uppercase tracking-wide">Round</span>
                                <span className="text-xl font-bold text-minimal-cyan">{currentRound}</span>
                            </div>

                            <button
                                onClick={handleLeave}
                                className="bg-minimal-panel border border-rose-500/20 shadow-md px-6 py-2 rounded-full text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-all flex items-center gap-2 text-sm font-semibold"
                            >
                                <LogOut size={16} />
                                <span className="hidden sm:inline">Leave</span>
                            </button>
                        </div>

                        <div className="bg-minimal-panel border border-white/5 shadow-md px-6 py-2 rounded-full flex z-20 gap-4">
                            <div>
                                <span className="text-slate-400 text-sm mr-2 uppercase">Time</span>
                                <span className={`text-xl font-bold font-mono ${roundTimeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-minimal-cyan'}`}>
                                    00:{roundTimeLeft < 10 ? `0${roundTimeLeft}` : roundTimeLeft}
                                </span>
                            </div>
                            <div className="border-l border-white/20 pl-4">
                                <span className="text-slate-400 text-sm mr-2 uppercase">Deck</span>
                                <span className="text-xl font-bold">{cardsLeft}</span>
                            </div>
                        </div>
                    </div>

                    {/* Table Center (Classic Minimalist) */}
                    <div className="relative w-full max-w-5xl aspect-[2/1] bg-[#0f2e20] border-[12px] border-[#251e18] rounded-[1000px] shadow-[inset_0_0_80px_rgba(0,0,0,0.8),0_20px_50px_rgba(0,0,0,0.5)] flex items-center justify-center z-10 overflow-hidden">
                        {/* Table inner line (classic felt detail) */}
                        <div className="absolute inset-4 border-2 border-[#1a6642]/50 rounded-[1000px] pointer-events-none"></div>

                        {/* Center Table Glow Effect */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-1/2 h-1/2 bg-white/5 blur-[80px] rounded-full"></div>
                        </div>

                        {/* Cards deployed in center */}
                        <div className="flex items-center justify-center z-10 mt-8">
                            <AnimatePresence>
                                {!warmup && currentCards?.map((c: { value: number, suit: string }, i: number) => {
                                    let SuitIcon = Heart;
                                    let colorClass = 'text-rose-600';
                                    if (c.suit === 'hearts') { SuitIcon = Heart; colorClass = 'text-rose-600'; }
                                    if (c.suit === 'diamonds') { SuitIcon = Diamond; colorClass = 'text-rose-600'; }
                                    if (c.suit === 'clubs') { SuitIcon = Club; colorClass = 'text-slate-900'; }
                                    if (c.suit === 'spades') { SuitIcon = Spade; colorClass = 'text-slate-900'; }

                                    const rotateFinal = [-12, -4, 4, 12][i] || 0;
                                    const yFinal = [15, 0, 0, 15][i] || 0;

                                    return (
                                        <motion.div
                                            key={`${currentRound}-${i}`}
                                            initial={{ y: -200, opacity: 0, rotate: -30, scale: 0.5 }}
                                            animate={{ y: yFinal, opacity: 1, rotate: rotateFinal, scale: 1 }}
                                            transition={{ delay: i * 0.1, type: 'spring', bounce: 0.4 }}
                                            className="w-20 h-32 sm:w-28 sm:h-40 bg-zinc-50 rounded-xl shadow-[2px_10px_20px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center border border-slate-300 relative overflow-hidden origin-bottom-left"
                                            style={{
                                                marginLeft: i === 0 ? '0' : 'clamp(-2.5rem, -5vw, -1.5rem)',
                                                zIndex: 20 + i
                                            }}
                                        >
                                            {/* Subtle card texture/gradient */}
                                            <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-200 pointer-events-none"></div>
                                            <span className={`text-4xl sm:text-6xl font-black ${colorClass} drop-shadow-sm z-10`}>{c.value}</span>
                                            <SuitIcon className={`w-8 h-8 sm:w-10 sm:h-10 mt-2 ${colorClass} drop-shadow-sm z-10`} fill="currentColor" />
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Player Seats around table */}
                    {/* Roughly positioning players around table */}
                    {players.map((p: any, i: number) => {
                        const angle = (i / gameState.maxPlayers) * Math.PI * 2;
                        const r = 380; // Radius
                        const x = Math.sin(angle) * r;
                        const y = -Math.cos(angle) * r * 0.6; // Elliptical squish
                        return (
                            <motion.div
                                key={p.socketId}
                                className={`absolute z-20 flex flex-col items-center pointer-events-none ${p.isSpectator ? 'opacity-40' : ''}`}
                                style={{
                                    left: `calc(50% + ${x}px)`,
                                    top: `calc(50% + ${y}px)`,
                                    transform: 'translate(-50%, -50%)'
                                }}
                            >
                                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl font-black shadow-2xl border-4 ${p.hasAnswered ? 'border-minimal-cyan ring-4 ring-minimal-cyan/40' : 'border-white/10'} bg-gradient-to-br ${p.color || 'from-indigo-400 to-purple-500'} text-white`}>
                                    {p.name.charAt(0).toUpperCase()}
                                </div>
                                <AnimatePresence>
                                    {chatMessages[p.socketId] && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -10, scale: 0.8 }}
                                            className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-slate-800 text-sm font-bold px-4 py-2 rounded-2xl shadow-2xl whitespace-nowrap z-30 pointer-events-none"
                                        >
                                            {chatMessages[p.socketId]}
                                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45"></div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                <div className="mt-2 text-center">
                                    <div className="bg-[#1a1c1e] border border-white/10 shadow-lg px-4 py-1.5 rounded-xl flex flex-col items-center">
                                        <span className="text-sm font-bold text-white tracking-wide">{p.name}</span>
                                        {!p.isSpectator && (
                                            <span className={`text-[10px] uppercase font-black tracking-widest mt-0.5 ${!p.isConnected ? 'text-slate-500' : p.hasAnswered ? 'text-minimal-cyan' : p.attempts >= 3 ? 'text-rose-500' : 'text-slate-400'}`}>
                                                {!p.isConnected ? '🔌 Offline' : p.hasAnswered ? '✅ Done' : p.attempts >= 3 ? '🔒 Failed' : '🤔 Thinking'}
                                            </span>
                                        )}
                                        {p.isSpectator && (
                                            <span className="text-[10px] uppercase font-black tracking-widest mt-0.5 text-slate-500">
                                                Penonton
                                            </span>
                                        )}
                                    </div>
                                    {!p.isSpectator && !p.hasAnswered && p.attempts > 0 && p.attempts < 3 && (
                                        <div className="mt-1.5 inline-block text-[10px] text-rose-400 font-bold bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-md">
                                            Tries Left: {3 - p.attempts}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )
                    })}

                    {/* Action Buttons */}
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 z-30">
                        {!warmup && (() => {
                            const me = players.find((p: any) => p.socketId === socket.id);
                            const isSpectator = me?.isSpectator;
                            const anyoneAnswered = players.some((p: any) => p.hasAnswered && !p.isSpectator);
                            const canAnswer = me && !isSpectator && !me.hasAnswered && me.attempts < 3;

                            return (
                                <>
                                    {!isSpectator && (
                                        <button
                                            onClick={() => canAnswer && setShowJawab(true)}
                                            disabled={!canAnswer}
                                            className={`px-10 py-4 rounded-2xl font-bold shadow-lg text-xl transition-all ${canAnswer ? 'bg-minimal-teal hover:bg-[#0b5c5f] text-white border border-minimal-cyan/30 active:scale-95' : 'bg-minimal-bg text-slate-500 cursor-not-allowed border border-white/5 opacity-80'}`}
                                        >
                                            {me?.hasAnswered ? '✓ Answered' : (me?.attempts >= 3 ? 'Locked' : 'Answer (24)')}
                                        </button>
                                    )}
                                    {!isSpectator && !anyoneAnswered && (
                                        <div className="relative">
                                            <button
                                                onClick={() => socket.emit('vote_shuffle', roomId)}
                                                className="bg-minimal-panel hover:bg-[#323232] text-slate-300 px-6 py-4 rounded-2xl font-bold border border-white/10 active:scale-95 transition-all whitespace-nowrap flex items-center gap-2 shadow-md"
                                            >
                                                <span>Vote Shuffle</span>
                                                {gameState.votesToShuffle > 0 && (
                                                    <span className="bg-white/10 text-minimal-cyan px-2 py-1 rounded-lg text-sm shrink-0 font-mono">
                                                        {gameState.votesToShuffle} / {players.filter((p: any) => p.isConnected && !p.isSpectator).length}
                                                    </span>
                                                )}
                                            </button>

                                            {/* Persistent Voter Window */}
                                            {gameState.votesToShuffle > 0 && gameState.voters && (
                                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-56 bg-minimal-panel border border-minimal-cyan/30 rounded-2xl p-4 shadow-2xl z-50">
                                                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-3 font-bold text-center border-b border-white/5 pb-2">Waiting for Vote Shuffle</p>
                                                    <ul className="text-sm text-slate-200 space-y-2 max-h-32 overflow-y-auto">
                                                        {gameState.voters.map((v: string) => (
                                                            <li key={v} className="flex items-center gap-2">
                                                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                                                                <span className="font-semibold">{v}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            );
                        })()}
                    </div>
                </>
            )}

            {/* Countdown Overlay for Warmup */}
            <AnimatePresence>
                {warmup && (
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 2, opacity: 0 }}
                        className="fixed inset-0 flex items-center justify-center z-[60] pointer-events-none"
                    >
                        <span className="text-[12rem] font-bold text-transparent bg-clip-text drop-shadow-[0_0_40px_rgba(255,255,255,0.3)] bg-gradient-to-b from-white to-slate-400">
                            {warmup}
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Jawab Dialog */}
            <AnimatePresence>
                {showJawab && (
                    <JawabDialog
                        cards={currentCards}
                        onClose={() => setShowJawab(false)}
                        roomId={roomId!}
                        timeLeft={roundTimeLeft}
                        chatMessages={chatMessages}
                        players={players}
                    />
                )}
            </AnimatePresence>

            {/* Leaderboard & Game Over Overlay */}
            {(status === 'leaderboard' || status === 'finished') && (
                <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="w-full max-w-4xl p-4 md:p-8 max-h-[90vh] overflow-y-auto relative"
                    >
                        {status === 'finished' || currentRound >= (gameState.maxRounds || 10) ? (
                            <>
                                <h1 className="text-5xl md:text-6xl font-black text-center text-white mb-2 drop-shadow-md tracking-tighter">
                                    GAME OVER
                                </h1>
                                <h2 className="text-xl md:text-2xl text-center text-slate-400 font-bold mb-10 border-b border-white/5 pb-8 tracking-wide">
                                    Final Leaderboard (Round {gameState.maxRounds || 10})
                                </h2>
                            </>
                        ) : (
                            <h2 className="text-3xl md:text-4xl font-black text-center mb-10 text-minimal-cyan tracking-tight">
                                Round Leaderboard {currentRound}
                            </h2>
                        )}

                        <div className="space-y-4">
                            {players
                                .filter((p: any) => !p.isSpectator)
                                .map((p: any, i: number, arr: any[]) => {
                                    const activePlayersCount = arr.length;
                                    const winnersCount = activePlayersCount > 4 ? 3 : 1;

                                    const isFinal = status === 'finished' || currentRound >= (gameState.maxRounds || 10);
                                    const isWinner = isFinal && i < winnersCount;
                                    const isLoser = isFinal && i >= winnersCount;

                                    return (
                                        <motion.div
                                            initial={{ x: -20, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            transition={{ delay: i * 0.1 }}
                                            key={p.socketId}
                                            className={`flex items-center justify-between p-4 rounded-xl border ${isWinner ? 'bg-[#2a2a2a] border-minimal-cyan' : isLoser ? 'bg-minimal-bg border-rose-500/30' : p.hasAnswered ? 'bg-[#2a2a2a] border-minimal-teal' : 'bg-minimal-bg border-white/5'}`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className={`text-2xl w-6 font-bold ${isWinner ? 'text-amber-400' : 'text-slate-500'}`}>{i + 1}</span>
                                                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${p.color || 'from-indigo-400 to-purple-500'} flex items-center justify-center font-bold text-white shadow-inner relative border border-white/10`}>
                                                    {p.name.charAt(0).toUpperCase()}
                                                    {isWinner && (
                                                        <div className="absolute -top-3 -right-3 text-amber-400 animate-bounce">
                                                            <Crown size={20} />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-xl text-white">{p.name}</p>
                                                    {isFinal ? (
                                                        <p className={`text-sm font-black tracking-widest uppercase ${isWinner ? 'text-minimal-cyan' : 'text-rose-500'}`}>
                                                            {isWinner ? '✨ Winner' : 'Kalah'}
                                                        </p>
                                                    ) : p.hasAnswered ? (
                                                        <p className="text-xs text-minimal-teal font-mono font-bold">Time Taken: {(p.answerTime / 1000).toFixed(2)}s</p>
                                                    ) : (
                                                        <p className="text-xs text-rose-500 font-semibold">{p.isConnected ? 'No Answer / Failed' : 'Offline'}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <AnimatedPoints points={p.points} roundPoints={p.roundPoints || 0} isFinal={isFinal} isWinner={isWinner} />
                                        </motion.div>
                                    );
                                })}
                        </div>

                        {!(status === 'finished' || currentRound >= (gameState.maxRounds || 10)) && (
                            <div className="mt-8 text-center text-slate-400 animate-pulse">
                                Starting the next round in a few seconds...
                            </div>
                        )}

                        {(status === 'finished' || currentRound >= (gameState.maxRounds || 10)) && (
                            <div className="mt-10 flex justify-center">
                                <button
                                    onClick={() => navigate(`/lobby/${roomId}`)}
                                    className="bg-minimal-teal hover:bg-[#0b5c5f] text-white font-bold py-4 px-10 rounded-full transition-all border border-minimal-cyan/30 shadow-lg flex items-center gap-2"
                                >
                                    Back to Lobby
                                </button>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}

            <ActionModal
                isOpen={modalConfig.isOpen}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                onConfirm={modalConfig.onConfirm}
            />

            <ChatMenu onSendMessage={handleSendMessage} />
        </div>
    );
}

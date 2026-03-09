import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { socket } from '../lib/socket';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Copy, CheckCircle2, Crown, X, Settings, LogOut } from 'lucide-react';
import ActionModal from '../components/ActionModal';
import type { ModalType } from '../components/ActionModal';
import ChatMenu from '../components/ChatMenu';

export default function Lobby() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [gameState, setGameState] = useState<any>(null);
    const [copied, setCopied] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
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

    useEffect(() => {
        const playerName = sessionStorage.getItem('playerName');

        // Auto-reconnect flow
        if (playerName && roomId) {
            socket.emit('join_room', { roomId, playerName }, (res: any) => {
                if (!res.success && res.message !== "A player with that name is already in this room.") {
                    // Only alert if it's an actual error, not just re-joining when already in
                }
                socket.emit('get_state', roomId);
            });
        } else {
            // Normal flow (no session), just try to get state
            // If the user hasn't set a name, they might be kicked or just spectating.
            socket.emit('get_state', roomId);
        }

        socket.on('state_update', (state) => {
            setGameState(state);
            if (state.status === 'playing' || state.status === 'leaderboard') {
                navigate(`/game/${roomId}`);
            }
        });

        socket.on('round_started', () => {
            navigate(`/game/${roomId}`);
        });

        socket.on('kicked_from_room', () => {
            showAlert('Kicked', 'You have been kicked from the room by the Host.', 'alert', () => {
                navigate('/');
            });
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
            // Optional: show a small toast, but an alert might be too intrusive
            console.warn(data.message);
        });

        return () => {
            socket.off('state_update');
            socket.off('round_started');
            socket.off('kicked_from_room');
            socket.off('chat_message');
            socket.off('chat_error');
        };
    }, [navigate, roomId]);

    if (!gameState) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
        );
    }

    const { players, maxPlayers, roundTimeLimit, maxRounds, host } = gameState;
    const isHost = socket.id === host;

    const copyRoomId = () => {
        navigator.clipboard.writeText(roomId || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleStart = () => {
        // Only host can start the game
        socket.emit('start_game', roomId);
    };

    const updateSettings = (key: string, value: number) => {
        socket.emit('update_settings', {
            roomId,
            maxPlayers: key === 'maxPlayers' ? value : maxPlayers,
            roundTime: key === 'roundTime' ? value : roundTimeLimit,
            maxRounds: key === 'maxRounds' ? value : maxRounds,
        });
    };

    const kickPlayer = (targetId: string) => {
        showAlert('Kick Player', 'Kick this player from the room?', 'confirm', () => {
            socket.emit('kick_player', { roomId, targetId });
        });
    };

    const handleLeave = () => {
        showAlert('Leave Room', 'Are you sure you want to leave this room?', 'confirm', () => {
            sessionStorage.removeItem('playerName');
            sessionStorage.removeItem('roomId');
            socket.emit('leave_room', roomId);
            navigate('/');
        });
    };

    const COLORS = [
        'from-indigo-400 to-purple-500',
        'from-emerald-400 to-teal-500',
        'from-rose-400 to-rose-600',
        'from-amber-400 to-orange-500',
        'from-sky-400 to-blue-500',
        'from-fuchsia-400 to-pink-500'
    ];

    const handleSendMessage = (msg: string) => {
        socket.emit('send_chat', { roomId, message: msg });
    };

    const changeColor = (playerSocketId: string, currentColor: string) => {
        if (playerSocketId !== socket.id) return;
        const currentIndex = COLORS.indexOf(currentColor || COLORS[0]);
        const nextIndex = (currentIndex + 1) % COLORS.length;
        socket.emit('update_color', { roomId, color: COLORS[nextIndex] });
    };

    // Create array of slots to show empty chairs
    const slots = Array.from({ length: maxPlayers }).map((_, i) => players[i] || null);

    return (
        <div className="min-h-screen p-8 flex flex-col items-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-5xl p-4 md:p-8 relative"
            >

                <div className="flex flex-col md:flex-row justify-between items-center mb-12 border-b border-white/5 pb-8 gap-6 mt-4 md:mt-0">
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl font-black text-white mb-2 flex items-center gap-3 justify-center md:justify-start tracking-tight">
                            <Users className="text-minimal-cyan" size={36} />
                            Lobby Room
                        </h1>
                        <p className="text-slate-400 font-medium tracking-wide">Waiting for other players to join...</p>
                    </div>

                    <div className="bg-minimal-bg p-5 rounded-2xl flex items-center gap-6 border border-white/5">
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1">ID ROOM</p>
                            <p className="text-3xl font-mono font-black text-minimal-cyan tracking-wider">{roomId}</p>
                        </div>
                        <div className="flex items-center flex-col md:flex-row gap-3">
                            <button
                                onClick={copyRoomId}
                                className="p-3 bg-[#2a2a2a] hover:bg-[#3d3d3d] text-slate-300 hover:text-white rounded-xl transition-all flex items-center justify-center w-full md:w-auto"
                                title="Copy Room ID"
                            >
                                {copied ? <CheckCircle2 className="text-minimal-cyan" /> : <Copy />}
                            </button>
                            <button
                                onClick={handleLeave}
                                className="p-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl transition-all flex items-center gap-2 justify-center w-full md:w-auto font-bold"
                                title="Leave Lobby"
                            >
                                <LogOut size={20} />
                                <span className="text-sm">Leave</span>
                            </button>
                        </div>
                    </div>
                </div>

                {isHost && (
                    <div className="flex justify-center mb-10">
                        <button
                            onClick={() => setShowEditModal(true)}
                            className="bg-minimal-bg hover:bg-[#2a2a2a] text-slate-300 hover:text-white border border-white/5 px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2"
                        >
                            <Settings size={20} />
                            Room Settings
                        </button>
                    </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
                    {slots.map((p, index) => (
                        <motion.div
                            key={index}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className={`aspect-square rounded-3xl flex flex-col items-center justify-center p-6 transition-all ${p ? 'bg-minimal-bg border border-white/5' : 'bg-transparent border border-dashed border-white/10'
                                }`}
                        >
                            {p ? (
                                <>
                                    <div
                                        onClick={() => changeColor(p.socketId, p.color)}
                                        className={`w-16 h-16 rounded-full bg-gradient-to-br ${p.color || COLORS[0]} flex items-center justify-center text-2xl font-bold text-white mb-3 shadow-lg flex-shrink-0 relative ${p.socketId === socket.id ? 'cursor-pointer hover:ring-4 hover:ring-white/30 transition-all' : ''}`}
                                        title={p.socketId === socket.id ? "Click to change color" : ""}
                                    >
                                        {p.name.charAt(0).toUpperCase()}

                                        <AnimatePresence>
                                            {chatMessages[p.socketId] && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                                    exit={{ opacity: 0, y: -10, scale: 0.8 }}
                                                    className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-2xl shadow-xl whitespace-nowrap z-20 pointer-events-none"
                                                >
                                                    {chatMessages[p.socketId]}
                                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45"></div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>

                                        {p.socketId === host && (
                                            <div className="absolute -top-1 -right-1 bg-amber-500 text-white rounded-full p-0.5 shadow">
                                                <Crown size={12} />
                                            </div>
                                        )}
                                        {isHost && p.socketId !== host && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); kickPlayer(p.socketId); }}
                                                className="absolute -top-1 -left-1 bg-rose-500 text-white rounded-full p-0.5 shadow hover:bg-rose-600 transition-colors z-10"
                                                title="Kick Player"
                                            >
                                                <X size={12} />
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-slate-200 font-medium truncate w-full text-center">{p.name}</p>
                                    {!p.isConnected && <p className="text-xs text-red-400 mt-1">Disconnected</p>}
                                </>
                            ) : (
                                <>
                                    <div className="w-16 h-16 rounded-full bg-minimal-bg flex items-center justify-center mb-3 border border-white/5">
                                        <span className="text-slate-600 text-xl font-medium">?</span>
                                    </div>
                                    <p className="text-slate-500 text-sm">Empty</p>
                                </>
                            )}
                        </motion.div>
                    ))}
                </div>

                {isHost ? (
                    <motion.div className="flex justify-center mt-4">
                        <button
                            onClick={handleStart}
                            className="bg-minimal-teal hover:bg-[#0b5c5f] text-white text-xl font-black py-5 px-14 rounded-2xl transition-all active:scale-95 shadow-md"
                        >
                            START GAME
                        </button>
                    </motion.div>
                ) : (
                    <div className="text-center p-4 bg-minimal-panel rounded-xl border border-white/5 text-slate-300">
                        Waiting for host ({players.find((p: any) => p.socketId === host)?.name || 'Host'}) to start the game...
                    </div>
                )}
            </motion.div>

            {/* Edit Settings Modal */}
            <AnimatePresence>
                {showEditModal && (
                    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="bg-minimal-panel border border-minimal-cyan/30 p-8 rounded-3xl w-full max-w-md relative shadow-2xl"
                        >
                            <button className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors bg-minimal-bg p-2 rounded-full" onClick={() => setShowEditModal(false)}>✕</button>
                            <h2 className="text-2xl font-bold mb-6 text-white text-center">Room Settings</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Max Players</label>
                                    <select
                                        value={maxPlayers}
                                        onChange={(e) => updateSettings('maxPlayers', Number(e.target.value))}
                                        className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-minimal-cyan transition-all appearance-none"
                                    >
                                        <option value={4}>4 Players</option>
                                        <option value={8}>8 Players</option>
                                        <option value={12}>12 Players</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Time (seconds)</label>
                                    <select
                                        value={roundTimeLimit || 60}
                                        onChange={(e) => updateSettings('roundTime', Number(e.target.value))}
                                        className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-minimal-cyan transition-all appearance-none"
                                    >
                                        <option value={60}>60 seconds</option>
                                        <option value={90}>90 seconds</option>
                                        <option value={120}>120 seconds</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-1">Number of Rounds & Cards</label>
                                    <select
                                        value={maxRounds || 10}
                                        onChange={(e) => updateSettings('maxRounds', Number(e.target.value))}
                                        className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-minimal-cyan transition-all appearance-none"
                                    >
                                        <option value={10}>10 Rounds (40 Cards)</option>
                                        <option value={20}>20 Rounds (80 Cards)</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                onClick={() => setShowEditModal(false)}
                                className="w-full mt-8 bg-minimal-teal hover:bg-[#0b5c5f] text-white font-bold py-3 px-4 rounded-xl shadow-lg border border-minimal-cyan/30 transition-all"
                            >
                                Done
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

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

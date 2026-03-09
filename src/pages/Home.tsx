import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { socket } from '../lib/socket';
import { motion, AnimatePresence } from 'framer-motion';
import ActionModal from '../components/ActionModal';
import type { ModalType } from '../components/ActionModal';
import GuideModal from '../components/GuideModal';

export default function Home() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [roomId, setRoomId] = useState('');
    const [maxPlayers, setMaxPlayers] = useState<number>(4);
    const [roundTime, setRoundTime] = useState<number>(60);
    const [maxRounds, setMaxRounds] = useState<number>(10);
    const [mode, setMode] = useState<'idle' | 'create' | 'join'>('idle');
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    const [modalConfig, setModalConfig] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: ModalType;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'alert'
    });

    const showAlert = (title: string, message: string, type: ModalType = 'alert') => {
        setModalConfig({ isOpen: true, title, message, type });
    };

    const handleCreateRoom = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return showAlert('Attention', 'Please enter your name!');
        socket.emit('create_room', { playerName: name, maxPlayers, roundTime, maxRounds }, (res: any) => {
            if (res.success) {
                sessionStorage.setItem('playerName', name);
                sessionStorage.setItem('roomId', res.roomId);
                navigate(`/lobby/${res.roomId}`);
            } else {
                showAlert('Failed', res.message);
            }
        });
    };

    const handleJoinRoom = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !roomId) return showAlert('Attention', 'Please enter your name and Room ID!');
        socket.emit('join_room', { roomId, playerName: name }, (res: any) => {
            if (res.success) {
                sessionStorage.setItem('playerName', name);
                sessionStorage.setItem('roomId', res.roomId);
                navigate(`/lobby/${res.roomId}`);
            } else {
                showAlert('Failed', res.message);
            }
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl p-8 md:p-12"
            >
                <div className={`text-center transition-all duration-300 ${mode === 'idle' ? 'mb-16' : 'mb-10'}`}>
                    <h1 className="text-6xl md:text-7xl font-black text-white mb-4 tracking-tighter drop-shadow-md">
                        REMI <span className="text-minimal-cyan">24</span>
                    </h1>
                    <p className="text-slate-400 text-lg md:text-xl font-medium tracking-wide">Play cards, make 24!</p>
                </div>

                <AnimatePresence mode="wait">
                    {mode === 'idle' ? (
                        <motion.div
                            key="idle-menu"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="grid gap-5"
                        >
                            <button
                                onClick={() => setMode('create')}
                                className="group relative overflow-hidden bg-minimal-teal hover:bg-[#0b5c5f] text-white font-bold py-5 px-6 rounded-2xl active:scale-95 transition-all text-xl"
                            >
                                <span className="relative z-10">Create New Room</span>
                            </button>

                            <button
                                onClick={() => setMode('join')}
                                className="group relative overflow-hidden bg-minimal-panel hover:bg-[#3d3d3d] text-white font-bold py-5 px-6 rounded-2xl active:scale-95 transition-all text-xl border border-white/5"
                            >
                                <span className="relative z-10">Join Room</span>
                            </button>

                            <button
                                onClick={() => setIsGuideOpen(true)}
                                className="group relative overflow-hidden bg-minimal-bg hover:bg-[#2a2a2a] text-slate-300 hover:text-white font-semibold py-5 px-6 rounded-2xl active:scale-95 transition-all text-lg border border-white/5"
                            >
                                <span className="relative z-10">How to Play</span>
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="form-menu"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="flex gap-2 mb-8 p-1 bg-minimal-bg rounded-xl border border-white/5">
                                <button
                                    type="button"
                                    className={`flex-1 py-3 text-sm font-bold rounded-lg transition-colors tracking-wide ${mode === 'create' ? 'bg-minimal-teal text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-[#2a2a2a]'}`}
                                    onClick={() => setMode('create')}
                                >
                                    Buat Room
                                </button>
                                <button
                                    type="button"
                                    className={`flex-1 py-3 text-sm font-bold rounded-lg transition-colors tracking-wide ${mode === 'join' ? 'bg-minimal-teal text-white shadow-md' : 'text-slate-400 hover:text-white hover:bg-[#2a2a2a]'}`}
                                    onClick={() => setMode('join')}
                                >
                                    Join Room
                                </button>
                            </div>

                            {mode === 'create' ? (
                                <form onSubmit={handleCreateRoom} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1">Player Name</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Enter your name"
                                            className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-minimal-cyan focus:border-minimal-cyan transition-all"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-1">Max Players</label>
                                            <select
                                                value={maxPlayers}
                                                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                                                className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-minimal-cyan focus:border-minimal-cyan transition-all appearance-none"
                                            >
                                                <option value={4}>4 Players</option>
                                                <option value={8}>8 Players</option>
                                                <option value={12}>12 Players</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-1">Time (seconds)</label>
                                            <select
                                                value={roundTime}
                                                onChange={(e) => setRoundTime(Number(e.target.value))}
                                                className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-minimal-cyan focus:border-minimal-cyan transition-all appearance-none"
                                            >
                                                <option value={60}>60 seconds</option>
                                                <option value={90}>90 seconds</option>
                                                <option value={120}>120 seconds</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1">Number of Rounds / Cards</label>
                                        <select
                                            value={maxRounds}
                                            onChange={(e) => setMaxRounds(Number(e.target.value))}
                                            className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-minimal-cyan focus:border-minimal-cyan transition-all appearance-none"
                                        >
                                            <option value={10}>10 Rounds (40 Cards)</option>
                                            <option value={20}>20 Rounds (80 Cards)</option>
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full mt-4 bg-minimal-teal hover:bg-[#0b5c5f] border border-minimal-cyan/30 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all active:scale-[0.98]"
                                    >
                                        Create New Room
                                    </button>
                                </form>
                            ) : (
                                <form onSubmit={handleJoinRoom} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1">Player Name</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Enter your name"
                                            className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-minimal-cyan focus:border-minimal-cyan transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-300 mb-1">ID Room</label>
                                        <input
                                            type="text"
                                            value={roomId}
                                            onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                                            placeholder="E.g.: ABCD"
                                            maxLength={4}
                                            className="w-full bg-minimal-bg border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 uppercase focus:outline-none focus:ring-1 focus:ring-minimal-cyan focus:border-minimal-cyan transition-all"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full mt-4 bg-minimal-teal hover:bg-[#0b5c5f] border border-minimal-cyan/30 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all active:scale-[0.98]"
                                    >
                                        Enter Room
                                    </button>
                                </form>
                            )}

                            <button
                                onClick={() => setMode('idle')}
                                className="w-full mt-4 text-slate-400 hover:text-white text-sm transition-colors py-2"
                            >
                                Back to Main Menu
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            <ActionModal
                isOpen={modalConfig.isOpen}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
            />

            <GuideModal
                isOpen={isGuideOpen}
                onClose={() => setIsGuideOpen(false)}
            />
        </div>
    );
}

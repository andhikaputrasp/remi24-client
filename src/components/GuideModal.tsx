import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, XCircle } from 'lucide-react';

interface GuideModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function GuideModal({ isOpen, onClose }: GuideModalProps) {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-minimal-panel border border-minimal-cyan/30 p-6 md:p-8 rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden"
                >
                    <div className="absolute top-0 left-0 right-0 h-1 bg-minimal-teal" />

                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                    >
                        <XCircle className="w-6 h-6" />
                    </button>

                    <div className="flex items-center gap-3 mb-6">
                        <BookOpen className="w-8 h-8 text-minimal-cyan" />
                        <h3 className="text-2xl font-bold text-white">How to Play</h3>
                    </div>

                    <div className="space-y-4 text-slate-300 text-sm md:text-base max-h-[60vh] overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-minimal-bg [&::-webkit-scrollbar-thumb]:bg-[#3a3a3a] [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#4a4a4a]">
                        <div className="bg-minimal-bg p-4 rounded-xl border border-white/5">
                            <h4 className="font-bold text-minimal-cyan mb-2">1. Objective</h4>
                            <p>Use mathematical operations (Add, Subtract, Multiply, Divide) on the 4 given cards to make exactly 24.</p>
                        </div>

                        <div className="bg-minimal-bg p-4 rounded-xl border border-white/5">
                            <h4 className="font-bold text-minimal-cyan mb-2">2. Card Values</h4>
                            <ul className="list-disc list-inside space-y-1 ml-2">
                                <li><strong>Ace (A):</strong> 1</li>
                                <li><strong>Angka (2-10):</strong> Face value</li>
                            </ul>
                        </div>

                        <div className="bg-minimal-bg p-4 rounded-xl border border-white/5">
                            <h4 className="font-bold text-minimal-cyan mb-2">3. Time & Points</h4>
                            <p>There is a time limit for each round. The faster you find the correct answer, the more points you get!</p>
                        </div>

                        <div className="bg-minimal-bg p-4 rounded-xl border border-white/5">
                            <h4 className="font-bold text-minimal-cyan mb-2">4. Winner</h4>
                            <p>The player with the highest points at the end of all rounds is declared the winner.</p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full mt-6 py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-all active:scale-95 bg-minimal-teal hover:bg-[#0b5c5f] border border-minimal-cyan/30"
                    >
                        Understood
                    </button>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

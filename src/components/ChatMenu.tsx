import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PRESET_MESSAGES = [
    "lama",
    "bot",
    "seru ya bego begoin orang",
    "akarin dulu baru bagiin",
    "pemikiran lu kejauhan",
    "gampang itu",
    "belajar lagi sana",
    "gak ada lawan sepadan"
];

interface ChatMenuProps {
    onSendMessage: (msg: string) => void;
}

export default function ChatMenu({ onSendMessage }: ChatMenuProps) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleSend = (msg: string) => {
        onSendMessage(msg);
        setIsOpen(false);
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end" ref={menuRef}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                        transition={{ type: "spring", bounce: 0.4, duration: 0.4 }}
                        className="mb-4 bg-minimal-panel border border-minimal-cyan/30 rounded-2xl shadow-2xl overflow-hidden w-64 max-h-[60vh] flex flex-col"
                    >
                        <div className="p-3 border-b border-white/5 bg-minimal-bg">
                            <h3 className="text-sm font-bold text-slate-300">Quick Chat</h3>
                        </div>
                        <div className="overflow-y-auto p-2 space-y-1 custom-scrollbar">
                            {PRESET_MESSAGES.map((msg, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSend(msg)}
                                    className="w-full text-left px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-[#2a2a2a] rounded-lg transition-colors break-words"
                                >
                                    {msg}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 ${isOpen ? 'bg-rose-500 hover:bg-rose-600 text-white border-rose-400' : 'bg-minimal-teal hover:bg-[#0b5c5f] text-white border-minimal-cyan/50'} border-2`}
            >
                {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
            </button>
        </div>
    );
}

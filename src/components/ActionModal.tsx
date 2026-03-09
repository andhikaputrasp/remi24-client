import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, HelpCircle, CheckCircle2 } from 'lucide-react';

export type ModalType = 'alert' | 'confirm' | 'success';

interface ActionModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    type?: ModalType;
    onClose: () => void;
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
}

export default function ActionModal({
    isOpen,
    title,
    message,
    type = 'alert',
    onClose,
    onConfirm,
    confirmText = 'OK',
    cancelText = 'Cancel'
}: ActionModalProps) {
    if (!isOpen) return null;

    const handleConfirm = () => {
        if (onConfirm) onConfirm();
        onClose();
    };

    const getIcon = () => {
        switch (type) {
            case 'confirm':
                return <HelpCircle className="w-12 h-12 text-minimal-cyan mb-4" />;
            case 'success':
                return <CheckCircle2 className="w-12 h-12 text-minimal-cyan mb-4" />;
            case 'alert':
            default:
                return <AlertCircle className="w-12 h-12 text-rose-400 mb-4" />;
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-minimal-panel border border-minimal-cyan/30 p-8 rounded-3xl w-full max-w-sm shadow-2xl flex flex-col items-center text-center relative overflow-hidden"
                >
                    {/* Background Detail */}
                    <div className={`absolute top-0 left-0 right-0 h-1 ${type === 'alert' ? 'bg-rose-500' :
                        type === 'success' ? 'bg-minimal-cyan' :
                            'bg-minimal-teal'
                        }`} />

                    {getIcon()}

                    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
                    <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                        {message}
                    </p>

                    <div className="flex gap-3 w-full">
                        {type === 'confirm' && (
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 px-4 rounded-xl font-semibold text-slate-300 bg-minimal-bg hover:bg-[#2a2a2a] hover:text-white transition-all border border-white/5 active:scale-95"
                            >
                                {cancelText}
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={type === 'confirm' ? handleConfirm : onClose}
                            className={`flex-1 py-3 px-4 rounded-xl font-bold text-white shadow-lg transition-all active:scale-95 border ${type === 'alert'
                                ? 'bg-rose-500 hover:bg-rose-600 border-rose-400/30'
                                : 'bg-minimal-teal hover:bg-[#0b5c5f] border-minimal-cyan/30'
                                }`}
                        >
                            {confirmText}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Phone, X, Send } from "lucide-react";

import { TEL, whatsappLink } from "@/lib/contact";

const predefinedMessages = [
    "Hi OKHub, I'd like to know more about your training programmes.",
    "Hi OKHub, I have a project I'd like built. Can we talk?",
    "Hi OKHub, I'd like to schedule a call.",
];

export default function FloatingContact() {
    const [isOpen, setIsOpen] = useState(false);

    const handleWhatsApp = (message: string) => {
        window.open(whatsappLink(message), "_blank");
        setIsOpen(false);
    };

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[#d6d6d1] bg-white p-5 shadow-lg dark:border-white/10 dark:bg-[#141414]"
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-display text-lg font-semibold text-[#0e0e0e] dark:text-white">
                                Send a Message
                            </h3>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="rounded-full p-1.5 text-black/55 hover:text-[#0e0e0e] dark:text-white/55 dark:hover:text-white"
                                aria-label="Close"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex flex-col gap-2">
                            {predefinedMessages.map((msg, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleWhatsApp(msg)}
                                    className="group flex items-start gap-3 rounded-lg border border-[#d6d6d1] p-3 text-left transition-colors hover:border-[#0e0e0e] dark:border-white/10 dark:hover:border-white/50"
                                >
                                    <Send className="mt-1 h-4 w-4 shrink-0 text-black/50 group-hover:text-[#0e0e0e] dark:text-white/50 dark:group-hover:text-white" />
                                    <span className="text-sm text-black/75 group-hover:text-[#0e0e0e] dark:text-white/75 dark:group-hover:text-white">
                                        {msg}
                                    </span>
                                </button>
                            ))}
                            <button
                                onClick={() => setIsOpen(false)}
                                className="mt-2 w-full rounded-full py-2.5 text-sm font-semibold text-black/60 transition-colors hover:text-[#0e0e0e] dark:text-white/60 dark:hover:text-white"
                            >
                                Cancel
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* One quiet ink pill instead of two bright 48px circles: it sat
                over content on every page. Both links and labels are kept. */}
            <div className="flex items-center rounded-full bg-[#0e0e0e] p-1 text-white shadow-md dark:border dark:border-white/15 dark:bg-[#141414]">
                {/* Phone Call Button */}
                <a
                    href={TEL}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    aria-label="Call Us"
                >
                    <Phone className="h-4 w-4" />
                </a>

                <span className="mx-0.5 h-5 w-px bg-white/20" aria-hidden="true" />

                {/* WhatsApp Button */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    aria-label="Chat on WhatsApp"
                    aria-expanded={isOpen}
                >
                    {isOpen ? <X className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
                </button>
            </div>
        </div>
    );
}

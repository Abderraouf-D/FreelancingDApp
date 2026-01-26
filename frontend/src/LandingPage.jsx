import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-900 text-white overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
                <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-[-20%] left-[20%] w-[500px] h-[500px] bg-pink-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            </div>

            <div className="relative z-10 container mx-auto px-6 py-20 flex flex-col items-center justify-center min-h-screen text-center">
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-600 mb-6"
                >
                    Trustless Freelancing
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-xl text-slate-300 max-w-2xl mb-12"
                >
                    The future of work is decentralized. Secure escrow, zero middlemen, and instant payments powered by Smart Contracts.
                </motion.p>

                <div className="grid md:grid-cols-3 gap-8 mb-16 w-full max-w-5xl">
                    <FeatureCard
                        title="Escrow Security"
                        desc="Funds are locked in a Smart Contract on creation. Clients can't run away, Freelancers get paid instantly upon approval."
                        icon="🔒"
                        delay={0.4}
                    />
                    <FeatureCard
                        title="No Middlemen"
                        desc="Direct P2P interaction. No platforms taking 20% fees. You own your reputation and your money."
                        icon="🤝"
                        delay={0.6}
                    />
                    <FeatureCard
                        title="Transparent History"
                        desc="Wait, is your resume real? On blockchain, every completed job is verifiable proof of work."
                        icon="📜"
                        delay={0.8}
                    />
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/app')}
                    className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full text-lg font-bold shadow-lg hover:shadow-blue-500/50 transition-all"
                >
                    Launch DApp
                </motion.button>
            </div>
        </div>
    );
};

const FeatureCard = ({ title, desc, icon, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay }}
        className="p-8 bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl hover:bg-slate-800 transition-colors"
    >
        <div className="text-4xl mb-4">{icon}</div>
        <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
        <p className="text-slate-400">{desc}</p>
    </motion.div>
);

export default LandingPage;

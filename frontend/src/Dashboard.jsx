import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
// Load address and ABI dynamically from the deployment script output
import config from './config.json';

const CONTRACT_ADDRESS = config.address;
const CONTRACT_ABI = config.abi;

const Dashboard = () => {
    const [account, setAccount] = useState(null);
    const [contract, setContract] = useState(null);
    const [offers, setOffers] = useState([]);
    const [activeTab, setActiveTab] = useState('client'); // 'client' or 'freelancer'

    // Form State
    const [formData, setFormData] = useState({ title: '', description: '', price: '', deadline: '' });
    const [loading, setLoading] = useState(false);
    const [workUrl, setWorkUrl] = useState('');


    useEffect(() => {
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                    // Re-connect to update signer if needed
                    connectWallet();
                } else {
                    setAccount(null);
                    setContract(null);
                }
            });

            window.ethereum.on('chainChanged', () => {
                window.location.reload();
            });
        }

        return () => {
            if (window.ethereum) {
                window.ethereum.removeAllListeners('accountsChanged');
                window.ethereum.removeAllListeners('chainChanged');
            }
        };
    }, []);

    const connectWallet = async () => {
        if (window.ethereum) {
            try {
                const provider = new ethers.BrowserProvider(window.ethereum);
                const signer = await provider.getSigner();
                const address = await signer.getAddress();
                setAccount(address);

                const newContract = new ethers.Contract(
                    CONTRACT_ADDRESS,
                    CONTRACT_ABI,
                    signer
                );
                setContract(newContract);



                fetchOffers(newContract);

            } catch (err) {
                console.error("Error connecting wallet:", err);
            }
        } else {
            alert("Please install MetaMask!");
        }
    };

    const fetchOffers = async (contractInstance) => {
        try {
            const allOffers = await contractInstance.getAllOffers();
            console.log(allOffers);
            // Format offers from struct
            const formattedOffers = allOffers.map(offer => ({
                id: Number(offer.id),
                title: offer.title,
                description: offer.description,
                price: ethers.formatEther(offer.price),
                deadline: Number(offer.deadline),
                client: offer.client,
                freelancer: offer.freelancer,
                isAccepted: offer.isAccepted,
                isDone: offer.isDone,
                isCancelled: offer.isCancelled,
                isSubmitted: offer.isSubmitted,
                workUrl: offer.workUrl,
                isDisputed: offer.isDisputed,
                createdAt: offer.createdAt
            }));
            setOffers(formattedOffers);
        } catch (err) {
            console.error("Error fetching offers:", err);
        }
    };

    const createOffer = async (e) => {
        e.preventDefault();
        if (!contract) return;
        setLoading(true);
        try {
            const priceWei = ethers.parseEther(formData.price);
            // Deadline in seconds (current + input hours)
            const deadlineTimestamp = Math.floor(Date.now() / 1000) + (Number(formData.deadline) * 3600);

            const tx = await contract.createOffer(
                formData.title,
                formData.description,
                deadlineTimestamp,
                { value: priceWei }
            );
            await tx.wait();
            fetchOffers(contract);
            setFormData({ title: '', description: '', price: '', deadline: '' });
        } catch (err) {
            console.error("Error creating offer:", err);
            alert("Transaction failed: " + err.message);
        }
        setLoading(false);
    };

    const cancelOffer = async (id) => {
        if (!contract) return;
        setLoading(true);
        try {
            const tx = await contract.cancelOffer(id);
            await tx.wait();
            fetchOffers(contract);
        } catch (err) {
            console.error(err);
            alert("Failed to cancel offer");
        }
        setLoading(false);
    };

    const acceptOffer = async (id) => {
        if (!contract) return;
        setLoading(true);
        try {
            const tx = await contract.acceptOffer(id);
            await tx.wait();
            fetchOffers(contract);
        } catch (err) {
            console.error(err);
            alert("Failed to accept offer");
        }
        setLoading(false);
    };

    const markAsDone = async (id) => {
        if (!contract) return;
        setLoading(true);
        try {
            const tx = await contract.markAsDone(id);
            await tx.wait();
            fetchOffers(contract);
        } catch (err) {
            console.error(err);
            alert("Failed to mark as done");
        }
        setLoading(false);
    };

    const submitWork = async (id) => {
        if (!contract || !workUrl) return alert("Enter URL");
        setLoading(true);
        try {
            const tx = await contract.submitWork(id, workUrl);
            await tx.wait();
            setWorkUrl(''); // Reset
            fetchOffers(contract);
        } catch (err) {
            console.error(err);
            alert("Failed to submit work");
        }
        setLoading(false);
    };

    const raiseDispute = async (id) => {
        if (!contract) return;
        if (!confirm("Are you sure you want to raise a dispute? An admin will review.")) return;
        setLoading(true);
        try {
            const tx = await contract.raiseDispute(id);
            await tx.wait();
            fetchOffers(contract);
        } catch (err) {
            console.error(err);
            alert("Failed to raise dispute");
        }
        setLoading(false);
    };



    if (!account) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
                <h2 className="text-3xl font-bold mb-8">Connect Wallet to Continue</h2>
                <button
                    onClick={connectWallet}
                    className="px-8 py-3 bg-blue-600 rounded-lg font-bold hover:bg-blue-700 transition"
                >
                    Connect MetaMask
                </button>
            </div>
        );
    }

    const clientOffers = offers.filter(o => o.client.toLowerCase() === account.toLowerCase());
    const availableOffers = offers.filter(o => !o.isAccepted && !o.isCancelled);
    const myWorks = offers.filter(o => o.freelancer.toLowerCase() === account.toLowerCase());

    return (
        <div className="min-h-screen bg-slate-900 text-white p-6">
            <header className="flex justify-between items-center mb-10 max-w-6xl mx-auto">
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">FreelanceDApp</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-400 bg-slate-800 px-4 py-2 rounded-full font-mono">
                        {account.slice(0, 6)}...{account.slice(-4)}
                    </span>
                </div>
            </header>

            <div className="max-w-6xl mx-auto">
                <div className="flex gap-4 mb-8">
                    <button
                        onClick={() => setActiveTab('client')}
                        className={`px-6 py-2 rounded-lg font-bold transition ${activeTab === 'client' ? 'bg-blue-600' : 'bg-slate-800 hover:bg-slate-700'}`}
                    >
                        Client View
                    </button>
                    <button
                        onClick={() => setActiveTab('freelancer')}
                        className={`px-6 py-2 rounded-lg font-bold transition ${activeTab === 'freelancer' ? 'bg-purple-600' : 'bg-slate-800 hover:bg-slate-700'}`}
                    >
                        Freelancer View
                    </button>

                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'client' ? (
                        <motion.div
                            key="client"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="grid md:grid-cols-3 gap-8"
                        >
                            {/* CREATE OFFER */}
                            <div className="md:col-span-1 bg-slate-800 p-6 rounded-2xl border border-slate-700 h-fit">
                                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                                    <span className="text-blue-400">+</span> Create New Offer
                                </h2>
                                <form onSubmit={createOffer} className="space-y-4">
                                    <input
                                        type="text"
                                        placeholder="Project Title"
                                        className="w-full bg-slate-700 border-none rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500"
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        value={formData.title}
                                        required
                                    />
                                    <textarea
                                        placeholder="Description"
                                        className="w-full bg-slate-700 border-none rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500"
                                        rows="4"
                                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        value={formData.description}
                                        required
                                    />
                                    <div className="flex gap-4">
                                        <input
                                            type="number"
                                            placeholder="ETH Price"
                                            step="0.01"
                                            className="w-full bg-slate-700 border-none rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500"
                                            onChange={e => setFormData({ ...formData, price: e.target.value })}
                                            value={formData.price}
                                            required
                                        />
                                        <input
                                            type="number"
                                            placeholder="Hours"
                                            className="w-full bg-slate-700 border-none rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500"
                                            onChange={e => setFormData({ ...formData, deadline: e.target.value })}
                                            value={formData.deadline}
                                            required
                                        />
                                    </div>
                                    <button
                                        disabled={loading}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
                                    >
                                        {loading ? 'Creating...' : 'Create & Deposit Escrow'}
                                    </button>
                                </form>
                            </div>

                            {/* MY OFFERS LIST */}
                            <div className="md:col-span-2 space-y-6">
                                <h2 className="text-xl font-bold text-slate-400">My Posted Offers</h2>
                                {clientOffers.length === 0 ? <div className="text-slate-500 italic">No offers created yet.</div> : (
                                    clientOffers.map(offer => (
                                        <div key={offer.id} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 relative overflow-hidden group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-white">{offer.title}</h3>
                                                    <p className="text-slate-400 text-sm mt-1">{offer.description}</p>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-2xl font-bold text-green-400">{offer.price} ETH</div>
                                                    <div className={`text-xs font-bold px-2 py-1 rounded inline-block mt-2 ${offer.isCancelled ? 'bg-red-500/20 text-red-400' :
                                                        offer.isDone ? 'bg-green-500/20 text-green-400' :
                                                            offer.isAccepted ? 'bg-yellow-500/20 text-yellow-400' :
                                                                'bg-blue-500/20 text-blue-400'
                                                        }`}>
                                                        {offer.isCancelled ? 'CANCELLED' : offer.isDone ? 'COMPLETED' : offer.isAccepted ? 'IN PROGRESS' : 'OPEN'}
                                                    </div>
                                                </div>
                                            </div>

                                            {offer.isAccepted && !offer.isDone && !offer.isCancelled && (
                                                <div className="border-t border-slate-700 pt-4 mt-4 space-y-3">
                                                    <div className="flex justify-between items-center">
                                                        <div className="text-sm text-slate-400">
                                                            Freelancer: <span className="font-mono text-white">{offer.freelancer.slice(0, 6)}...</span>
                                                        </div>
                                                        {offer.isSubmitted && (
                                                            <a href={offer.workUrl} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline text-sm font-bold">
                                                                View Submitted Work ↗
                                                            </a>
                                                        )}
                                                    </div>

                                                    {!offer.isDisputed ? (
                                                        <div className="flex gap-2 justify-end">
                                                            <button
                                                                onClick={() => raiseDispute(offer.id)}
                                                                disabled={loading}
                                                                className="px-4 py-2 border border-red-500 text-red-400 hover:bg-red-500/10 rounded-lg font-bold text-sm transition"
                                                            >
                                                                Raise Dispute
                                                            </button>
                                                            <button
                                                                onClick={() => markAsDone(offer.id)}
                                                                disabled={loading}
                                                                className="px-6 py-2 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-sm transition"
                                                            >
                                                                Approve & Release Funds
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="text-center p-2 bg-red-500/20 text-red-200 rounded font-bold">
                                                            ⚠️ DISPUTE RAISED - CONTRACT FROZEN
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {!offer.isAccepted && !offer.isCancelled && (
                                                <div className="border-t border-slate-700 pt-4 mt-4 flex justify-end">
                                                    <button
                                                        onClick={() => cancelOffer(offer.id)}
                                                        disabled={loading}
                                                        className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-bold text-sm transition"
                                                    >
                                                        Cancel & Refund
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="freelancer"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-8"
                        >
                            <div>
                                <h2 className="text-xl font-bold mb-6 text-purple-400">Available Projects</h2>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {availableOffers.length === 0 ? <p className="text-slate-500 italic">No projects available.</p> :
                                        availableOffers.map(offer => (
                                            <div key={offer.id} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 hover:border-purple-500/50 transition">
                                                <div className="flex justify-between mb-4">
                                                    <h3 className="font-bold text-lg">{offer.title}</h3>
                                                    <span className="font-mono text-green-400 font-bold">{offer.price} ETH</span>
                                                </div>
                                                <p className="text-slate-400 text-sm mb-6 h-12 line-clamp-2">{offer.description}</p>
                                                <button
                                                    onClick={() => acceptOffer(offer.id)}
                                                    disabled={loading}
                                                    className="w-full py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-bold transition"
                                                >
                                                    Accept Job
                                                </button>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold mb-6 text-blue-400">My Active Jobs</h2>
                                <div className="space-y-4">
                                    {myWorks.length === 0 ? <p className="text-slate-500 italic">You haven't accepted any jobs.</p> :
                                        myWorks.map(offer => (
                                            <div key={offer.id} className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="font-bold text-lg">{offer.title}</h3>
                                                        <p className="text-sm text-slate-400">Client: {offer.client.slice(0, 6)}...</p>
                                                    </div>
                                                    <div className={`px-4 py-1 rounded-full text-xs font-bold ${offer.isDone ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                                        {offer.isDone ? 'PAID' : 'IN PROGRESS'}
                                                    </div>
                                                </div>

                                                {!offer.isDone && (
                                                    <div className="mt-4 space-y-4">
                                                        {offer.isDisputed ? (
                                                            <div className="bg-red-500/10 text-red-400 p-3 rounded font-bold text-center">
                                                                ⚠ DISPUTE RAISED - CONTRACT FROZEN
                                                            </div>
                                                        ) : (
                                                            <>
                                                                {!offer.isSubmitted ? (
                                                                    <div className="flex gap-2">
                                                                        <input
                                                                            type="text"
                                                                            placeholder="Work URL (Github/Drive)"
                                                                            className="flex-1 bg-slate-900 border border-slate-600 rounded p-2 text-sm"
                                                                            value={workUrl}
                                                                            onChange={e => setWorkUrl(e.target.value)}
                                                                        />
                                                                        <button
                                                                            onClick={() => submitWork(offer.id)}
                                                                            disabled={loading}
                                                                            className="bg-purple-600 hover:bg-purple-700 px-4 rounded font-bold text-sm"
                                                                        >
                                                                            Submit
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <div className="text-green-400 bg-green-500/10 p-2 rounded text-center text-sm font-bold">
                                                                        ✓ Work Submitted - Waiting for Client Approval
                                                                    </div>
                                                                )}

                                                                <button
                                                                    onClick={() => raiseDispute(offer.id)}
                                                                    className="w-full border border-red-500/50 text-red-400 hover:bg-red-500/10 py-2 rounded text-sm transition"
                                                                >
                                                                    Raise Dispute
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Dashboard;

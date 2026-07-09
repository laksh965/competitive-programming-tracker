import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { ThemeContext } from "../context/ThemeContext";
import PlatformCard from "../components/PlatformCard";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

function Dashboard() {
    const navigate = useNavigate();
    const { theme } = useContext(ThemeContext);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Handle linking states
    const [cfInput, setCfInput] = useState("");
    const [lcInput, setLcInput] = useState("");
    const [ccInput, setCcInput] = useState("");
    const [gfgInput, setGfgInput] = useState("");
    const [submittingCf, setSubmittingCf] = useState(false);
    const [submittingLc, setSubmittingLc] = useState(false);
    const [submittingCc, setSubmittingCc] = useState(false);
    const [submittingGfg, setSubmittingGfg] = useState(false);

    // Onboarding states
    const [onboardCf, setOnboardCf] = useState("");
    const [onboardLc, setOnboardLc] = useState("");
    const [onboardCc, setOnboardCc] = useState("");
    const [onboardGfg, setOnboardGfg] = useState("");
    const [submittingOnboard, setSubmittingOnboard] = useState(false);

    // Settings modal & preferences states
    const [settingsModalOpen, setSettingsModalOpen] = useState(false);
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [contestReminders, setContestReminders] = useState(true);
    const [contestResults, setContestResults] = useState(true);
    const [reminderDays, setReminderDays] = useState(2);
    const [savingSettings, setSavingSettings] = useState(false);
    const [sendingTest, setSendingTest] = useState(false);
    const [settingsMessage, setSettingsMessage] = useState(null);

    const fetchDashboard = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/");
                return;
            }

            const response = await api.get("/dashboard", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setData(response.data);
            if (response.data && response.data.user) {
                const u = response.data.user;
                setEmailNotifications(u.emailNotificationsEnabled !== false);
                setContestReminders(u.contestRemindersEnabled !== false);
                setContestResults(u.contestResultsEnabled !== false);
                setReminderDays(u.reminderDaysBefore ?? 2);
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || "Failed to fetch dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const updateHandle = async (e, platform, username, setSubmitting, clearInput) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        try {
            const token = localStorage.getItem("token");
            const endpoint = 
                platform === "cf" ? "/auth/codeforces" : 
                platform === "lc" ? "/auth/leetcode" : 
                platform === "cc" ? "/auth/codechef" : "/auth/gfg";
            
            const payload = 
                platform === "cf" ? { codeforcesHandle: username } : 
                platform === "lc" ? { leetcodeUsername: username } : 
                platform === "cc" ? { codechefHandle: username } : { gfgHandle: username };

            await api.put(endpoint, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            clearInput("");
            fetchDashboard();
        } catch (err) {
            const platformName = 
                platform === "cf" ? "Codeforces" : 
                platform === "lc" ? "LeetCode" : 
                platform === "cc" ? "CodeChef" : "GeeksforGeeks";
            alert(err.response?.data?.message || `Failed to update ${platformName} handle.`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleOnboardSubmit = async (e) => {
        e.preventDefault();
        if (!onboardCf.trim() && !onboardLc.trim() && !onboardCc.trim() && !onboardGfg.trim()) {
            alert("Please enter at least one profile username.");
            return;
        }

        setSubmittingOnboard(true);
        try {
            const token = localStorage.getItem("token");
            
            if (onboardCf.trim()) {
                await api.put("/auth/codeforces", { codeforcesHandle: onboardCf.trim() }, {
                    headers: { Authorization: `Bearer ${token}` },
                });
            }

            if (onboardLc.trim()) {
                await api.put("/auth/leetcode", { leetcodeUsername: onboardLc.trim() }, {
                    headers: { Authorization: `Bearer ${token}` },
                });
            }

            if (onboardCc.trim()) {
                await api.put("/auth/codechef", { codechefHandle: onboardCc.trim() }, {
                    headers: { Authorization: `Bearer ${token}` },
                });
            }

            if (onboardGfg.trim()) {
                await api.put("/auth/gfg", { gfgHandle: onboardGfg.trim() }, {
                    headers: { Authorization: `Bearer ${token}` },
                });
            }

            setOnboardCf("");
            setOnboardLc("");
            setOnboardCc("");
            setOnboardGfg("");
            fetchDashboard();
        } catch (err) {
            alert(err.response?.data?.message || "Failed during onboarding configuration.");
        } finally {
            setSubmittingOnboard(false);
        }
    };

    const scrollToPlatform = (cardId) => {
        const element = document.getElementById(cardId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Focus input in that card after a brief delay
            const input = element.querySelector("input[type='text']");
            if (input) {
                setTimeout(() => {
                    input.focus();
                }, 400);
            }

            // Apply pulse outline animation
            element.classList.add("highlight-pulse");
            setTimeout(() => {
                element.classList.remove("highlight-pulse");
            }, 2000);
        }
    };

    const showSettingsMessage = (text, type = "success") => {
        setSettingsMessage({ text, type });
        setTimeout(() => {
            setSettingsMessage(null);
        }, 4500);
    };

    const saveSettings = async () => {
        setSavingSettings(true);
        try {
            const token = localStorage.getItem("token");
            const response = await api.put("/auth/notifications", {
                emailNotificationsEnabled: emailNotifications,
                contestRemindersEnabled: contestReminders,
                contestResultsEnabled: contestResults,
                reminderDaysBefore: reminderDays,
            }, {
                headers: { Authorization: `Bearer ${token}` },
            });
            
            setData(prev => ({
                ...prev,
                user: response.data.user
            }));
            
            showSettingsMessage("Preferences saved successfully!", "success");
            setTimeout(() => {
                setSettingsModalOpen(false);
            }, 1200);
        } catch (err) {
            console.error(err);
            showSettingsMessage(err.response?.data?.message || "Failed to save settings.", "error");
        } finally {
            setSavingSettings(false);
        }
    };

    const triggerTestEmail = async () => {
        setSendingTest(true);
        try {
            const token = localStorage.getItem("token");
            await api.post("/auth/notifications/test", {}, {
                headers: { Authorization: `Bearer ${token}` },
            });
            showSettingsMessage("Test email sent! Check inbox.", "success");
        } catch (err) {
            console.error(err);
            showSettingsMessage(err.response?.data?.message || "Test dispatch failed.", "error");
        } finally {
            setSendingTest(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6">
                <div className="w-10 h-10 rounded-full border-2 border-[var(--border-color)] border-t-[var(--accent-gold)] animate-spin mb-4"></div>
                <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">Loading Metrics...</h2>
            </div>
        );
    }

    // Onboarding setup screen
    if (error === "No handles added" || error === "Codeforces handle not added") {
        return (
            <div className="flex-1 flex items-center justify-center px-4 py-12 royal-transition">
                <div className="w-full max-w-xl bg-[var(--bg-card)] border border-[var(--border-color)] p-8 rounded-xl shadow-[var(--shadow-royal)] royal-transition">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded bg-[var(--accent-gold)] font-serif text-sm font-bold text-[var(--bg-card)] shadow mb-4">
                            C
                        </div>
                        <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                            Link Platforms
                        </h1>
                        <p className="text-[var(--text-secondary)] text-sm mt-2">
                            Link your Codeforces, LeetCode, CodeChef, or GeeksforGeeks usernames to populate your tracking console.
                        </p>
                    </div>

                    <form onSubmit={handleOnboardSubmit} className="space-y-6">
                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                Codeforces Handle
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Tourist"
                                value={onboardCf}
                                onChange={(e) => setOnboardCf(e.target.value)}
                                className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-450 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                LeetCode Username
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. lc_user"
                                value={onboardLc}
                                onChange={(e) => setOnboardLc(e.target.value)}
                                className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-450 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                CodeChef Handle
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. gen_korotkevich"
                                value={onboardCc}
                                onChange={(e) => setOnboardCc(e.target.value)}
                                className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-450 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                                GeeksforGeeks Handle
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. gfg_coder"
                                value={onboardGfg}
                                onChange={(e) => setOnboardGfg(e.target.value)}
                                className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-450 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submittingOnboard}
                            className="w-full py-3 px-4 rounded bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] font-serif font-bold tracking-wider uppercase text-xs transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        >
                            {submittingOnboard ? "Configuring Profiles..." : "Confirm & Setup"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6">
                <div className="bg-[var(--bg-card)] border border-[var(--border-color)] p-8 rounded-xl text-center max-w-md shadow-[var(--shadow-royal)]">
                    <h2 className="text-red-500 font-serif font-bold text-lg mb-2">Error resolving profile</h2>
                    <p className="text-[var(--text-secondary)] text-sm mb-6">{error}</p>
                    <button 
                        onClick={fetchDashboard}
                        className="px-5 py-2.5 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] font-semibold text-xs uppercase tracking-wider rounded transition-colors cursor-pointer"
                    >
                        Retry Connection
                    </button>
                </div>
            </div>
        );
    }

    const { user, codeforces, leetcode, codechef, gfg } = data;

    const unlinkedPlatforms = [];
    if (!user.codeforcesHandle) {
        unlinkedPlatforms.push({
            id: "cf",
            name: "Codeforces",
            cardId: "cf-card",
            logo: "/codeforces.png",
            colorClass: "bg-white p-0.5 border border-zinc-200/50"
        });
    }
    if (!user.leetcodeUsername) {
        unlinkedPlatforms.push({
            id: "lc",
            name: "LeetCode",
            cardId: "lc-card",
            logo: "/leetcode.png",
            colorClass: "bg-white p-0.5 border border-zinc-200/50"
        });
    }
    if (!user.codechefHandle) {
        unlinkedPlatforms.push({
            id: "cc",
            name: "CodeChef",
            cardId: "cc-card",
            logo: "/codechef.png",
            colorClass: "bg-white p-0.5 border border-zinc-200/50"
        });
    }
    if (!user.gfgHandle) {
        unlinkedPlatforms.push({
            id: "gfg",
            name: "GeeksforGeeks",
            cardId: "gfg-card",
            logo: "/gfg.png",
            colorClass: "bg-white p-0.5 border border-zinc-200/50"
        });
    }

    // Custom performance tier calculations
    const getCfTierBadge = (rating) => {
        if (!rating) return { title: "Rookie", color: "bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400" };
        if (rating >= 2400) return { title: "Grandmaster", color: "bg-red-500/10 border-red-500/30 text-red-500" };
        if (rating >= 1900) return { title: "Master Cadet", color: "bg-orange-500/10 border-orange-500/30 text-orange-500" };
        if (rating >= 1600) return { title: "Expert Cadet", color: "bg-violet-500/10 border-violet-500/30 text-violet-500" };
        if (rating >= 1400) return { title: "Specialist", color: "bg-cyan-500/10 border-cyan-500/30 text-cyan-500" };
        return { title: "Pupil", color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" };
    };

    const getLcTierBadge = (solved) => {
        if (!solved) return { title: "Novice", color: "bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400" };
        if (solved >= 400) return { title: "Elite Solver", color: "bg-amber-500/10 border-amber-500/30 text-amber-500 font-bold" };
        if (solved >= 150) return { title: "Competent Explorer", color: "bg-blue-500/10 border-blue-500/30 text-blue-500" };
        return { title: "Initiate", color: "bg-stone-500/10 border-stone-500/30 text-stone-500" };
    };

    const getCcTierBadge = (rating) => {
        if (!rating) return { title: "1★ Rookie", color: "bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400" };
        if (rating >= 2500) return { title: "7★ Deity", color: "bg-red-500/10 border-red-500/30 text-red-500 font-bold" };
        if (rating >= 2200) return { title: "6★ Master", color: "bg-orange-500/10 border-orange-500/30 text-orange-500" };
        if (rating >= 2000) return { title: "5★ Master", color: "bg-amber-500/10 border-amber-500/30 text-amber-500" };
        if (rating >= 1800) return { title: "4★ Expert", color: "bg-violet-500/10 border-violet-500/30 text-violet-500" };
        if (rating >= 1600) return { title: "3★ Specialist", color: "bg-blue-500/10 border-blue-500/30 text-blue-500" };
        if (rating >= 1400) return { title: "2★ Pupil", color: "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" };
        return { title: "1★ Newbie", color: "bg-stone-500/10 border-stone-500/30 text-stone-500" };
    };

    // Chart configurations
    const getSolvedChartData = (solvedData) => {
        if (!solvedData) return null;
        return {
            labels: ["Easy", "Medium", "Hard"],
            datasets: [
                {
                    data: [solvedData.easy, solvedData.medium, solvedData.hard],
                    backgroundColor: [
                        "rgba(16, 185, 129, 0.8)",  // Emerald/Green
                        "rgba(245, 158, 11, 0.8)",  // Amber/Orange
                        "rgba(220, 38, 38, 0.8)",    // Red
                    ],
                    borderColor: [
                        "rgb(16, 185, 129)",
                        "rgb(245, 158, 11)",
                        "rgb(220, 38, 38)",
                    ],
                    borderWidth: 1,
                },
            ],
        };
    };

    const getRatingChartData = (contests, platformType) => {
        if (!contests || contests.length === 0) return null;
        
        // platformType: 0 = Codeforces, 1 = LeetCode, 2 = CodeChef
        const ratingHistory = contests.map((c) => 
            platformType === 0 ? c.newRating : 
            platformType === 1 ? c.rating : c.rating
        );
        const labels = contests.map((_, index) => `#${index + 1}`);
        const chartColor = 
            platformType === 0 ? "#3b82f6" : 
            platformType === 1 ? "#f59e0b" : "#b8860b";

        return {
            labels,
            datasets: [
                {
                    label: "Rating",
                    data: ratingHistory,
                    borderColor: chartColor,
                    backgroundColor: `${chartColor}10`,
                    borderWidth: 2,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    tension: 0.15,
                    fill: true,
                },
            ],
        };
    };

    const getHeatmapData = () => {
        const days = [];
        const today = new Date();
        const todayUTC = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
        
        for (let i = 179; i >= 0; i--) {
            const d = new Date(todayUTC - i * 24 * 60 * 60 * 1000);
            const dateStr = d.toISOString().split("T")[0];
            const count = (data?.dailySolves && data.dailySolves[dateStr]) || 0;
            days.push({ date: dateStr, count });
        }
        return days;
    };

    const doughnutOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    color: theme === "daylight" ? "#57534e" : "#a8a29e",
                    font: { size: 10, family: "sans-serif" },
                },
            },
            tooltip: {
                backgroundColor: theme === "daylight" ? "#ffffff" : "#13110f",
                titleColor: theme === "daylight" ? "#1c1917" : "#f5f5f4",
                bodyColor: theme === "daylight" ? "#57534e" : "#a8a29e",
                borderColor: theme === "daylight" ? "#e6dfd4" : "#26211c",
                borderWidth: 1,
            },
        },
        cutout: "70%",
    };

    const lineOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: theme === "daylight" ? "#ffffff" : "#13110f",
                titleColor: theme === "daylight" ? "#1c1917" : "#f5f5f4",
                bodyColor: theme === "daylight" ? "#57534e" : "#a8a29e",
                borderColor: theme === "daylight" ? "#e6dfd4" : "#26211c",
                borderWidth: 1,
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: theme === "daylight" ? "#78716c" : "#78716c", font: { size: 9 } },
            },
            y: {
                grid: { color: theme === "daylight" ? "rgba(28, 25, 23, 0.08)" : "rgba(245, 245, 244, 0.06)" },
                ticks: { color: theme === "daylight" ? "#78716c" : "#78716c", font: { size: 9 } },
            },
        },
    };

    return (
        <div className="flex-1 bg-[var(--bg-primary)] px-6 py-10 sm:py-12 max-w-7xl mx-auto w-full space-y-12 royal-transition">
            {/* Header Greeting Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[var(--border-color)] pb-6 royal-transition">
                <div>
                    <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                        Dashboard
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-1.5">
                        Welcome back, <span className="text-[var(--text-primary)] font-semibold">{user.name}</span>. Real-time updates aggregated below.
                    </p>
                </div>
                <div className="flex items-center gap-3 self-start md:self-auto">
                    <button 
                        onClick={() => setSettingsModalOpen(true)} 
                        className="p-2 border border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[var(--accent-gold)] hover:bg-[var(--accent-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded shadow-sm royal-transition cursor-pointer flex items-center justify-center h-[34px] w-[34px]"
                        title="Notification Settings"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                    <div className="text-xs border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2 rounded text-[var(--text-secondary)] shadow-sm royal-transition flex items-center h-[34px]">
                        Profile Terminal: <span className="text-[var(--text-primary)] font-semibold ml-1.5">{user.email}</span>
                    </div>
                </div>
            </div>

            {/* Platform Columns Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8">
                
                {/* 1. CODEFORCES CARD */}
                {/* 1. CODEFORCES CARD */}
                <PlatformCard
                    id="cf"
                    name="Codeforces"
                    logoUrl="/codeforces.png"
                    handle={user.codeforcesHandle}
                    data={codeforces}
                    inputVal={cfInput}
                    setInputVal={setCfInput}
                    submitting={submittingCf}
                    setSubmitting={setSubmittingCf}
                    updateHandle={updateHandle}
                    fetchDashboard={fetchDashboard}
                >
                    {codeforces && (
                        <div className="flex-1 flex flex-col space-y-6">
                            {/* Profile Info Summary Row */}
                            <div className="grid grid-cols-3 gap-2.5 text-center">
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Rating</span>
                                    <span className="text-md font-bold text-blue-500 dark:text-blue-400 mt-1 block">
                                        {codeforces.profile?.rating ?? "N/A"}
                                    </span>
                                    {codeforces.profile?.rating && (
                                        <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded-full border mt-1.5 truncate ${getCfTierBadge(codeforces.profile.rating).color}`}>
                                            {getCfTierBadge(codeforces.profile.rating).title}
                                        </span>
                                    )}
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Max Rating</span>
                                    <span className="text-md font-bold text-[var(--text-primary)] mt-1 block">
                                        {codeforces.profile?.maxRating ?? "N/A"}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 capitalize font-medium truncate">
                                        {codeforces.profile?.maxRank ?? "N/A"}
                                    </span>
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Solved</span>
                                    <span className="text-md font-bold text-emerald-500 dark:text-emerald-400 mt-1 block">
                                        {codeforces.solved?.totalSolved ?? 0}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium">
                                        Problems
                                    </span>
                                </div>
                            </div>

                            {/* Charts Grid */}
                            <div className="grid grid-cols-1 gap-6">
                                {/* Doughnut */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col items-center justify-center royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4 self-start">Solve Distribution</h3>
                                    {getSolvedChartData(codeforces.solved) ? (
                                        <div className="w-full max-w-[130px] flex items-center justify-center">
                                            <Doughnut 
                                                data={getSolvedChartData(codeforces.solved)} 
                                                options={doughnutOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs py-8">No Solved Data</div>
                                    )}
                                </div>

                                {/* Line Chart */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col h-[180px] justify-between royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Rating Progression</h3>
                                    {getRatingChartData(codeforces.contests, 0) ? (
                                        <div className="flex-1 w-full min-h-[110px] relative">
                                            <Line 
                                                data={getRatingChartData(codeforces.contests, 0)} 
                                                options={lineOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs flex-1 flex items-center justify-center">No Contests Recorded</div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Contests Table */}
                            <div className="space-y-3 pt-2">
                                <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-color)] pb-2">
                                    Recent Contests
                                </h3>
                                {codeforces.contests && codeforces.contests.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs border-collapse">
                                            <thead>
                                                <tr className="text-[var(--text-secondary)] border-b border-[var(--border-color)]">
                                                    <th className="py-2 font-semibold">Contest</th>
                                                    <th className="py-2 font-semibold text-center">Rank</th>
                                                    <th className="py-2 font-semibold text-right">Rating</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--border-color)]">
                                                {codeforces.contests.slice(-3).reverse().map((c, i) => {
                                                    const delta = c.newRating - c.oldRating;
                                                    return (
                                                        <tr key={i} className="hover:bg-[var(--bg-primary)] transition-colors">
                                                            <td className="py-2 font-medium truncate max-w-[120px]" title={c.contestName}>
                                                                {c.contestName}
                                                            </td>
                                                            <td className="py-2 text-center text-[var(--text-secondary)]">
                                                                {c.rank}
                                                            </td>
                                                            <td className="py-2 text-right font-medium">
                                                                <span className="text-[var(--text-primary)] mr-1.5">{c.newRating}</span>
                                                                <span className={`inline-block text-[8px] font-bold px-1 py-0.5 rounded ${delta >= 0 ? "text-emerald-500 bg-emerald-500/5 border border-emerald-500/10" : "text-red-500 bg-red-500/5 border border-red-500/10"}`}>
                                                                    {delta >= 0 ? `+${delta}` : delta}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--text-secondary)] italic">No contest history recorded.</p>
                                )}
                            </div>
                        </div>
                    )}
                </PlatformCard>

                {/* 2. LEETCODE CARD */}
                <PlatformCard
                    id="lc"
                    name="LeetCode"
                    logoUrl="/leetcode.png"
                    handle={user.leetcodeUsername}
                    data={leetcode}
                    inputVal={lcInput}
                    setInputVal={setLcInput}
                    submitting={submittingLc}
                    setSubmitting={setSubmittingLc}
                    updateHandle={updateHandle}
                    fetchDashboard={fetchDashboard}
                >
                    {leetcode && (
                        <div className="flex-1 flex flex-col space-y-6">
                            {/* Profile Info Summary Row */}
                            <div className="grid grid-cols-3 gap-2.5 text-center">
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Rating</span>
                                    <span className="text-md font-bold text-amber-500 mt-1 block">
                                        {leetcode.profile?.rating ?? "N/A"}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium truncate">
                                        Contests: {leetcode.profile?.attendedContestsCount ?? 0}
                                    </span>
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Global Rank</span>
                                    <span className="text-md font-bold text-[var(--text-primary)] mt-1 block">
                                        {leetcode.profile?.globalRanking ? leetcode.profile.globalRanking.toLocaleString() : "N/A"}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium truncate">
                                        Rank
                                    </span>
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Solved</span>
                                    <span className="text-md font-bold text-emerald-500 dark:text-emerald-400 mt-1 block">
                                        {leetcode.solved?.totalSolved ?? 0}
                                    </span>
                                    {leetcode.solved?.totalSolved && (
                                        <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded-full border mt-1.5 truncate ${getLcTierBadge(leetcode.solved.totalSolved).color}`}>
                                            {getLcTierBadge(leetcode.solved.totalSolved).title}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Charts Grid */}
                            <div className="grid grid-cols-1 gap-6">
                                {/* Doughnut */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col items-center justify-center royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4 self-start">Solve Distribution</h3>
                                    {getSolvedChartData(leetcode.solved) ? (
                                        <div className="w-full max-w-[130px] flex items-center justify-center">
                                            <Doughnut 
                                                data={getSolvedChartData(leetcode.solved)} 
                                                options={doughnutOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs py-8">No Solved Data</div>
                                    )}
                                </div>

                                {/* Line Chart */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col h-[180px] justify-between royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Rating Progression</h3>
                                    {getRatingChartData(leetcode.contests, 1) ? (
                                        <div className="flex-1 w-full min-h-[110px] relative">
                                            <Line 
                                                data={getRatingChartData(leetcode.contests, 1)} 
                                                options={lineOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs flex-1 flex items-center justify-center">No Contests Recorded</div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Contests Table */}
                            <div className="space-y-3 pt-2">
                                <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-color)] pb-2">
                                    Recent Contests
                                </h3>
                                {leetcode.contests && leetcode.contests.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs border-collapse">
                                            <thead>
                                                <tr className="text-[var(--text-secondary)] border-b border-[var(--border-color)]">
                                                    <th className="py-2 font-semibold">Contest</th>
                                                    <th className="py-2 font-semibold text-center">Rank</th>
                                                    <th className="py-2 font-semibold text-right">Rating</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--border-color)]">
                                                {leetcode.contests.slice(-3).reverse().map((c, i) => (
                                                    <tr key={i} className="hover:bg-[var(--bg-primary)] transition-colors">
                                                        <td className="py-2 font-medium truncate max-w-[120px]" title={c.contestTitle}>
                                                            {c.contestTitle}
                                                        </td>
                                                        <td className="py-2 text-center text-[var(--text-secondary)]">
                                                            {c.ranking}
                                                        </td>
                                                        <td className="py-2 text-right font-medium text-[var(--text-primary)]">
                                                            {c.rating}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--text-secondary)] italic">No contest history recorded.</p>
                                )}
                            </div>
                        </div>
                    )}
                </PlatformCard>

                {/* 3. CODECHEF CARD */}
                <PlatformCard
                    id="cc"
                    name="CodeChef"
                    logoUrl="/codechef.png"
                    handle={user.codechefHandle}
                    data={codechef}
                    inputVal={ccInput}
                    setInputVal={setCcInput}
                    submitting={submittingCc}
                    setSubmitting={setSubmittingCc}
                    updateHandle={updateHandle}
                    fetchDashboard={fetchDashboard}
                >
                    {codechef && (
                        <div className="flex-1 flex flex-col space-y-6">
                            {/* Profile Info Summary Row */}
                            <div className="grid grid-cols-3 gap-2.5 text-center">
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Rating</span>
                                    <span className="text-md font-bold text-yellow-600 mt-1 block">
                                        {codechef.profile?.rating ?? "N/A"}
                                    </span>
                                    {codechef.profile?.rating && (
                                        <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded-full border mt-1.5 truncate ${getCcTierBadge(codechef.profile.rating).color}`}>
                                            {getCcTierBadge(codechef.profile.rating).title}
                                        </span>
                                    )}
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Highest Rating</span>
                                    <span className="text-md font-bold text-[var(--text-primary)] mt-1 block">
                                        {codechef.profile?.highestRating ?? "N/A"}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium truncate">
                                        Stars: {codechef.profile?.stars || "N/A"}
                                    </span>
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Solved</span>
                                    <span className="text-md font-bold text-emerald-500 mt-1 block">
                                        {codechef.solved?.totalSolved ?? 0}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium">
                                        Problems
                                    </span>
                                </div>
                            </div>

                            {/* Charts Grid */}
                            <div className="grid grid-cols-1 gap-6">
                                {/* Doughnut */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col items-center justify-center royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4 self-start">Solve Distribution</h3>
                                    {getSolvedChartData(codechef.solved) ? (
                                        <div className="w-full max-w-[130px] flex items-center justify-center">
                                            <Doughnut 
                                                data={getSolvedChartData(codechef.solved)} 
                                                options={doughnutOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs py-8">No Solved Data</div>
                                    )}
                                </div>

                                {/* Line Chart */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col h-[180px] justify-between royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">Rating Progression</h3>
                                    {getRatingChartData(codechef.contests, 2) ? (
                                        <div className="flex-1 w-full min-h-[110px] relative">
                                            <Line 
                                                data={getRatingChartData(codechef.contests, 2)} 
                                                options={lineOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs flex-1 flex items-center justify-center">No Contests Recorded</div>
                                    )}
                                </div>
                            </div>

                            {/* Recent Contests Table */}
                            <div className="space-y-3 pt-2">
                                <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[var(--border-color)] pb-2">
                                    Recent Contests
                                </h3>
                                {codechef.contests && codechef.contests.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs border-collapse">
                                            <thead>
                                                <tr className="text-[var(--text-secondary)] border-b border-[var(--border-color)]">
                                                    <th className="py-2 font-semibold">Contest</th>
                                                    <th className="py-2 font-semibold text-center">Rank</th>
                                                    <th className="py-2 font-semibold text-right">Rating</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[var(--border-color)]">
                                                {codechef.contests.slice(-3).reverse().map((c, i) => (
                                                    <tr key={i} className="hover:bg-[var(--bg-primary)] transition-colors">
                                                        <td className="py-2 font-medium truncate max-w-[120px]" title={c.contestTitle}>
                                                            {c.contestTitle}
                                                        </td>
                                                        <td className="py-2 text-center text-[var(--text-secondary)]">
                                                            {c.rank}
                                                        </td>
                                                        <td className="py-2 text-right font-medium text-[var(--text-primary)]">
                                                            {c.rating}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p className="text-xs text-[var(--text-secondary)] italic">No contest history recorded.</p>
                                )}
                            </div>
                        </div>
                    )}
                </PlatformCard>

                {/* 4. GEEKSFORGEEKS CARD */}
                <PlatformCard
                    id="gfg"
                    name="GeeksforGeeks"
                    logoUrl="/gfg.png"
                    handle={user.gfgHandle}
                    data={gfg}
                    inputVal={gfgInput}
                    setInputVal={setGfgInput}
                    submitting={submittingGfg}
                    setSubmitting={setSubmittingGfg}
                    updateHandle={updateHandle}
                    fetchDashboard={fetchDashboard}
                >
                    {gfg && (
                        <div className="flex-1 flex flex-col space-y-6">
                            {/* Profile Info Summary Row */}
                            <div className="grid grid-cols-3 gap-2.5 text-center">
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Score</span>
                                    <span className="text-md font-bold text-emerald-600 mt-1 block">
                                        {gfg.profile?.score ?? 0}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium truncate">
                                        Streak: {gfg.profile?.streak ?? 0}
                                    </span>
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Rank</span>
                                    <span className="text-md font-bold text-[var(--text-primary)] mt-1 block">
                                        {gfg.profile?.instituteRank || "N/A"}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium truncate" title={gfg.profile?.instituteName || ""}>
                                        {gfg.profile?.instituteName || "Institute"}
                                    </span>
                                </div>
                                <div className="bg-[var(--bg-primary)] p-3 rounded border border-[var(--border-color)] royal-transition flex flex-col justify-between min-h-[90px]">
                                    <span className="text-[var(--text-secondary)] text-[9px] uppercase tracking-wider block">Solved</span>
                                    <span className="text-md font-bold text-emerald-500 mt-1 block">
                                        {gfg.solved?.totalSolved ?? 0}
                                    </span>
                                    <span className="text-[8px] text-[var(--text-secondary)] block mt-2 font-medium">
                                        Problems
                                    </span>
                                </div>
                            </div>

                            {/* Charts Grid */}
                            <div className="grid grid-cols-1 gap-6">
                                {/* Doughnut */}
                                <div className="bg-[var(--bg-primary)] p-4 rounded border border-[var(--border-color)] flex flex-col items-center justify-center royal-transition">
                                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-4 self-start">Solve Distribution</h3>
                                    {getSolvedChartData(gfg.solved) ? (
                                        <div className="w-full max-w-[130px] flex items-center justify-center">
                                            <Doughnut 
                                                data={getSolvedChartData(gfg.solved)} 
                                                options={doughnutOptions} 
                                            />
                                        </div>
                                    ) : (
                                        <div className="text-[var(--text-secondary)] text-xs py-8">No Solved Data</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </PlatformCard>

            </div>

            {/* Link More Platforms Section */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 shadow-[var(--shadow-royal)] space-y-6 royal-transition">
                <div>
                    <h2 className="text-lg font-serif font-bold text-[var(--text-primary)]">Link More Platforms</h2>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">Connect your coding profiles on other platforms to aggregate all your statistics.</p>
                </div>

                {unlinkedPlatforms.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {unlinkedPlatforms.map((platform) => (
                            <div 
                                key={platform.id}
                                className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg p-4 flex items-center justify-between hover:border-[var(--accent-gold)] hover:shadow-md transition-all duration-300 royal-transition"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded flex items-center justify-center overflow-hidden shrink-0 ${platform.colorClass}`}>
                                        <img src={platform.logo} alt={platform.name} className="w-full h-full object-contain" />
                                    </div>
                                    <span className="text-sm font-semibold text-[var(--text-primary)]">{platform.name}</span>
                                </div>
                                <button
                                    onClick={() => scrollToPlatform(platform.cardId)}
                                    className="px-4 py-1.5 rounded bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] text-xs font-bold transition-all duration-200 cursor-pointer shadow-sm active:scale-95"
                                >
                                    Link
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center gap-2 p-6 bg-[var(--bg-primary)] border border-dashed border-[var(--border-color)] rounded-lg text-center royal-transition">
                        <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span className="text-sm font-medium text-[var(--text-secondary)]">All supported platforms are linked.</span>
                    </div>
                )}
            </div>

            {/* Heatmap Section */}
            <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 shadow-[var(--shadow-royal)] space-y-6 royal-transition">
                <div>
                    <h2 className="text-lg font-serif font-bold text-[var(--text-primary)]">Daily Activity Heatmap</h2>
                    <p className="text-[var(--text-secondary)] text-xs mt-1">Combined daily solved problems across Codeforces, LeetCode, CodeChef, and GeeksforGeeks for the last 180 days.</p>
                </div>
                
                <div className="flex flex-col space-y-4">
                    {/* The Grid */}
                    <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                        {getHeatmapData().map((day, idx) => {
                            let colorClass = "bg-zinc-100 dark:bg-zinc-900 border-zinc-200/50 dark:border-zinc-800/40"; // 0 solves
                            if (day.count > 0 && day.count <= 2) {
                                colorClass = "bg-emerald-100 dark:bg-emerald-950/30 border-emerald-200/20 dark:border-emerald-900/10 text-emerald-800 dark:text-emerald-400";
                            } else if (day.count > 2 && day.count <= 5) {
                                colorClass = "bg-emerald-300 dark:bg-emerald-850/60 border-emerald-400/20 dark:border-emerald-800/10 text-emerald-900 dark:text-emerald-350";
                            } else if (day.count > 5 && day.count <= 9) {
                                colorClass = "bg-emerald-450 dark:bg-emerald-700/80 border-emerald-500/20 dark:border-emerald-600/10 text-emerald-950 dark:text-emerald-100";
                            } else if (day.count > 9) {
                                colorClass = "bg-emerald-500 dark:bg-emerald-500 text-white font-bold";
                            }
                            
                            return (
                                <div
                                    key={idx}
                                    title={`${day.date}: ${day.count} solved`}
                                    className={`w-3.5 h-3.5 rounded-sm border cursor-help hover:scale-125 transition-transform duration-100 ${colorClass}`}
                                />
                            );
                        })}
                    </div>
                    
                    {/* Legend */}
                    <div className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)] self-end">
                        <span>Less</span>
                        <div className="w-3 h-3 rounded-sm bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800/40" />
                        <div className="w-3 h-3 rounded-sm bg-emerald-100 dark:bg-emerald-950/30 border border-emerald-200/20" />
                        <div className="w-3 h-3 rounded-sm bg-emerald-300 dark:bg-emerald-850/60 border border-emerald-400/20" />
                        <div className="w-3 h-3 rounded-sm bg-emerald-450 dark:bg-emerald-700/80 border border-emerald-500/20" />
                        <div className="w-3 h-3 rounded-sm bg-emerald-500 dark:bg-emerald-500" />
                        <span>More</span>
                    </div>
                </div>
            </div>

            {/* Settings Modal */}
            {settingsModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 royal-transition">
                    <div className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 shadow-2xl max-w-md w-full relative space-y-6 royal-transition">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                            <h3 className="text-lg font-serif font-bold text-[var(--text-primary)]">Email Notifications</h3>
                            <button 
                                onClick={() => setSettingsModalOpen(false)} 
                                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer text-lg font-bold"
                            >
                                &times;
                            </button>
                        </div>

                        {/* Inline Alert Message */}
                        {settingsMessage && (
                            <div className={`p-3 rounded border text-xs flex items-center gap-2 ${
                                settingsMessage.type === "success" 
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500" 
                                    : "bg-red-500/10 border-red-500/30 text-red-500"
                            }`}>
                                {settingsMessage.type === "success" ? (
                                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                ) : (
                                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                    </svg>
                                )}
                                <span>{settingsMessage.text}</span>
                            </div>
                        )}

                        {/* Settings Form */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">Global Notifications</h4>
                                    <p className="text-[11px] text-[var(--text-secondary)]">Master switch for all automated emails</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input 
                                        type="checkbox" 
                                        checked={emailNotifications} 
                                        onChange={(e) => setEmailNotifications(e.target.checked)} 
                                        className="sr-only peer" 
                                    />
                                    <div className="w-9 h-5 bg-zinc-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--accent-gold)]"></div>
                                </label>
                            </div>

                            {emailNotifications && (
                                <div className="pl-4 border-l-2 border-[var(--border-color)] space-y-4 royal-transition">
                                    {/* Contest Reminders */}
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h5 className="text-xs font-semibold text-[var(--text-primary)]">Upcoming Contest Reminders</h5>
                                            <p className="text-[10px] text-[var(--text-secondary)]">Get notified before contests begin</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={contestReminders} 
                                                onChange={(e) => setContestReminders(e.target.checked)} 
                                                className="sr-only peer" 
                                            />
                                            <div className="w-9 h-5 bg-zinc-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--accent-gold)]"></div>
                                        </label>
                                    </div>

                                    {/* Timing selector */}
                                    {contestReminders && (
                                        <div className="flex items-center justify-between pl-4">
                                            <span className="text-[11px] text-[var(--text-secondary)]">Reminder Timing</span>
                                            <select 
                                                value={reminderDays}
                                                onChange={(e) => setReminderDays(parseInt(e.target.value))}
                                                className="px-2 py-1 text-xs rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-gold)] transition-colors cursor-pointer"
                                            >
                                                <option value={1}>1 day before</option>
                                                <option value={2}>2 days before</option>
                                                <option value={3}>3 days before</option>
                                            </select>
                                        </div>
                                    )}

                                    {/* Performance reports */}
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h5 className="text-xs font-semibold text-[var(--text-primary)]">Contest Performance Reports</h5>
                                            <p className="text-[10px] text-[var(--text-secondary)]">Get rating and standing updates post-contest</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input 
                                                type="checkbox" 
                                                checked={contestResults} 
                                                onChange={(e) => setContestResults(e.target.checked)} 
                                                className="sr-only peer" 
                                            />
                                            <div className="w-9 h-5 bg-zinc-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--accent-gold)]"></div>
                                        </label>
                                    </div>

                                    {/* Test delivery section */}
                                    <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between">
                                        <span className="text-[10px] text-[var(--text-secondary)]">SMTP Integration Test</span>
                                        <button
                                            onClick={triggerTestEmail}
                                            disabled={sendingTest || savingSettings}
                                            className="px-2.5 py-1 text-[10px] bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[var(--accent-gold)] rounded font-serif font-bold uppercase transition-colors cursor-pointer disabled:opacity-50"
                                        >
                                            {sendingTest ? "Sending..." : "Send Test Email"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-color)]">
                            <button
                                onClick={() => setSettingsModalOpen(false)}
                                className="px-4 py-2 text-xs border border-[var(--border-color)] hover:bg-[var(--bg-primary)] rounded font-semibold transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={saveSettings}
                                disabled={savingSettings || sendingTest}
                                className="px-4 py-2 text-xs bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] rounded font-serif font-bold uppercase transition-colors cursor-pointer disabled:opacity-50"
                            >
                                {savingSettings ? "Saving..." : "Save Preferences"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;

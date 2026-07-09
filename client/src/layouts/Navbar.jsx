import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const { theme, toggleTheme } = useContext(ThemeContext);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    return (
        <nav className="sticky top-0 z-50 bg-[var(--bg-card)]/80 backdrop-blur-md border-b border-[var(--border-color)] px-6 py-4 flex items-center justify-between royal-transition shadow-sm">
            <div 
                className="flex items-center gap-2.5 cursor-pointer"
                onClick={() => navigate(token ? "/dashboard" : "/")}
            >
                <div className="w-8 h-8 rounded bg-[var(--accent-gold)] flex items-center justify-center font-serif text-sm font-bold text-[var(--bg-card)] shadow-md">
                    C
                </div>
                <span className="font-serif-royal font-bold text-xl tracking-tight text-[var(--text-primary)]">
                    CP Tracker
                </span>
            </div>

            <div className="flex items-center gap-5">
                {/* Theme Toggler Switch */}
                <button
                    onClick={toggleTheme}
                    className="p-2 rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent-gold)] hover:bg-[var(--accent-bg)] transition-all duration-200 cursor-pointer flex items-center justify-center"
                    aria-label="Toggle Theme"
                >
                    {theme === "daylight" ? (
                        /* Moon SVG */
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                        </svg>
                    ) : (
                        /* Sun SVG */
                        <svg className="w-4 h-4 animate-spin-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10 5 5 0 000-10z" />
                        </svg>
                    )}
                </button>

                {token && (
                    <div className="flex items-center gap-5">
                        <button
                            onClick={() => navigate("/dashboard")}
                            className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-200 cursor-pointer"
                        >
                            Dashboard
                        </button>
                        <button
                            onClick={handleLogout}
                            className="px-4 py-2 rounded border border-red-500/30 bg-red-500/5 text-red-500 hover:bg-red-500 hover:text-white text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;

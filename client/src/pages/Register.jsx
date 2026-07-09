import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await api.post("/auth/register", formData);
            alert(response.data.message || "Registration Successful!");
            navigate("/");
        } catch (error) {
            alert(
                error.response?.data?.message || "Registration Failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex items-center justify-center px-4 py-12 royal-transition">
            <div className="w-full max-w-md bg-[var(--bg-card)] border border-[var(--border-color)] p-8 rounded-xl shadow-[var(--shadow-royal)] royal-transition">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                        Create Account
                    </h1>
                    <p className="text-[var(--text-secondary)] text-sm mt-2">
                        Initialize your credential metrics to start tracking
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            Full Name
                        </label>
                        <input
                            type="text"
                            name="name"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-400 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            Email Address
                        </label>
                        <input
                            type="email"
                            name="email"
                            placeholder="name@domain.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-400 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                        />
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-3 rounded bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-400 focus:outline-none focus:border-[var(--accent-gold)] transition-colors duration-200 royal-transition text-sm"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3 px-4 rounded bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] font-serif font-bold tracking-wider uppercase text-xs transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                    >
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>

                <div className="text-center mt-6 border-t border-[var(--border-color)] pt-4">
                    <p className="text-[var(--text-secondary)] text-xs">
                        Already registered?{" "}
                        <Link
                            to="/"
                            className="text-[var(--accent-gold)] hover:text-[var(--accent-gold-hover)] font-semibold transition-colors duration-200"
                        >
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;
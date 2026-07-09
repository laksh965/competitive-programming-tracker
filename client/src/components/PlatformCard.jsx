import React from "react";

function PlatformCard({
    id,
    name,
    logoUrl,
    handle,
    data,
    inputVal,
    setInputVal,
    submitting,
    setSubmitting,
    updateHandle,
    fetchDashboard,
    children,
}) {
    return (
        <div id={`${id}-card`} className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl p-6 shadow-[var(--shadow-royal)] flex flex-col space-y-6 royal-transition">
            {/* Card Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 royal-transition">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded flex items-center justify-center overflow-hidden shrink-0 bg-white p-0.5 border border-zinc-200/50">
                        <img src={logoUrl} alt={name} className="w-full h-full object-contain" />
                    </div>
                    <div>
                        <h2 className="text-md font-bold text-[var(--text-primary)] tracking-tight">{name}</h2>
                        {data && (
                            <p className="text-[11px] text-[var(--text-secondary)]">
                                {id === "lc" ? "Username" : "Handle"}: {data.profile?.handle || data.profile?.username}
                            </p>
                        )}
                    </div>
                </div>

                {data && (
                    <form 
                        onSubmit={(e) => updateHandle(e, id, inputVal, setSubmitting, setInputVal)}
                        className="flex items-center gap-2"
                    >
                        <input
                            type="text"
                            placeholder="Switch"
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            className="px-2 py-1 rounded bg-[var(--bg-primary)] text-xs border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-400 focus:outline-none focus:border-[var(--accent-gold)] transition-colors royal-transition w-24"
                        />
                        <button
                            type="submit"
                            disabled={submitting || !inputVal.trim()}
                            className="px-2.5 py-1 rounded bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] text-[10px] font-serif font-bold uppercase transition-colors cursor-pointer"
                        >
                            {submitting ? "..." : "Set"}
                        </button>
                    </form>
                )}
            </div>

            {/* Card Content or Fallbacks */}
            {handle && !data ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 bg-[var(--bg-primary)] border border-amber-500/20 rounded-xl text-center royal-transition">
                    <span className="text-xl mb-2">⚠️</span>
                    <h3 className="text-[var(--text-primary)] font-serif font-bold mb-1">Unable to Load {name}</h3>
                    <p className="text-[var(--text-secondary)] text-xs max-w-xs mb-4">Please check your network connection or try again later.</p>
                    <button
                        onClick={fetchDashboard}
                        className="px-3 py-1.5 rounded border border-[var(--border-color)] hover:border-[var(--accent-gold)] text-[var(--text-primary)] text-[10px] font-serif font-bold uppercase transition-colors cursor-pointer"
                    >
                        Retry Connection
                    </button>
                </div>
            ) : data ? (
                children
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 bg-[var(--bg-primary)] border border-dashed border-[var(--border-color)] rounded-xl text-center royal-transition">
                    <h3 className="text-[var(--text-primary)] font-serif font-bold mb-1">{name} not linked</h3>
                    <p className="text-[var(--text-secondary)] text-xs max-w-xs mb-4">Link your {name} {id === "lc" ? "username" : "handle"} to view stats.</p>
                    <form 
                        onSubmit={(e) => updateHandle(e, id, inputVal, setSubmitting, setInputVal)}
                        className="flex w-full gap-2"
                    >
                        <input
                            type="text"
                            placeholder={id === "lc" ? "Enter Username" : "Enter Handle"}
                            value={inputVal}
                            onChange={(e) => setInputVal(e.target.value)}
                            className="flex-1 px-2.5 py-1.5 rounded bg-[var(--bg-card)] text-xs border border-[var(--border-color)] text-[var(--text-primary)] placeholder-zinc-400 focus:outline-none"
                        />
                        <button
                            type="submit"
                            disabled={submitting || !inputVal.trim()}
                            className="px-3 py-1.5 rounded bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] text-[var(--bg-card)] text-[10px] font-serif font-bold uppercase transition-colors cursor-pointer"
                        >
                            {submitting ? "..." : "Link"}
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
}

export default PlatformCard;

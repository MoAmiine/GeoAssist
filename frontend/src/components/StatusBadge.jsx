const STYLES = {
    a_prendre_en_charge: {
        label: "À prendre en charge",
        pill: "bg-amber-950/70 text-amber-400 border-amber-800/50",
        dot: "bg-amber-400"
    },
    affectee: {
        label: "Affectée",
        pill: "bg-indigo-950/70 text-indigo-400 border-indigo-800/50",
        dot: "bg-indigo-400"
    },
    en_cours: {
        label: "En cours",
        pill: "bg-purple-950/70 text-purple-300 border-purple-700/50",
        dot: "bg-purple-400"
    },
    terminee: {
        label: "Terminée",
        pill: "bg-emerald-950/70 text-emerald-400 border-emerald-800/50",
        dot: "bg-emerald-400"
    }
}

export default function StatusBadge({ statut }) {
    const style = STYLES[statut] || STYLES.a_prendre_en_charge
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${style.pill}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            {style.label}
        </span>
    )
}
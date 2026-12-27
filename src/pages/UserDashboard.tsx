import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../hooks/useAuth";
import { supabase } from "../utils/supabase";
import { useState } from "react";
import { Link } from "react-router";

interface Ticket {
    id: number;
    title: string;
    description: string | null;
    status: 'pending' | 'resolved';
    created_at: string;
}

export default function UserDashboard() {
    const { user, isAdmin } = useAuth();
    const queryClient = useQueryClient();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const { data: tickets = [], isLoading } = useQuery({
        queryKey: ['my-tickets', user?.id],
        enabled: !!user?.id,
        queryFn: async () => {
            const { data, error } = await supabase
                .from('tickets')
                .select('*')
                .eq('user_id', user!.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Ticket[];
        },
    });

    const createTicketMutation = useMutation({
        mutationFn: async () => {
            const { error } = await supabase.from('tickets').insert([
                {
                    user_id: user!.id,
                    title: title.trim(),
                    description: description.trim() || null,
                    status: 'pending',
                },
            ]);
            if (error) throw error;
        },
        onSuccess: () => {
            setTitle('');
            setDescription('');
            queryClient.invalidateQueries({ queryKey: ['my-tickets', user?.id] })
        },
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!title.trim()) return;
        createTicketMutation.mutate();
    }

    return (
        <div className="min-h-screen bg-black text-white px-4 py-10">
            <div className="max-w-2xl mx-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">My tickets</h1>
                        <p className="text-sm text-zinc-400 mt-1">{user?.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {isAdmin && (
                            <Link
                                to="/admin"
                                className="text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-full transition"
                            >
                                Admin Panel
                            </Link>
                        )}
                        <button
                            onClick={() => supabase.auth.signOut()}
                            className="text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-1 rounded-full transition active:scale-95">
                            Sign Out
                        </button>
                    </div>
                </div>

                <form
                    className="bg-zinc-900 border border-zinc-800  rounded-xl p-5 mb-8 space-y-3"
                    onSubmit={handleSubmit}
                >
                    <h2 className="text-sm font-semibold text-zinc-200">New Ticket</h2>

                    <input type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Ticket title (e.g., Cannot access account)"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-lime-500 focus:ring-1 focus:ring-emerald-500 transition"
                    />
                    <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Description (optional)"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-lime-500 focus:ring-1 focus:ring-emerald-500 transition resize-none"
                    />

                    <button
                        type="submit"
                        disabled={createTicketMutation.isPending}
                        className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 text-white text-sm font-medium px-5 py-2.5 rounded-xl active:scale-95 transition cursor-pointer"

                    >
                        {createTicketMutation.isPending ? 'submitting' : 'Submit Ticket'}
                    </button>
                </form>

                {isLoading ? (
                    <p className="text-center text-sm text-zinc-400 py-10">Loading tickets...</p>
                ) : tickets.length === 0 ? (
                    <p className="text-center text-sm text-zinc-500 py-10">
                        No tickets yet. Submit your first request above!
                    </p>
                ) : (
                    <div className="space-y-3">
                        {tickets.map((ticket) => (
                            <div
                                key={ticket.id}
                                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-start justify-between gap-4"
                            >
                                <div className="min-w-0">
                                    <h3 className="font-medium text-white">{ticket.title}</h3>
                                    {ticket.description && (
                                        <p className="text-sm text-zinc-400 mt-1">{ticket.description}</p>
                                    )}
                                </div>
                                <span
                                    className={`text-xs font-medium px-2.5 py-1 rounded-full shrink-0 border ${ticket.status === 'resolved'
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                        }`}
                                >
                                    {ticket.status === 'resolved' ? 'Resolved' : 'Pending'}
                                </span>
                            </div>
                        ))}
                    </div>
                )
                }
            </div>
        </div>
    )
}
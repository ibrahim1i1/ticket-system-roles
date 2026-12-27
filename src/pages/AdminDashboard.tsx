import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../utils/supabase";
import { Link } from "react-router";

interface Ticket {
    id: number;
    user_id: string;
    title: string;
    description: string | null;
    status: 'pending' | 'resolved';
    created_at: string;
}
export default function AdminDashboard() {
    const queryClient = useQueryClient();

    const { data: tickets = [], isLoading } = useQuery({
        queryKey: ['all-tickets'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('tickets')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Ticket[];
        },
    });

    const toggleStatusMutation = useMutation({
        mutationFn: async ({ id, status }: { id: number; status: 'pending' | 'resolved' }) => {
            const newStatus = status === 'pending' ? 'resolved' : 'pending';
            const { error } = await supabase
                .from('tickets')
                .update({ status: newStatus })
                .eq('id', id);

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['all-tickets'] });
        },
    });

    const deleteTicketMutation = useMutation({
        mutationFn: async (id: number) => {
            const { error } = await supabase
                .from('tickets')
                .delete()
                .eq('id', id)

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['all-tickets'] })
        },
    })
    return (
        <div className="min-h-screen bg-black text-white px-4 py-10">
            <div className="max-w-3xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-emerald-400">Admin Panel</h1>
                        <p className="text-sm text-zinc-400 mt-1">Manage all user tickets</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            to="/"
                            className="text-xs font-medium text-zinc-300 border border-zinc-700 hover:border-zinc-500 px-3 py-1.5 rounded-full transition"
                        >
                            My Tickets
                        </Link>
                        <button
                            onClick={() => supabase.auth.signOut()}
                            className="text-xs font-medium text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-500 px-3 py-1.5 rounded-full transition cursor-pointer"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>

                {isLoading ? (
                    <p className="text-center text-sm text-zinc-400 py-10">Loading all tickets...</p>

                ) : tickets.length === 0 ? (
                    <p className="text-center text-sm text-zinc-500 py-10">No tickets found.</p>

                ) : (
                    <div className="space-y-3">
                        {tickets.map((ticket) => (
                            <div key={ticket.id}
                                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center justify-between gap-4"
                            >
                                <div className="min-w-0">
                                    <h3 className="font-medium text-white">{ticket.title}</h3>

                                    {ticket.description && (
                                        <p className="text-sm text-zinc-400 mt-1">{ticket.description}</p>
                                    )}

                                    <p className="text-xs text-zinc-400 mt-2">
                                        Status:{' '}
                                        <span
                                            className={
                                                ticket.status === 'resolved' ? 'text-emerald-400' : 'text-amber-400'
                                            }
                                        >
                                            {ticket.status === 'resolved' ? 'resolved' : 'pending'}
                                        </span>
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <button
                                        onClick={() =>
                                            toggleStatusMutation.mutate({ id: ticket.id, status: ticket.status })
                                        }
                                        disabled={toggleStatusMutation.isPending}
                                        className={`text-xs font-medium px-3 py-2 rounded-lg transition cursor-pointer shrink-0 border active:scale-95 ${ticket.status === 'resolved'
                                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                            }`}
                                    >
                                        {ticket.status === 'resolved' ? 'Mark pending' : 'Mark resolved'}
                                    </button>

                                    <button
                                    onClick={() => deleteTicketMutation.mutate(ticket.id)}
                                    
                                    disabled={deleteTicketMutation.isPending}
                                        className="text-xs font-medium px-3 py-2 rounded-lg transition cursor-pointer border active:scale-95 bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )
                }
            </div>
        </div>
    );
}
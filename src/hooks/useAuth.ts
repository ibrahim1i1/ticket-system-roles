import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";
import { useQuery } from "@tanstack/react-query";

export function useAuth() {
    const [session, setSession] = useState<Session | null>(null);
    const [authLoading, setAuthLoading] = useState<boolean>(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setAuthLoading(false);
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        });

        return () => subscription.unsubscribe();
    }, []);

    const { data: role, isLoading: roleLoading } = useQuery({
        queryKey: ['profile-role', session?.user?.id],
        enabled: !!session?.user?.id,
        queryFn: async () => {
            const { data, error } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', session!.user.id)
                .single();

            if (error) throw error;
            return data.role as 'user' | 'admin';
        },
    });

    return {
        session,
        user: session?.user ?? null,
        role: role ?? null,
        isAdmin: role === 'admin',
        loading: authLoading || (!!session && roleLoading),
    };
}
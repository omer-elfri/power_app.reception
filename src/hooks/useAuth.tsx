'use client';

import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useVisual } from "./useVisual";
import { Table, useTable } from "./useTable";
import { supabase } from "../tools/supabase";
import Employer from "../types/employer";


type AuthContextType = {
    employer_table: Table<Employer.Type>,
    receptionnists: Employer.Type[],
    cleaners: Employer.Type[],

    logged: Employer.Type & { email: string } | null,
    connect: (email: string, password: string) => Promise<void>,
    disconnect: () => Promise<void>,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate();
    const { checkAlert } = useVisual();
    const { pathname } = useLocation();
    const [loggedEmail, setLoggedEmail] = React.useState<string | null>(null);

    const employer_table = useTable<Employer.Type>('employer_table');

    const receptionnists = React.useMemo(() => employer_table.list
        .filter(employer => employer.rules.includes('receptionnist')),
        [employer_table.list]);

    const cleaners = React.useMemo(() => employer_table.list
        .filter(employer => employer.rules.includes('cleaner')),
        [employer_table.list]);




    React.useEffect(() => { // is loggedEmail or not
        const { data: { subscription } } = supabase.auth
            .onAuthStateChange( async (_, session) => {
                const email = session?.user.email;
                setLoggedEmail(email ?? null);
            });
        return subscription.unsubscribe;
    }, [supabase.auth]);

    React.useEffect(() => { // redirect if is not connected
        if (!loggedEmail && pathname !== '/') navigate("/");
        if (loggedEmail && pathname === '/') navigate("/preview");
    }, [loggedEmail, pathname, navigate]);





    // React.useEffect(() => { // on mouse stay loggedEmail, else disconnected
    //     if (!loggedEmail) return;
    //     let logoutTimer: ReturnType<typeof setTimeout>;

    //     const resetTimer = () => {
    //         clearTimeout(logoutTimer);
    //         logoutTimer = setTimeout(disconnect, 2*60*1000);
    //     };
    //     resetTimer();
    //     window.addEventListener('mousemove', resetTimer);
    //     return () => {
    //         clearTimeout(logoutTimer);
    //         window.removeEventListener('mousemove', resetTimer);
    //     }
    // }, [loggedEmail]);











    const logged = React.useMemo(() => {
        if (!loggedEmail) return null;
        const res = receptionnists.find(employer =>
            employer.email === loggedEmail) ?? null;
        return res ? { ...res, email: loggedEmail } : null;
    }, [receptionnists, loggedEmail]);


    const connect = React.useCallback(async (
        email: string,
        password: string,
    ) => {
        await checkAlert(async () => {
            await new Promise(resolve => setTimeout(resolve, 1000));
            const { data, error } = await supabase.auth
                .signInWithPassword({ email, password, });
            if (error || !data.session) {
                setLoggedEmail(null);
                if (error?.code === 'invalid_credentials')
                    throw ['error', "Identifiants incorrects"];
                throw ['error', "Une erreur est survenue !"];
            }
            throw ['sucess', "Connecté avec succès !"];
        });
    }, [checkAlert]);


    const disconnect = React.useCallback(async () => {
        supabase.auth.signOut();
        setLoggedEmail(null);
    }, []);

    

    return (
        <authContext.Provider value={{
            employer_table,
            receptionnists,
            cleaners,
            
            logged,
            connect,
            disconnect,
        }}> { children }
        </authContext.Provider>
    );
}

const authContext = React.createContext<AuthContextType | null>(null);

export function useAuth() {
    const context = React.useContext(authContext);

    if (!context) {
        throw new Error("useAuthContext doit être utilisé dans AuthProvider");
    }
    return context;
}


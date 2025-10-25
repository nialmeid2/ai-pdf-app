import { createContext, type ReactNode, useContext, useRef, useState } from "react";
import { ThemeContext } from "../ThemeContext/ThemeProvider";



interface Props {    
    showMsg: (msg: string) => void;
}

export const ToastContext = createContext({} as Props);

export default function ToastProvider({children, bg = 'bg-slate-900', color = 'text-white'} : {children: ReactNode, bg?: string, color?: string}) {

    const toastRef = useRef<HTMLDivElement>(null);
    const { theme } = useContext(ThemeContext)
    const [msg, setMsg] = useState('');

    function showMsg(msg: string, timeInSeconds: 2000 | 5000 = 2000) {
        if (!toastRef.current) return;

        clearTimeout(+toastRef.current.dataset.timeout);        
        setMsg(msg);
        toastRef.current.dataset.timeout = setTimeout(() => {
            setMsg('');
            delete toastRef.current!.dataset.timeout;
        }, timeInSeconds) + '';
    }

    return <ToastContext.Provider value={{showMsg}}>
        <div ref={toastRef} className={`fixed translate-x-[-50%] left-[50%] bottom-[4em] max-w-[60vw] p-[1em] ${theme == 'dark' ? 'dark' : 'light'} ${bg} ${color} ${msg ?
            'opacity-[1]' : 'opacity-[0]'} pointer-events-none z-[1004] rounded-[2em]`}>   
            {msg}         
        </div>
        {children}
    </ToastContext.Provider>
}
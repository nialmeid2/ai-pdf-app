import { type ReactNode } from "react";

interface Props {
    children?: ReactNode;
    maxWidthClass?: string;
    className?: string
}

export default function Container({children, maxWidthClass = 'max-w-[75em]', className = ''} : Props) {

    return <div className={`p-[1em] w-[100%] mx-auto ${maxWidthClass} ${className}`}>
        {children}
    </div>

}

import { type Book, getBookById } from "@/src/model/BookStorage";
import { useEffect, useState } from "react"
import WebPDFViewer from './PDFViewer';
import { useNavigate, useSearchParams } from "react-router-dom";




export default function BookRender() {

    const [params] = useSearchParams();
    const router = useNavigate();
    const [book, setBook] = useState<Book>({} as Book);





    useEffect(() => {
        const paramId = params.get('id');

        if (!paramId || isNaN(Number(paramId))) {
            router('/', { replace: true });
            return;
        }

        getBookById(+paramId).then(theBook => {
            if (!theBook?.content) {
                router('/', { replace: true });
                return;
            }

            setBook(theBook)

        }).catch(err => {
            console.log(err)
            router('/', { replace: true })
        })
    }, []);

    return <WebPDFViewer book={book} />
    
}
"use client";

import Container from "@/src/_design/components/Container";
import { ThemeContext } from "@/src/_design/context/ThemeContext/ThemeProvider";
import { type Book, createBook, deleteBookById, getBookById, getBooks, updateBook } from "@/src/model/BookStorage";
import 'bootstrap-icons/font/bootstrap-icons.css'
import { franc } from "franc";
import { useContext, useEffect, useRef, useState } from "react";
import pdfToText from "react-pdftotext";
import { useNavigate } from "react-router-dom";


export default function Entry() {

    // const { data, isPending } = useQuery({
    //     queryKey: ["previousPDFs"],
    //     queryFn: async () => {

    //     }
    // });

    const { theme, toggleTheme } = useContext(ThemeContext);
    const [showPreview, setShowPreview] = useState(false);
    const [chosenFile, setChosenFile] = useState<File>();
    const [errorMsg, setErrorMsg] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [prevBooks, setPrevBooks] = useState<Book[]>([]);
    const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
    const [areBooksShown, setAreBooksShown] = useState(true);
    const bookFilterRef = useRef<HTMLInputElement>(null);
    const router = useNavigate();
    const fileRef = useRef<HTMLInputElement>(null);

    function getPreview(e: React.DragEvent<HTMLButtonElement>) {
        e.preventDefault();
        e.stopPropagation();

        setShowPreview(true);

        // if (!e.dataTransfer.items.length) {
        //     setPreviewWarning('No files to drop');
        //     return;
        // }

        // if (!e.dataTransfer.files[0].name.endsWith('.pdf')) {
        //     setPreviewWarning('File is not a pdf');
        //     return;
        // }

    }

    function stopDrop(e: React.DragEvent<HTMLButtonElement>) {
        e.preventDefault();
        e.stopPropagation();
        setShowPreview(false);
        setErrorMsg('');
    }

    function getDraggedFile(e: React.DragEvent<HTMLButtonElement>) {
        e.preventDefault();
        e.stopPropagation();
        setShowPreview(false);
        setErrorMsg('');

        if (!e.dataTransfer.files.length) {
            setErrorMsg('Please, Select a file to drop or click the button to select one')
            return;
        }


        if (!e.dataTransfer.files[0].name.endsWith('.pdf')) {
            setErrorMsg('Only the PDF format is accepted. Drop a PDF file or select one by clicking this button');
            return;
        }

        startFile(e.dataTransfer.files[0]);

    }

    function startFile(file: File) {
        const theFile = file;
        setChosenFile(theFile);


        setIsLoading(true);

        const reader = new FileReader();

        reader.readAsDataURL(theFile);

        


        return new Promise<void>((resolve, reject) => {

            const bookToRecord = {
                name: theFile.name,
                uploadedAt: new Date(),
                lastOpenedAt: new Date(),
                lastPageRead: 1,
                content: reader.result + ''
            };

            reader.onload = () => createBook(bookToRecord).then(key => {
                
                getBookById(key as number).then((theBook) => {
                    
                    setPrevBooks([theBook, ...prevBooks])

                    pdfToText(file).then((bookText) => {                        
                        if (bookText.length > 500) {
                            theBook.language = franc(bookText);
                            updateBook({...theBook, content: reader.result + ''});                            
                        }
                        
                        setIsLoading(false);
                        resolve();
                    })

                })

            })
        });
    }

    async function getChosenFile(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files?.length)
            return;

        new Promise<void>(async (resolve, reject) => {
            for (let i = 0; i < e.target.files.length; i++) {
                await startFile(e.target.files[i]);
                setIsLoading(true);
            }
            
            setIsLoading(false);
            const newBooks = await getBooks();
            setPrevBooks([...newBooks]);
            doFiltering(newBooks, bookFilterRef.current?.value);

        })
    }

    function triggerFilter() {
        if (!bookFilterRef.current) return;

        clearTimeout(+bookFilterRef.current.dataset.timeout);

        bookFilterRef.current.dataset.timeout = setTimeout(() => {
            doFiltering(prevBooks, bookFilterRef.current?.value);
            delete bookFilterRef.current!.dataset.timeout;
        }, 500) + '';

    }

    function doFiltering(booksList: Book[], filterValue?: string) {
        if (!filterValue) {
            setFilteredBooks([...booksList]);
            return;
        }

        setFilteredBooks(booksList.filter(b => b.name.toLowerCase().includes(filterValue.toLowerCase())));
    }

    function goToBook(book: Book) {
        getBookById(book.id).then((theBook) => updateBook({ ...theBook, lastOpenedAt: new Date() }))
            .then((res) => router(`/book?id=${book.id}`))
    }

    function removeBook(id: number, bookName: string = '') {

        // if (bookName && !confirm(`Are you sure you want to delete the book "${bookName}"`))
        //     return; // cancel delete

        deleteBookById(id).then(result => {
            const newBooks = prevBooks.filter(prev => prev.id != id)
            setPrevBooks(newBooks);
            doFiltering(newBooks, bookFilterRef.current?.value);
        })
    }

    useEffect(() => {
        getBooks().then(books => {
            const foundBooks = books;
            setPrevBooks(foundBooks);
            setFilteredBooks([...foundBooks]);
        })
    }, []);

    return <div className={`w-[100%] transition-colors duration-300 ease-in h-[100%] flex flex-col justify-center bg-emerald-100 dark:bg-emerald-950/85 text-black dark:text-white ${theme == 'light' ? '' : 'dark'} min-w-[100vw] max-w-[100vw] min-h-[100vh] overflow-x-hidden`}
    >
        <Container className="my-[1%]" maxWidthClass="max-w-[55em]" >
            <header className="text-[2em] transition-colors align-middle duration-300 ease-in p-[.5em] dark:bg-emerald-950 bg-emerald-400 flex justify-between w-[100%]">
                <h1 className="flex align-center gap-[1ch]">
                    <img src="/Logo.png" alt="AI-PDF's Logo" className="h-[1.5em] rounded-[100%]" /> AI-PDF
                </h1>
                <section>
                    <button className="cursor-pointer" onClick={() => toggleTheme()}>
                        {theme == 'dark' ? <i className="bi bi-moon-fill" aria-label="Change to Light Mode"></i> : <i className="bi bi-brightness-high-fill" aria-label="Change to Dark Mode"></i>}
                    </button>
                </section>
            </header>
            <main className="text-[1em] transition-colors duration-300 ease-in p-[1em] dark:bg-emerald-800 bg-emerald-300 w-100%">
                <input ref={fileRef} type="file" className="hidden" accept=".pdf" onChange={(e) => getChosenFile(e)} multiple />

                <button className={`border-[.25em] border-dashed w-[100%] p-[1em] py-[3em] cursor-pointer hover:underline ${showPreview ? 'dark:bg-neutral-900/50 bg-neutral-200/50' : ''}`}
                    onDragOver={(e) => getPreview(e)} onDragLeave={(e) => stopDrop(e)}
                    onDrop={(e) => getDraggedFile(e)} onClick={() => fileRef.current?.click()}>
                    <span className="text-[1.5em] pointer-events-none">
                        {showPreview ? <>

                            <i className="bi bi-file-earmark-arrow-up text-[2em] mr-[1ch] align-middle"></i>
                            Drop your file Here to Upload

                        </> : <>
                            <i className="bi bi-cloud-arrow-up-fill text-[2em] mr-[1ch] align-middle"></i>
                            {errorMsg ? errorMsg : chosenFile ? '' : 'Drop your PDF file or click here to upload'}
                            {chosenFile ? <>{isLoading ? 'Loading File...' : 'Click your book to read it or upload more here'}</> : ''}
                        </>}
                    </span>
                </button>
            </main>
            <footer className="text-[1em] transition-colors flex flex-col duration-300 ease-in p-[1em] dark:bg-emerald-950 bg-emerald-400 w-100%">
                <h2 className="w-[100%] relative dark:bg-emerald-950 bg-emerald-400 flex justify-between max-[450px]:flex-col">
                    <button className="uppercase p-[.5em] text-[1.5em] w-[50%] max-[450px]:w-[100%] cursor-pointer text-left hover:underline max-[450px]:px-0"
                        onClick={() => setAreBooksShown(abs => !abs)}>
                        Previous Books {areBooksShown ?
                            <i className="bi bi-arrow-down"></i> : <i className="bi bi-arrow-up"></i>
                        }
                    </button>
                    <div className={`bg-white relative self-center flex-1 max-[450px]:self-start max-[450px]:w-[100%] max-[450px]:mb-[1em] text-black ${prevBooks.length > 0 && areBooksShown ? 'opacity-[1]' : 'opacity-0'} transition-opacity duration-300 ease-in`}>
                        <input type="text" ref={bookFilterRef} name="filter" id="filter" placeholder="Filter by book name"
                            className={`w-[100%] p-[.5em] pr-[3.5ch]`}
                            onChange={() => triggerFilter()} />
                        <i className="bi bi-search absolute right-[.25em] z-[9] text-black text-[1.5em] top-[.125em] opacity-[.75] pointer-events-none"></i>
                    </div>
                </h2>
                <ul className={`transition-all duration-300 ease-in mt-[.5em] ${!areBooksShown ? 'max-h-[0] opacity-0' : 'max-h-[40em] overflow-y-auto opacity-[1]'}`}>
                    {filteredBooks.map((book, i) => <li key={`Book-${book.id}`} className={`flex transitions-colors duration-300 ease-in justify-between p-[1em] w-[100%] ${i % 2 == 0 ? 'dark:bg-emerald-800 bg-emerald-300' :
                        'dark:bg-emerald-900 bg-emerald-200'} max-[450px]:flex-wrap`}>
                        <h3 className="min-[451px]:flex-1 self-center max-[450px]:w-[88%]">
                            <button className="text-left hover:underline cursor-pointer" onClick={() => goToBook(book)}>
                                {book.name}
                                {book.totalPages ? ` - [${book.lastPageRead >= book.totalPages ? 'Completed' : `${book.lastPageRead} / ${book.totalPages}`}]` : ''}
                            </button>
                        </h3>
                        <section className="w-[20%] self-center px-[1ch] max-[450px]:order-[3] max-[450px]:w-[100%] max-[450px]:pt-[1em] max-[450px]:px-[0]">
                            <button className="text-left hover:underline cursor-pointer" onClick={() => goToBook(book)}>
                                {book.lastOpenedAt.toDateString()} - {book.lastOpenedAt.toLocaleTimeString()}
                            </button>
                        </section>
                        <section className="w-[10%] flex align-center justify-end">
                            <button className="cursor-pointer group" onClick={() => removeBook(book.id, book.name)}>
                                <i className="bi bi-trash text-[1.25em] group-hover:border-b-[.1em]" aria-label="Delete"></i>
                            </button>
                        </section>
                    </li>)}
                </ul>
            </footer>
        </Container>
    </div>
}
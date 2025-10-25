
import { ThemeContext } from '@/src/_design/context/ThemeContext/ThemeProvider';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'bootstrap-icons/font/bootstrap-icons.css'
import { type Book, updateBook } from '@/src/model/BookStorage';
import { ToastContext } from '@/src/_design/context/ToastContext/ToastProvider';
import { useNavigate } from 'react-router-dom';
import { createWorker } from 'tesseract.js';
import { getNavigatorLanguage, getTesseractLang } from '@/src/model/TesseractLangMap';
import { franc } from 'franc';
import pdfToText from 'react-pdftotext';
// import 'react-pdf/dist/Page/AnnotationLayer.css';
// import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface UtteranceExtension extends SpeechSynthesisUtterance {

    speak: () => void;
    pause: () => void;
}


export default function PDFViewer({ book }: { book: Book }) {

    const { theme, toggleTheme } = useContext(ThemeContext);
    const { showMsg } = useContext(ToastContext)

    const [numPages, setNumPages] = useState(0);
    const [savedPage, setSavedPage] = useState(book.lastPageRead ?? 1);
    const [pageNumber, setPageNumber] = useState(book.lastPageRead ?? 1);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [isSavingIconShown, setisSavingIconShown] = useState(false);
    const [currPageText, setCurrPageText] = useState('');
    const [bookLang, setBookLang] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [nextPageText, setNextPageText] = useState('');
    const [lastRecognizedPage, setLastRecognizedPage] = useState(0);
    const [shouldPlayNext, setShouldPlayNext] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();
    const pageRef = useRef<HTMLInputElement>(null);
    const documentRef = useRef<HTMLDivElement>(null);
    const bookNameRef = useRef<HTMLTextAreaElement>(null);
    const savingIconRef = useRef<HTMLDivElement>(null);
    const screenRef = useRef<HTMLDivElement>(null);
    const fullScreenButtonRef = useRef<HTMLButtonElement>(null);
    const canvasRefMobile = useRef<HTMLCanvasElement>(null);
    const canvasRefDesktop = useRef<HTMLCanvasElement>(null)



    // Memoize the file object to prevent unnecessary reloads
    const pdfFile = useMemo(() => {
        
        if (!book.content) return '';

        // Remove data URL prefix if present
        const base64WithoutPrefix = book.content.replace(/^data:application\/pdf;base64,/, '');
        setIsFullScreen(false);
        const lastPage = book.lastPageRead ?? 1;
        setPageNumber(lastPage);
        setSavedPage(lastPage)
        pageRef.current.value = lastPage + '';

        const byteCharacters = atob(base64WithoutPrefix);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);

        if (!book.language) {
            pdfToText(new File([byteArray], book.name, { type: 'application/pdf' })).then((text) => {
                if (text.length > 500) {
                    const newBook = { ...book, language: franc(text) } as Book;
                    updateBook(newBook)
                    setBookLang(newBook.language);
                }
            })
        } else {
            setBookLang(book.language);
        }

        // Convert base64 to Uint8Array
        return {
            data: byteArray
        };
    }, [book.content]);


    function onDocumentLoadSuccess({ numPages }: { numPages: number }): void {
        setNumPages(numPages);
    }

    function pageFoward(swipeDouble = false) {
        const qtty = swipeDouble ? 2 : 1;
        const newPage = pageNumber + (qtty - 1) >= numPages ? numPages : pageNumber + qtty
        setPageNumber(newPage);
        pageRef.current!.value = newPage + '';

        if (newPage > savedPage) {
            doSave(newPage);
        }


        if (Math.abs(newPage - lastRecognizedPage) > 1) {
            setCurrPageText('');
            setNextPageText('');
        }
    }

    function pageBack(swipeDouble = false) {
        const qtty = swipeDouble ? 2 : 1;
        const newPage = pageNumber - (qtty - 1) < 2 ? 1 : pageNumber - qtty
        setPageNumber(newPage);
        pageRef.current!.value = newPage + '';
    }

    function swipeStart(e: PointerEvent | TouchEvent) {
        if (!documentRef.current) return;

        documentRef.current.dataset.isSwiping = 'swiping';
        documentRef.current.dataset.isTouch = 'no';
        documentRef.current.dataset.offset = (e as PointerEvent).clientX + '';

    }

    function swipeEnd(e: PointerEvent | TouchEvent) {
        if (!documentRef.current) return;


        delete documentRef.current.dataset.isSwiping;


        const prevX = +documentRef.current.dataset.offset!;
        const currX = (e as PointerEvent).clientX || (e as TouchEvent).changedTouches[0].clientX;
        const threshold = 100;
        const isTouch = documentRef.current.dataset.isTouch == 'yes';


        delete documentRef.current.dataset.isTouch;
        delete documentRef.current.dataset.offset;

        if (Math.abs(prevX - currX) > threshold) {
            if (prevX < currX) { // swipe right
                pageBack(isFullScreen ? false : !isTouch);
            } else { // swipe left
                pageFoward(isFullScreen ? false : !isTouch);
            }
        }

    }

    function manualSave() {
        doSave(pageNumber)
    }

    function doSave(page: number) {
        const bookInfo = { ...book, lastPageRead: page, totalPages: numPages } as Book;
        updateBook(bookInfo);
        setSavedPage(page);
        showSavingIcon()
    }

    function showSavingIcon(timeoutInMs: 2000 | 5000 = 2000) {

        if (!savingIconRef.current) return;

        setisSavingIconShown(true);
        clearTimeout(savingIconRef.current.dataset.timeout);

        savingIconRef.current.dataset.timeout = setTimeout(() => {
            delete savingIconRef.current.dataset.timeout;
            setisSavingIconShown(false);
        }, timeoutInMs) + '';
    }

    function changeName(newName: string) {
        if (!bookNameRef.current) return;

        clearTimeout(bookNameRef.current?.dataset?.timeout || 0);


        bookNameRef.current.dataset.timeout = setTimeout(() => {
            delete bookNameRef.current!.dataset.timeout;

            const entireName = `${newName.replace('\n', '')}.pdf`;
            const bookInfo = { ...book, name: entireName, totalPages: numPages } as Book;
            updateBook(bookInfo).then(() => { showMsg('Book name changed Successfully'); });

        }, 2000) + '';


    }

    function blurWithEnter(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        const key = e.key;

        if (key == "Enter") {
            bookNameRef.current.value = bookNameRef.current.value.replace('\n', '');
            bookNameRef.current.blur();
        }
    }

    function requestFullscreen() {
        if (screenRef.current) {
            setIsFullScreen(true);
            if (screenRef.current.requestFullscreen) {
                screenRef.current.requestFullscreen();
            } else if ((screenRef.current as any).webkitRequestFullscreen) { /* Safari */
                (screenRef.current as any).webkitRequestFullscreen();
            } else if ((screenRef.current as any).msRequestFullscreen) { /* IE11 */
                (screenRef.current as any).msRequestFullscreen();
            }
        }
    };

    function exitFullscreen() {
        setIsFullScreen(false);
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if ((document as any).webkitExitFullscreen) { /* Safari */
            (document as any).webkitExitFullscreen();
        } else if ((document as any).msExitFullscreen) { /* IE11 */
            (document as any).msExitFullscreen();
        }
    };


    async function loadPageText() {
        
        if (!canvasRefMobile.current) return;


        const hasPreviousReadings = currPageText && nextPageText;
        if (hasPreviousReadings && pageNumber - lastRecognizedPage == 0) return;

        const continuePage = hasPreviousReadings && pageNumber - lastRecognizedPage == 1;
        const rolledBackOne = hasPreviousReadings && pageNumber - lastRecognizedPage == -1

        // if (continuePage) {
        //     setCurrPageText(nextPageText); // do this so the current page is loaded right away while the next one gets cached
        // }

        const worker = await createWorker(bookLang ? bookLang : getTesseractLang(navigator.language));
        const { data: currPage } = continuePage ? { data: { text: nextPageText } } : await worker.recognize(canvasRefMobile.current);
        const { data: nextPage } = rolledBackOne ? { data: { text: currPageText } } : await worker.recognize(canvasRefDesktop.current);

        const extractedText = currPage.text;
        const nextText = nextPage.text;
        await worker.terminate()

        // const firstParagraph = nextText?.split('.\n')[0] ?? '';

        // const theText = extractedText.endsWith('.\n') ? extractedText : `${extractedText} ${firstParagraph}.\n`;
        // const parsedSecondText = nextText.endsWith('.\n') ? nextText : nextText.replace(firstParagraph + '.\n', '');

        if (!bookLang) {
            const theLang = findLangThroghParsing(extractedText, nextText);
            if (theLang) {
                const worker = await createWorker(theLang);
                const { data: currPage } = continuePage ? { data: { text: nextPageText } } : await worker.recognize(canvasRefMobile.current);
                const { data: nextPage } = rolledBackOne ? { data: { text: currPageText } } : await worker.recognize(canvasRefDesktop.current);

                const extractedText = currPage.text;
                const nextText = nextPage.text;
                await worker.terminate();

                setCurrPageText(extractedText)
                setNextPageText(nextText)
                setLastRecognizedPage(pageNumber)
                setIsLoading(false);
            }
        }

        setCurrPageText(extractedText)
        setNextPageText(nextText)
        setLastRecognizedPage(pageNumber)
        setIsLoading(false);

    }

    function findLangThroghParsing(firstText: string, secondText: string) {
        const charactersThreshold = 501;
        if (secondText.length < charactersThreshold && firstText.length < charactersThreshold) {
            if (secondText.length + firstText.length < charactersThreshold * 1.5)
                return '';
            const theLang = franc(`${firstText} ${secondText}`)
            setBookLang(theLang)
            return theLang;
        }

        if (secondText.length > firstText.length) {
            const theLang = franc(secondText);
            setBookLang(theLang) // higher chances of being accurate
            return theLang;
        }
        else {
            const theLang = franc(firstText)
            setBookLang(theLang);
            return theLang;
        }

    }

    
    const utterance = useMemo(() => {

        if (typeof window.speechSynthesis === 'undefined') {
            return {
                speak: () => { console.log('speech unavailable') },
                pause: () => { console.log('speech unavailable') }
            }
        }

        window.speechSynthesis.cancel();
        setIsPlaying(false);

        const allParagraphs = (currPageText.split(/\n[\n\s]+/));
        const allTexts = [] as string[];


        for (let i = 0; i < allParagraphs.length; i++) {
            const paragraphsSentences = allParagraphs[i].replace(/\n/g, ' ').split(/\./);

            for (let j = 0; j < paragraphsSentences.length; j++)
                allTexts.push(paragraphsSentences[j]);
        }

        const newUtterance = new SpeechSynthesisUtterance(allTexts.shift()) as UtteranceExtension;

        const pageBegun = pageNumber;

        newUtterance.lang = getNavigatorLanguage(bookLang);

        newUtterance.rate = 1;

        newUtterance.speak = () => {
            window.speechSynthesis.speak(newUtterance);
            setIsPlaying(true);
        }
        newUtterance.pause = () => {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
        }

        newUtterance.onend = (ev: SpeechSynthesisEvent) => {
            const theText: string = allTexts.shift();

            if (typeof theText === 'undefined') {

                if (pageBegun == pageNumber)
                    pageFoward(false); // auto read never swipes double

                setShouldPlayNext(true);
                setIsLoading(true);
            } else {
                newUtterance.text = theText;
                setShouldPlayNext(false);
                window.speechSynthesis.speak(newUtterance)
            }
        }

        if (shouldPlayNext) // on recreate, auto play will have to be considered
        {
            window.speechSynthesis.speak(newUtterance);
            setShouldPlayNext(false);
            setIsPlaying(true);
        }

        return newUtterance;

    }, [currPageText]);

    useEffect(() => {

        function handleFullscreenChange(e) {
            setIsFullScreen(ifs => !!document.fullscreenElement);
        }

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('msfullscreenchange', handleFullscreenChange);

        return () => {
            document.addEventListener('fullscreenchange', handleFullscreenChange);
            document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
            document.addEventListener('msfullscreenchange', handleFullscreenChange);
        }
    }, [])


    return <div ref={screenRef} className={`w-[100%] transition-colors duration-300 ease-in h-[100%] ${!isFullScreen ?
        'bg-emerald-100 dark:bg-emerald-950/85' : 'bg-neutral-900 flex justify-center items-center'} text-black dark:text-white ${theme == 'light' ? '' : 'dark'} min-w-[100vw] max-w-[100vw] min-h-[100vh] overflow-x-hidden`}>
        {pdfFile && !isFullScreen ? <header className='w-[60vw] max-[1000px]:w-[100vw] mx-[auto] max-w-[95vw] mt-[1em]'>
            <h1 className='text-[1.5em] text-center relative'>
                <textarea ref={bookNameRef} defaultValue={book.name.replace(/\.pdf$/gi, '')} className="bg-transparent w-[100%] resize-none text-center border-b-[.2em]" onChange={(e) => changeName(e.target.value)} onKeyUp={(e) => blurWithEnter(e)} />

            </h1>
        </header> : <></>}
        <main className={`flex justify-center`}>
            {pdfFile ? <>
                <Document
                    file={pdfFile}
                    onLoadSuccess={(d) => { onDocumentLoadSuccess(d); }}
                    onTouchMove={() => { documentRef.current!.dataset.isTouch = 'yes'; }}
                    onPointerDown={(e) => { swipeStart(e) }}
                    onPointerUp={(e) => { swipeEnd(e) }}
                    onTouchEnd={(e) => swipeEnd(e)}
                    onContextMenu={(e) => e.preventDefault()}

                >
                    <div ref={documentRef} className={`flex overflow-y-auto overflow-x-hidden ${!isFullScreen ?
                        'w-[60vw] max-[1000px]:w-[100vw] max-w-[95vw] mx-[auto]' : 'max-w-[100vw] h-[100vh] mx-[auto] justify-center align-center'} justify-between flex-wrap`}>
                        {Array.from(new Array(numPages), (el, index) => pageNumber >= index && pageNumber <= index + 1 && (
                            <div key={`page-${index}`} className={`${isFullScreen ? 'h-[100vh] w-[100%] flex justify-center items-center' : 'w-[49.5%] max-[1000px]:w-[100%] max-[1000px]:mt-[1em]'}  ${pageNumber < index ? 'hidden' :
                                pageNumber > index + 1 ? 'hidden' : pageNumber == index ? `max-[1000px]:hidden ${isFullScreen ? 'hidden' : ''}` : ''} `}>
                                <Page key={`page_${index + 1}`} pageNumber={index + 1}
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                    canvasRef={pageNumber == index ? canvasRefDesktop : canvasRefMobile}
                                    className={"max-[560px]:min-h-[85vh]"}
                                    onLoadSuccess={() => loadPageText()}
                                    scale={isFullScreen ? 1.4 : 2}>
                                    {(!isFullScreen && (pageNumber == index || index + 1 == numPages || (pageNumber != index && (window.innerWidth <= 1000 || isFullScreen)))) &&
                                        <button className='absolute left-[0] px-[.5em] top-[.5em] text-black/50 bg-white/25 p-[.25em] rounded-[.25em] cursor-pointer' onClick={() => navigate('/')}>
                                            <i className="bi bi-arrow-return-left text-[1.5em]" aria-label='Go back to listing' title='Go back to listing'></i>
                                        </button>}
                                    {pageNumber != index &&
                                        <button className='absolute right-[.25em] px-[.5em] top-[.5em] text-black/50 bg-white/25 p-[.25em] rounded-[.25em] cursor-pointer'
                                            onClick={() => currPageText || isLoading ? (!isPlaying ? utterance.speak() : utterance.pause()) : ''}> 

                                            {!currPageText || isLoading ? <div className='animate-ping'>
                                                <i className="bi bi-play text-[1.5em] animate-pulse" aria-label='Audio option is loading'></i>
                                            </div> : (isPlaying ?
                                                <i className="bi bi-pause-fill text-[1.5em]" aria-label='Pause the Listening' title='Pause the Listening'></i> :
                                                <i className="bi bi-play-fill text-[1.5em]" aria-label='Listen to the page' title='Listen to the Page'></i>)}

                                            
                                        </button> }
                                    <div className={`absolute left-[0.25em] px-[.5em] bottom-[.25em] text-slate-950 bg-white/25 p-[.25em] rounded-[.25em] ${isSavingIconShown ? '' : 'hidden'} animate-bounce`} ref={savingIconRef}>
                                        <i className='bi bi-save-fill text-[1.5em]' ></i>
                                    </div>
                                    {(pageNumber == index || index + 1 == numPages || (pageNumber != index && (window.innerWidth <= 1000 || isFullScreen))) &&
                                        <button className='absolute cursor-pointer rounded-[.25em] text-black/50 bg-white/25 p-[.25em] px-[.5em] right-[0.25em] bottom-[.25em]'
                                            onClick={() => isFullScreen ? exitFullscreen() : requestFullscreen()} ref={fullScreenButtonRef}>
                                            {!isFullScreen ? <i className="bi bi-fullscreen text-[1.5em]" aria-label='Exit Fullscreen'></i> :
                                                <i className="bi bi-fullscreen-exit text-[1.5em]" aria-label='Enter Fullscreen'></i>}
                                        </button>}
                                </Page>
                            </div>
                        ))}
                        { }
                    </div>
                </Document>



            </> : ''}

        </main>

        <footer className={`flex justify-between w-[60vw] max-[1000px]:w-[100vw] my-[1em] mx-auto max-w-[95vw] max-[400px]:flex-wrap ${isFullScreen ? 'hidden' : ''}`}>
            <section className="flex justify-start max-[600px]:hidden">
                <button className="cursor-pointer" onClick={() => pageBack(window.innerWidth > 1000 && !isFullScreen)}>
                    <i className="bi bi-arrow-left text-[2em]" aria-label='Page Back'></i>
                </button>
            </section>
            <section className="flex flex-3 justify-center mr-[1ch]">
                <span className="text-[2em] mx-[1ch]">Page</span>
                <input type="number" step="1" max={numPages} min={1} className="text-black bg-white p-[.25em] text-center" defaultValue={pageNumber} ref={pageRef}
                    onChange={(e) => setPageNumber(isNaN(+e.target.value) && +e.target.value > 0 ? pageNumber : +e.target.value)} />
                <span className="text-[2em] mx-[1ch]">/</span>
                <input type="number" step="1" readOnly max={numPages} min={numPages} className="text-black bg-white p-[.25em] text-center" value={numPages} />
            </section>
            <section className="flex justify-end">
                <button className="cursor-pointer" onClick={() => manualSave()}>
                    <i className="bi bi-floppy-fill text-[2em] mr-[1ch]" aria-label='Save Current Page'></i>
                </button>
                <button className="cursor-pointer" onClick={() => toggleTheme()}>
                    {theme == 'dark' ? <i className="bi bi-moon-fill text-[2em] mr-[1ch]" aria-label='Switch to Light Mode'></i> :
                        <i className="bi bi-brightness-high-fill text-[2em] mr-[1ch]" aria-label='Switch to Dark Mode'></i>}
                </button>
                <button className="cursor-pointer max-[600px]:hidden" onClick={() => pageFoward(window.innerWidth > 1000 && !isFullScreen)}>
                    <i className="bi bi-arrow-right text-[2em] ml-[1ch]" aria-label='Page Foward'></i>
                </button>

            </section>
        </footer>
    </div>

}
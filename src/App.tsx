import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Entry from './pages/Entry/Index'
import ThemeProvider from './_design/context/ThemeContext/ThemeProvider'
import ToastProvider from './_design/context/ToastContext/ToastProvider'
import BookRender from './pages/Book'

function App() {
    const [count, setCount] = useState(0)

    return (
        <ThemeProvider>
            <ToastProvider>
                <BrowserRouter>
                    <Routes>
                        <Route path="/" element={<Entry />}></Route>
                        <Route path="/book" element={<BookRender />}/>
                    </Routes>
                </BrowserRouter>
            </ToastProvider>
        </ThemeProvider>
    )
}

export default App
